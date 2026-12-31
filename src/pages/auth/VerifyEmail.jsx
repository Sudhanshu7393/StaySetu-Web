import React, { useEffect, useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { account } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { CheckCircle2, XCircle, Loader2, ArrowLeft } from 'lucide-react';

const VerifyEmail = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { checkUser, profile } = useAuth();

    const userId = searchParams.get('userId');
    const secret = searchParams.get('secret');
    const hasParams = Boolean(userId && secret);

    const [status, setStatus] = useState(hasParams ? 'verifying' : 'error');
    const [errorMsg, setErrorMsg] = useState(hasParams ? '' : 'Invalid verification link. Please request a new one.');

    useEffect(() => {
        if (!hasParams) return;

        let active = true;
        const verify = async () => {
            try {
                await account.updateVerification(userId, secret);
                await checkUser();
                if (active) {
                    setStatus('success');
                    setTimeout(() => {
                        const role = profile?.role || 'student';
                        navigate((role === 'owner' || role === 'broker') ? '/owner-dashboard' : '/dashboard', { replace: true });
                    }, 2200);
                }
            } catch (err) {
                if (active) {
                    setStatus('error');
                    if (err.code === 401) {
                        setErrorMsg('This verification link has expired or already been used.');
                    } else {
                        setErrorMsg(err.message || 'Verification failed. Please try again.');
                    }
                }
            }
        };

        verify();
        return () => { active = false; };
    }, [hasParams, userId, secret, checkUser, navigate, profile?.role]);

    return (
        <div className="cinematic-world min-h-screen flex flex-col bg-[#08090D] text-[#FAF8F4] relative overflow-hidden">
            <div className="light-beam-diagonal absolute inset-0" />
            <div className="dof-orb absolute top-1/4 left-1/4 w-[420px] h-[420px] bg-rose-500/[0.16]" />
            <div className="cinema-grain absolute inset-0 pointer-events-none" />

            <header className="relative z-20 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 py-5 flex items-center justify-between">
                <Link to="/" className="flex items-center gap-2.5 select-none">
                    <div className="h-10 w-10 rounded-2xl flex items-center justify-center p-1.5 bg-white/95 border border-white/25 overflow-hidden">
                        <img src="/logo-icon.png" alt="StaySetu Logo" className="h-full w-full object-contain" />
                    </div>
                    <span className="flex items-center tracking-tight font-black text-xl sm:text-2xl font-outfit">
                        <span className="text-white">Stay</span>
                        <span className="bg-gradient-to-r from-rose-400 to-pink-500 bg-clip-text text-transparent">Setu</span>
                    </span>
                </Link>
                <Link
                    to="/"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-200 hover:text-white bg-white/[0.08] border border-white/15 px-3.5 py-2 rounded-full"
                >
                    <ArrowLeft size={13} />
                    <span>Home</span>
                </Link>
            </header>

            <div className="relative z-10 flex-1 flex items-center justify-center px-4 pb-16">
                <div className="w-full max-w-md glass-obsidian rounded-[2rem] p-8 sm:p-10 text-center">
                    {status === 'verifying' && (
                        <div className="animate-fade-in">
                            <div className="w-16 h-16 rounded-full bg-rose-500/[0.16] border border-rose-500/30 flex items-center justify-center mx-auto mb-5">
                                <Loader2 className="text-rose-400 animate-spin" size={28} />
                            </div>
                            <h1 className="text-xl font-extrabold text-[#FAF8F4] mb-2">
                                Verifying your email…
                            </h1>
                            <p className="text-zinc-400 text-sm">Please wait a moment.</p>
                        </div>
                    )}

                    {status === 'success' && (
                        <div className="animate-fade-in">
                            <div className="w-16 h-16 rounded-full bg-emerald-500/[0.16] border border-emerald-500/30 flex items-center justify-center mx-auto mb-5">
                                <CheckCircle2 className="text-emerald-400" size={32} />
                            </div>
                            <h1 className="text-xl font-extrabold text-[#FAF8F4] mb-2">
                                Email Verified
                            </h1>
                            <p className="text-zinc-400 text-sm">Your account is confirmed. Redirecting to your dashboard…</p>
                        </div>
                    )}

                    {status === 'error' && (
                        <div className="animate-fade-in">
                            <div className="w-16 h-16 rounded-full bg-rose-500/[0.16] border border-rose-500/30 flex items-center justify-center mx-auto mb-5">
                                <XCircle className="text-rose-400" size={32} />
                            </div>
                            <h1 className="text-xl font-extrabold text-[#FAF8F4] mb-2">
                                Verification Failed
                            </h1>
                            <p className="text-zinc-400 text-sm mb-6">{errorMsg}</p>
                            <button
                                onClick={() => navigate('/login')}
                                className="w-full bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs uppercase tracking-wider py-3.5 rounded-2xl transition-all cursor-pointer"
                            >
                                Go to Login
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default VerifyEmail;
