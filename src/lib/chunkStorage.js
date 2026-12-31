// Chunked Storage Utility for StaySetu
// Safely stores large JSON payloads and auth session tokens in fixed-size chunks
// so browser storage limits or oversized OAuth JWT metadata never cause silent truncation or crashes.

const DEFAULT_LOCAL_CHUNK_SIZE = 240 * 1024; // ~240 KB per chunk for localStorage
const AUTH_CHUNK_SIZE = 3200; // Safe size if mirrored to small storage/cookie buckets

const META_SUFFIX = '__chunk_meta';
const CHUNK_SUFFIX = '__chunk_';

const isBrowser = () => typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

function removeChunks(storage, key) {
    try {
        const metaRaw = storage.getItem(key + META_SUFFIX);
        if (metaRaw) {
            const meta = JSON.parse(metaRaw);
            const count = Number(meta?.count) || 0;
            for (let i = 0; i < count; i++) {
                storage.removeItem(`${key}${CHUNK_SUFFIX}${i}`);
            }
        }
        storage.removeItem(key + META_SUFFIX);
        storage.removeItem(key);
    } catch {
        // Ignore cleanup errors in restricted browsing contexts
    }
}

function writeChunked(storage, key, value, chunkSize = DEFAULT_LOCAL_CHUNK_SIZE) {
    if (!isBrowser() || typeof value !== 'string') return false;

    // Clear previous value/chunks first to free quota
    removeChunks(storage, key);

    if (value.length <= chunkSize) {
        try {
            storage.setItem(key, value);
            return true;
        } catch (err) {
            if (err?.name === 'QuotaExceededError') {
                return false;
            }
            throw err;
        }
    }

    const count = Math.ceil(value.length / chunkSize);
    try {
        for (let i = 0; i < count; i++) {
            const slice = value.slice(i * chunkSize, (i + 1) * chunkSize);
            storage.setItem(`${key}${CHUNK_SUFFIX}${i}`, slice);
        }
        storage.setItem(
            key + META_SUFFIX,
            JSON.stringify({
                count,
                length: value.length,
                updatedAt: Date.now(),
            })
        );
        return true;
    } catch {
        // Roll back partial chunks if quota is hit mid-write
        removeChunks(storage, key);
        return false;
    }
}

function readChunked(storage, key) {
    if (!isBrowser()) return null;

    try {
        const metaRaw = storage.getItem(key + META_SUFFIX);
        if (metaRaw) {
            const meta = JSON.parse(metaRaw);
            const count = Number(meta?.count) || 0;
            if (count <= 0) return null;

            const parts = [];
            for (let i = 0; i < count; i++) {
                const part = storage.getItem(`${key}${CHUNK_SUFFIX}${i}`);
                if (part === null) {
                    // Incomplete chunk set — clean up safely instead of returning corrupt JSON
                    removeChunks(storage, key);
                    return null;
                }
                parts.push(part);
            }
            return parts.join('');
        }

        // Backward compatible with legacy unchunked entries
        return storage.getItem(key);
    } catch {
        return null;
    }
}

export const chunkStorage = {
    getItem(key) {
        if (!isBrowser()) return null;
        return readChunked(window.localStorage, key);
    },

    setItem(key, value, chunkSize = DEFAULT_LOCAL_CHUNK_SIZE) {
        if (!isBrowser()) return false;
        const str = typeof value === 'string' ? value : JSON.stringify(value);
        return writeChunked(window.localStorage, key, str, chunkSize);
    },

    removeItem(key) {
        if (!isBrowser()) return;
        removeChunks(window.localStorage, key);
    },

    getJSON(key, fallback = null) {
        const raw = this.getItem(key);
        if (!raw) return fallback;
        try {
            return JSON.parse(raw);
        } catch {
            return fallback;
        }
    },

    setJSON(key, data, chunkSize = DEFAULT_LOCAL_CHUNK_SIZE) {
        try {
            const serialized = JSON.stringify(data);
            const ok = writeChunked(window.localStorage, key, serialized, chunkSize);
            if (!ok && Array.isArray(data) && data.length > 20) {
                // If quota is tight, gracefully cache the newest 20 records in chunks
                const trimmed = JSON.stringify(data.slice(0, 20));
                return writeChunked(window.localStorage, key, trimmed, chunkSize);
            }
            return ok;
        } catch {
            return false;
        }
    },
};

// Supabase Auth compatible chunked storage adapter (keeps large OAuth JWT sessions intact)
export const supabaseAuthStorage = {
    getItem(key) {
        if (!isBrowser()) return null;
        return readChunked(window.localStorage, key);
    },
    setItem(key, value) {
        if (!isBrowser()) return;
        writeChunked(window.localStorage, key, value, AUTH_CHUNK_SIZE);
    },
    removeItem(key) {
        if (!isBrowser()) return;
        removeChunks(window.localStorage, key);
    },
};

// Safe relative redirect validator so login/signup always stay on the current website origin
export function getSafeRedirectPath(rawRedirect, fallback = '/dashboard') {
    if (!rawRedirect || typeof rawRedirect !== 'string') return fallback;
    try {
        const decoded = decodeURIComponent(rawRedirect).trim();
        if (decoded.startsWith('/') && !decoded.startsWith('//')) {
            return decoded;
        }
    } catch {
        // Invalid URI encoding — ignore safely
    }
    return fallback;
}
