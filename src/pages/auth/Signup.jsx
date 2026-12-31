import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getSafeRedirectPath } from '../../lib/chunkStorage';
import { AlertCircle, UserCircle, Briefcase, User, Mail, Lock, User as UserIcon, ArrowLeft, ShieldCheck } from 'lucide-react';
import GoogleButton from '../../components/auth/GoogleButton';

const Signup = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, profile, loading: authLoading, signInWithGoogle, signUpWithEmail } = useAuth();
    const [role, setRole] = useState('student');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const rawRedirect = new URLSearchParams(location.search).get('redirect');

    // If already logged in, redirect safely within the current origin
    useEffect(() => {
        if (!authLoading && user && profile) {
            if (rawRedirect) {
                navigate(getSafeRedirectPath(rawRedirect, '/dashboard'), { replace: true });
                return;
            }
            const r = profile.role || 'student';
            if (r === 'admin') {
                navigate('/admin', { replace: true });
            } else {
                navigate((r === 'owner' || r === 'broker') ? '/owner-dashboard' : '/dashboard', { replace: true });
            }
        }
    }, [user, profile, authLoading, navigate, rawRedirect]);

    if (authLoading || (user && profile)) {
        return (
            <div className="cinematic-world min-h-screen flex flex-col items-center justify-center bg-[#08090D] px-4 text-[#FAF8F4]">
                <div className="w-11 h-11 border-2 border-rose-500 border-t-transparent rounded-full animate-spin mb-4" />
                <p className="text-zinc-300 font-bold uppercase tracking-[0.2em] text-xs animate-pulse">
                    Setting up your StaySetu account...
                </p>
            </div>
        );
    }

    const handleEmailSignup = async (e) => {
        e.preventDefault();
        if (!fullName || !email || !password) {
            setError('Please fill in all fields.');
            return;
        }
        if (password.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }
        try {
            setLoading(true);
            setError(null);
            const fallback = (role === 'owner' || role === 'broker') ? '/owner-dashboard' : '/dashboard';
            const target = rawRedirect ? getSafeRedirectPath(rawRedirect, fallback) : fallback;
            await signUpWithEmail(email, password, fullName, role, target);
        } catch (err) {
            setError(err?.message || 'Account creation failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleSignup = async () => {
        try {
            setLoading(true);
            setError(null);
            const fallback = (role === 'owner' || role === 'broker') ? '/owner-dashboard' : '/dashboard';
            const target = rawRedirect ? getSafeRedirectPath(rawRedirect, fallback) : fallback;
            await signInWithGoogle(role, target);
        } catch (err) {
            setError(err?.message || 'Google sign-in failed. Please try again.');
            setLoading(false);
        }
    };

    const roles = [
        { id: 'student', label: 'Student', icon: UserCircle, desc: 'Find Stays' },
        { id: 'owner', label: 'Owner', icon: Briefcase, desc: 'List Property' },
        { id: 'broker', label: 'Broker', icon: User, desc: 'Manage Deals' },
    ];

    const loginUrl = rawRedirect ? `/login?redirect=${encodeURIComponent(rawRedirect)}` : '/login';

    return (
        <div className="cinematic-world min-h-screen flex flex-col bg-[#08090D] text-[#FAF8F4] relative overflow-hidden">
            {/* Full-bleed architectural backdrop matching main website */}
            <img
                src="/hero/hero_dream_house_buy.jpg"
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover object-center opacity-50 pointer-events-none"
            />
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background:
                        'linear-gradient(125deg, rgba(8,9,13,0.92) 0%, rgba(8,9,13,0.72) 48%, rgba(8,9,13,0.88) 100%)',
                }}
            />
            <div className="light-beam-diagonal absolute inset-0" />
            <div className="dof-orb absolute -bottom-24 right-[6%] w-[460px] h-[460px] bg-rose-500/[0.20]" />
            <div className="dof-orb absolute top-10 -left-20 w-[400px] h-[400px] bg-amber-200/[0.14]" />
            <div className="cinema-grain absolute inset-0 pointer-events-none" />

            {/* Subtle oversized scene wordmark */}
            <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-x-0 bottom-[6%] flex justify-center overflow-hidden"
            >
                <span className="font-display font-black uppercase tracking-[-0.04em] text-[20vw] sm:text-[15vw] leading-none scene-text-stroke opacity-35 whitespace-nowrap">
                    STAYSETU
                </span>
            </div>

            {/* Unified top navigation bar back to main site */}
            <header className="relative z-20 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 py-5 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2.5 group select-none">
                    <div className="h-10 w-10 rounded-2xl flex items-center justify-center p-1.5 bg-white/95 border border-white/25 shadow-sm overflow-hidden transition-transform duration-300 group-hover:scale-105">
                        <img src="/logo-icon.png" alt="StaySetu Logo" className="h-full w-full object-contain" />
                    </div>
                    <span className="flex items-center tracking-tight font-black text-xl sm:text-2xl font-outfit">
                        <span className="text-white">Stay</span>
                        <span className="bg-gradient-to-r from-rose-400 to-pink-500 bg-clip-text text-transparent">Setu</span>
                    </span>
                </Link>

                <Link
                    to="/"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-200 hover:text-white bg-white/[0.08] hover:bg-white/[0.16] border border-white/15 px-3.5 py-2 rounded-full backdrop-blur-md transition-all"
                >
                    <ArrowLeft size={13} />
                    <span>Back to Home</span>
                </Link>
            </header>

            {/* Centered Obsidian Auth Card */}
            <div className="relative z-10 flex-1 flex items-center justify-center px-4 pb-12 pt-2">
                <div className="w-full max-w-md">
                    <div className="glass-obsidian rounded-[2rem] p-6 sm:p-8">
                        <div className="mb-5">
                            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-rose-400 mb-2">
                                <span className="w-5 h-px bg-rose-500" />
                                Create Account
                            </span>
                            <h1 className="text-3xl font-black text-[#FAF8F4] tracking-tight leading-tight">
                                Join{' '}
                                <span className="font-editorial italic font-normal text-rose-400">StaySetu.</span>
                            </h1>
                            <p className="text-zinc-400 text-xs sm:text-sm font-normal mt-1">
                                Find your next verified stay, flat, or tenant in minutes.
                            </p>
                        </div>

                        {error && (
                            <div className="mb-4 p-3.5 bg-rose-500/[0.14] border border-rose-500/35 rounded-2xl flex items-start gap-2.5 text-left">
                                <AlertCircle className="text-rose-400 shrink-0 mt-0.5" size={16} />
                                <p className="text-xs text-rose-200 font-medium leading-relaxed">{error}</p>
                            </div>
                        )}

                        {/* Role Selection */}
                        <div className="mb-5">
                            <label className="block text-[11px] font-bold text-zinc-300 uppercase tracking-wider mb-2">
                                I want to join as
                            </label>
                            <div className="grid grid-cols-3 gap-2">
                                {roles.map((r) => {
                                    const Icon = r.icon;
                                    const isSelected = role === r.id;
                                    return (
                                        <button
                                            key={r.id}
                                            type="button"
                                            onClick={() => setRole(r.id)}
                                            className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center cursor-pointer ${
                                                isSelected
                                                    ? 'border-rose-500/70 bg-rose-500/[0.16] text-white shadow-[0_8px_24px_-10px_rgba(225,29,72,0.65)]'
                                                    : 'border-white/12 bg-white/[0.04] hover:border-white/25 text-zinc-300'
                                            }`}
                                        >
                                            <Icon className={`w-5 h-5 mb-1 ${isSelected ? 'text-rose-400' : 'text-zinc-400'}`} />
                                            <span className="font-bold text-xs">{r.label}</span>
                                            <span className="text-[10px] text-zinc-400 mt-0.5">{r.desc}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <form onSubmit={handleEmailSignup} className="space-y-3.5 text-left mb-5">
                            <div>
                                <label className="block text-[11px] font-bold text-zinc-300 uppercase tracking-wider mb-1">
                                    Full Name
                                </label>
                                <div className="relative">
                                    <UserIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                                    <input
                                        type="text"
                                        required
                                        placeholder="Your Full Name"
                                        value={fullName}
                                        onChange={(e) => setFullName(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-white/15 bg-white/[0.06] text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:bg-white/[0.1] focus:border-rose-500/70 transition-all"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-zinc-300 uppercase tracking-wider mb-1">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                                    <input
                                        type="email"
                                        required
                                        autoComplete="email"
                                        placeholder="you@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-white/15 bg-white/[0.06] text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:bg-white/[0.1] focus:border-rose-500/70 transition-all"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[11px] font-bold text-zinc-300 uppercase tracking-wider mb-1">
                                    Password
                                </label>
                                <div className="relative">
                                    <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                                    <input
                                        type="password"
                                        required
                                        autoComplete="new-password"
                                        placeholder="At least 6 characters"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-white/15 bg-white/[0.06] text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:bg-white/[0.1] focus:border-rose-500/70 transition-all"
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-rose-600 hover:bg-rose-500 active:scale-[0.99] text-white py-3 rounded-2xl text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-[0_12px_30px_-10px_rgba(225,29,72,0.85)] transition-all mt-2 disabled:opacity-50 cursor-pointer"
                            >
                                {loading ? 'Creating Account...' : `Register as ${roles.find(r => r.id === role)?.label}`}
                            </button>
                        </form>

                        <div className="relative my-4 text-center">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-white/12" />
                            </div>
                            <span className="relative bg-[#131620] px-3 text-[10px] text-zinc-400 uppercase font-extrabold tracking-[0.2em] rounded-full">
                                Or continue with
                            </span>
                        </div>

                        <GoogleButton onClick={handleGoogleSignup} loading={loading} variant="dark" />

                        <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-zinc-400">
                            <ShieldCheck size={13} className="text-emerald-400 shrink-0" />
                            <span>Chunk-safe session stays on this StaySetu domain</span>
                        </div>

                        <p className="mt-4 text-center text-zinc-500 text-[11px]">
                            By continuing, you agree to our{' '}
                            <Link to="/terms-of-service" className="text-zinc-300 underline hover:text-white">Terms of Service</Link>
                            {' '}and{' '}
                            <Link to="/privacy-policy" className="text-zinc-300 underline hover:text-white">Privacy Policy</Link>.
                        </p>
                    </div>

                    <p className="mt-6 text-center text-zinc-400 font-medium text-xs sm:text-sm">
                        Already have an account?{' '}
                        <Link to={loginUrl} className="text-rose-400 hover:text-rose-300 font-extrabold underline ml-1">
                            Sign In
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Signup;
