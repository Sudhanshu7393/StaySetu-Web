import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
    Home, Users, Sparkles, ArrowUpRight, CheckCircle2, Building2,
    MessageCircle, Instagram
} from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const PILLARS = [
    {
        code: '01',
        title: 'Verified Stays & Flats',
        description:
            'Vetted apartments, flats, and rooms with 100% upfront pricing, real walkthrough photos, and direct WhatsApp connect.',
        cta: 'Browse verified stays',
        to: '/listings',
        icon: Home,
        accent: '#E11D48',
        glow: 'rgba(225,29,72,0.22)',
    },
    {
        code: '02',
        title: 'Flatmate & Roommate Finder',
        description:
            'Split rent smoothly and match with compatible flatmates based on campus, budget, move-in date, and lifestyle habits.',
        cta: 'Find roommates',
        to: '/roommates',
        icon: Users,
        accent: '#F59E0B',
        glow: 'rgba(245,158,11,0.2)',
    },
    {
        code: '03',
        title: 'Cooks & Housekeeping',
        description:
            'Discover trusted home cooks and daily housekeeping staff across Crossings Republik, Ghaziabad, and nearby hubs.',
        cta: 'View helper directory',
        to: '/maids',
        icon: Sparkles,
        accent: '#38BDF8',
        glow: 'rgba(56,189,248,0.2)',
    },
];

const EcosystemBenefits = () => {
    const sectionRef = useRef(null);
    const wordRef = useRef(null);

    useEffect(() => {
        const el = sectionRef.current;
        if (!el) return;

        const mm = gsap.matchMedia();
        mm.add('(prefers-reduced-motion: no-preference)', () => {
            if (wordRef.current) {
                gsap.fromTo(
                    wordRef.current,
                    { xPercent: 6 },
                    {
                        xPercent: -6,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: el,
                            start: 'top bottom',
                            end: 'bottom top',
                            scrub: 0.75,
                        },
                    }
                );
            }

            gsap.fromTo(
                el.querySelectorAll('.eco-pillar-card'),
                { y: 26, scale: 0.985 },
                {
                    y: 0,
                    scale: 1,
                    duration: 0.7,
                    stagger: 0.1,
                    ease: 'power3.out',
                    clearProps: 'transform',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top 90%',
                        once: true,
                    },
                }
            );
        });

        return () => mm.revert();
    }, []);

    return (
        <section
            ref={sectionRef}
            className="relative py-20 sm:py-28 bg-[#0E111A] text-[#FAF8F4] overflow-hidden"
        >
            <div className="spotlight-divider absolute top-0 inset-x-0" />
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(ellipse 68% 45% at 22% 15%, rgba(251, 207, 148, 0.12) 0%, transparent 65%), radial-gradient(ellipse 58% 45% at 85% 65%, rgba(225, 29, 72, 0.12) 0%, transparent 68%)',
                }}
            />
            <div className="dof-orb absolute top-1/2 -left-24 w-[460px] h-[460px] bg-rose-500/[0.20]" />
            <div className="dof-orb absolute bottom-0 right-1/4 w-[420px] h-[420px] bg-sky-300/[0.15]" />
            <div className="cinema-grain absolute inset-0 pointer-events-none" />

            {/* Oversized Scene Word */}
            <div
                ref={wordRef}
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-x-0 top-10 flex justify-center overflow-hidden will-change-transform"
            >
                <span className="font-display font-black uppercase tracking-[-0.04em] text-[15vw] sm:text-[12vw] leading-none scene-text-stroke opacity-45 whitespace-nowrap">
                    ECOSYSTEM
                </span>
            </div>

            <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
                {/* Header */}
                <div className="max-w-2xl space-y-3 mb-12 sm:mb-14">
                    <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-rose-400">
                        <span className="w-6 h-px bg-rose-500" />
                        <CheckCircle2 size={12} className="text-rose-400" />
                        <span>04 / Everything Under One Roof</span>
                    </div>
                    <h2 className="text-3xl sm:text-5xl font-black text-[#F5F2EC] tracking-[-0.03em] leading-[1.05]">
                        Living Made{' '}
                        <span className="font-editorial italic font-normal text-rose-400">
                            Effortless & Connected.
                        </span>
                    </h2>
                    <p className="text-zinc-400 text-xs sm:text-sm max-w-lg leading-relaxed">
                        Verified homes, compatible flatmates, and dependable local help — curated in a single calm experience with clear, upfront terms.
                    </p>
                </div>

                {/* 3 Low-Key Feature Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 mb-10">
                    {PILLARS.map((pillar) => {
                        const Icon = pillar.icon;
                        return (
                            <Link
                                key={pillar.code}
                                to={pillar.to}
                                className="eco-pillar-card group relative rim-card rounded-[1.85rem] p-7 sm:p-8 flex flex-col justify-between overflow-hidden"
                            >
                                {/* Controlled corner spotlight */}
                                <div
                                    className="pointer-events-none absolute -top-20 -right-20 w-52 h-52 rounded-full blur-3xl opacity-45 group-hover:opacity-80 transition-opacity duration-500"
                                    style={{ backgroundColor: pillar.glow }}
                                />

                                <div className="relative z-10">
                                    <div className="flex items-center justify-between mb-6">
                                        <div
                                            className="w-12 h-12 rounded-2xl flex items-center justify-center border transition-transform duration-300 group-hover:scale-110"
                                            style={{
                                                color: pillar.accent,
                                                borderColor: `${pillar.accent}44`,
                                                backgroundColor: `${pillar.accent}14`,
                                            }}
                                        >
                                            <Icon size={21} />
                                        </div>
                                        <span className="font-mono text-[11px] font-bold text-zinc-500 tracking-[0.2em]">
                                            {pillar.code}
                                        </span>
                                    </div>

                                    <h3 className="text-lg sm:text-xl font-extrabold text-[#F5F2EC] mb-2 group-hover:text-rose-300 transition-colors">
                                        {pillar.title}
                                    </h3>
                                    <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed mb-8">
                                        {pillar.description}
                                    </p>
                                </div>

                                <div className="relative z-10 flex items-center justify-between pt-4 border-t border-white/[0.08]">
                                    <span className="text-xs font-extrabold tracking-wide text-zinc-200 group-hover:text-white">
                                        {pillar.cta}
                                    </span>
                                    <span className="w-8 h-8 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-white group-hover:bg-rose-600 group-hover:border-rose-500 transition-all">
                                        <ArrowUpRight size={14} />
                                    </span>
                                </div>
                            </Link>
                        );
                    })}
                </div>

                {/* Dramatic Owner & Community Showcase Banner */}
                <div className="eco-pillar-card relative rounded-[2rem] overflow-hidden glass-obsidian p-6 sm:p-9 lg:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                    <div
                        className="absolute inset-0 pointer-events-none opacity-35"
                        style={{
                            background:
                                'radial-gradient(ellipse 65% 110% at 0% 50%, rgba(225,29,72,0.32), transparent 65%)',
                        }}
                    />

                    <div className="relative z-10 flex items-start sm:items-center gap-4 max-w-xl">
                        <div className="w-13 h-13 p-3.5 rounded-2xl bg-rose-600/20 border border-rose-500/[0.35] flex items-center justify-center text-rose-400 shrink-0">
                            <Building2 size={24} />
                        </div>
                        <div>
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-rose-400 block mb-1">
                                For Property Owners & Sellers
                            </span>
                            <h4 className="text-lg sm:text-2xl font-black text-[#F5F2EC] tracking-tight">
                                Own a flat or PG?{' '}
                                <span className="font-editorial italic font-normal text-rose-300">List it free today.</span>
                            </h4>
                            <p className="text-zinc-400 text-xs sm:text-sm mt-1">
                                Every submission goes through quick StaySetu verification so genuine buyers and tenants reach you directly on WhatsApp.
                            </p>
                        </div>
                    </div>

                    <div className="relative z-10 flex flex-wrap items-center gap-2.5 w-full lg:w-auto shrink-0">
                        <Link
                            to="/dashboard/add-listing"
                            className="flex-1 sm:flex-none bg-[#F5F2EC] hover:bg-white text-zinc-950 font-extrabold px-6 py-3 rounded-full text-xs text-center transition-all hover:scale-[1.02]"
                        >
                            + List Property Free
                        </Link>
                        <a
                            href="https://www.instagram.com/stay.setu/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-3 rounded-full bg-white/[0.06] hover:bg-rose-600/30 text-zinc-200 hover:text-white border border-white/15 transition-colors shrink-0"
                            title="Follow @stay.setu on Instagram"
                            aria-label="Follow StaySetu on Instagram"
                        >
                            <Instagram size={16} />
                        </a>
                        <a
                            href="https://wa.me/917393011350?text=Hi%20StaySetu%20Team%2C%20I%20am%20interested%20in%20listing%20my%20property."
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-3 rounded-full bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 transition-colors shrink-0"
                            title="Connect on WhatsApp"
                            aria-label="Connect with StaySetu on WhatsApp"
                        >
                            <MessageCircle size={16} />
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default EcosystemBenefits;
