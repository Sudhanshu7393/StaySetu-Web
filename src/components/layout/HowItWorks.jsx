import React, { useEffect, useRef } from 'react';
import { Search, MessageSquare, CheckCircle } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const steps = [
    {
        num: '01',
        title: 'Search & Shortlist',
        description: 'Browse verified stays and flats with transparent rent, deposit, real photography, and society highlights.',
        icon: Search,
    },
    {
        num: '02',
        title: 'Direct WhatsApp Connect',
        description: 'Schedule a free site visit or message our concierge desk directly to connect with verified owners and sellers.',
        icon: MessageSquare,
    },
    {
        num: '03',
        title: 'Move in Confidently',
        description: 'Inspect the property in person, review every term upfront, and step into your next home smoothly.',
        icon: CheckCircle,
    },
];

const HowItWorks = () => {
    const sectionRef = useRef(null);
    const lineRef = useRef(null);

    useEffect(() => {
        const el = sectionRef.current;
        if (!el) return;

        const mm = gsap.matchMedia();
        mm.add('(prefers-reduced-motion: no-preference)', () => {
            if (lineRef.current) {
                gsap.fromTo(
                    lineRef.current,
                    { scaleX: 0 },
                    {
                        scaleX: 1,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: el,
                            start: 'top 72%',
                            end: 'bottom 68%',
                            scrub: 0.6,
                        },
                    }
                );
            }

            gsap.fromTo(
                el.querySelectorAll('.hiw-step'),
                { y: 24, scale: 0.985 },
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
            className="relative py-20 sm:py-28 bg-[#08090D] text-[#FAF8F4] overflow-hidden"
        >
            <div className="spotlight-divider absolute top-0 inset-x-0" />
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(ellipse 70% 55% at 50% 45%, rgba(225, 29, 72, 0.1) 0%, rgba(251, 191, 116, 0.08) 38%, transparent 72%)',
                }}
            />
            <div className="cinema-grain absolute inset-0 pointer-events-none" />

            <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12 sm:mb-16">
                    <div className="space-y-3">
                        <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-rose-400">
                            <span className="w-6 h-px bg-rose-500" />
                            <span>05 / The Process</span>
                        </div>
                        <h2 className="text-3xl sm:text-5xl font-black text-[#FAF8F4] tracking-[-0.03em]">
                            How StaySetu{' '}
                            <span className="font-editorial italic font-normal text-rose-400">Works</span>
                        </h2>
                    </div>
                    <p className="text-zinc-300/[0.85] text-xs sm:text-sm max-w-sm leading-relaxed">
                        Three calm steps from discovering your shortlist to stepping inside your new address.
                    </p>
                </div>

                {/* Luminous Scroll Progress Track (Desktop) */}
                <div className="hidden md:block relative h-[2px] bg-white/[0.12] mb-10 overflow-hidden rounded-full">
                    <div
                        ref={lineRef}
                        className="absolute inset-0 bg-gradient-to-r from-rose-500 via-amber-300 to-rose-400 origin-left shadow-[0_0_18px_rgba(251,191,116,0.75)]"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
                    {steps.map((step) => (
                        <div
                            key={step.num}
                            className="hiw-step group relative rim-card rounded-[1.85rem] p-7 sm:p-8 overflow-hidden"
                        >
                            {/* Oversized background step number in scene */}
                            <span
                                aria-hidden="true"
                                className="pointer-events-none select-none absolute -top-3 right-4 font-display font-black text-8xl leading-none scene-text-stroke opacity-45 group-hover:opacity-80 transition-opacity duration-500"
                            >
                                {step.num}
                            </span>

                            <div className="relative z-10 space-y-5">
                                <div className="w-12 h-12 rounded-2xl bg-rose-600/15 border border-rose-500/30 flex items-center justify-center text-rose-400 group-hover:bg-rose-600 group-hover:text-white transition-all duration-300">
                                    <step.icon size={21} />
                                </div>
                                <div>
                                    <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-rose-400/90 uppercase">
                                        Step {step.num}
                                    </span>
                                    <h3 className="text-lg sm:text-xl font-extrabold text-[#F5F2EC] mt-1 mb-2">
                                        {step.title}
                                    </h3>
                                    <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
                                        {step.description}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default HowItWorks;
