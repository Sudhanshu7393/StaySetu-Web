import React from 'react';

const GoogleIcon = () => (
    <svg width="20" height="20" viewBox="0 0 18 18">
        <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4" />
        <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853" />
        <path d="M3.964 10.712A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.712V4.956H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.044l3.007-2.332z" fill="#FBBC05" />
        <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.483 0 2.443 2.043.957 4.956l3.007 2.332C4.672 5.164 6.656 3.58 9 3.58z" fill="#EA4335" />
    </svg>
);

const GoogleButton = ({ onClick, loading, text = "Continue with Google", variant = "light" }) => {
    const isDark = variant === "dark";
    return (
        <button
            onClick={onClick}
            type="button"
            disabled={loading}
            className={`group w-full flex items-center justify-center gap-3 py-3.5 px-6 rounded-2xl border font-bold transition-all duration-300 active:scale-[0.98] disabled:opacity-50 cursor-pointer ${
                isDark
                    ? 'border-white/15 bg-white/[0.08] text-white hover:bg-white/[0.14] hover:border-white/30 shadow-sm'
                    : 'border-2 border-slate-100 bg-white text-slate-700 hover:border-rose-200 hover:bg-slate-50 hover:shadow-[0_8px_30px_rgb(0,0,0,0.06)]'
            }`}
        >
            {loading ? (
                <div className={`w-5 h-5 border-2 rounded-full animate-spin ${isDark ? 'border-white/25 border-t-rose-400' : 'border-slate-300 border-t-rose-500'}`}></div>
            ) : (
                <>
                    <GoogleIcon />
                    <span className="text-xs uppercase tracking-[0.14em]">{text}</span>
                </>
            )}
        </button>
    );
};

export default GoogleButton;
