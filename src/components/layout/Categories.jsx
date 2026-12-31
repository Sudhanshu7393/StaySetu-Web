import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Bed, Users, Building2, Home, ArrowUpRight, Landmark, MapPin } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const RENT_CATEGORIES = [
    {
        index: '01',
        title: 'Single Room',
        subtitle: 'Private sanctuaries for focus',
        image: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&q=80',
        icon: Bed,
        link: '/listings?purpose=rent&type=PG&occupancy=single',
    },
    {
        index: '02',
        title: 'Shared PG',
        subtitle: 'Curated hostels & community stays',
        image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=800&q=80',
        icon: Users,
        link: '/listings?purpose=rent&type=PG',
    },
    {
        index: '03',
        title: 'Flat / Apartment',
        subtitle: '1B, 2BHK & independent suites',
        image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&q=80',
        icon: Building2,
        link: '/listings?purpose=rent&type=Flat',
    },
    {
        index: '04',
        title: 'Studio Flat',
        subtitle: 'Compact architectural living',
        image: 'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800&q=80',
        icon: Home,
        link: '/listings?purpose=rent&type=Studio',
    },
];

const SALE_CATEGORIES = [
    {
        index: '01',
        title: 'Multistorey Flats',
        subtitle: '2, 3 & 4 BHK sky residences',
        image: '/properties/crossings/crossings_republik_towers.jpg',
        icon: Building2,
        link: '/listings?purpose=sell&type=Flat',
    },
    {
        index: '02',
        title: 'Independent Villas',
        subtitle: 'Private kothis & duplex homes',
        image: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=800&q=80',
        icon: Home,
        link: '/listings?purpose=sell&type=House%2FVilla',
    },
    {
        index: '03',
        title: 'Residential Plots',
        subtitle: 'Freehold land & corner parcels',
        image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800&q=80',
        icon: MapPin,
        link: '/listings?purpose=sell&type=Plot',
    },
    {
        index: '04',
        title: 'Commercial Spaces',
        subtitle: 'Retail fronts & studio offices',
        image: '/properties/crossings/indirapuram_towers.jpg',
        icon: Landmark,
        link: '/listings?purpose=sell&type=Studio',
    },
];

const Categories = ({ purpose = 'rent' }) => {
    const isSale = purpose === 'sell';
    const categories = isSale ? SALE_CATEGORIES : RENT_CATEGORIES;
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
                    { xPercent: -6 },
                    {
                        xPercent: 8,
                        ease: 'none',
                        scrollTrigger: {
                            trigger: el,
                            start: 'top bottom',
                            end: 'bottom top',
                            scrub: 0.7,
                        },
                    }
                );
            }

            gsap.fromTo(
                el.querySelectorAll('.cat-cinema-card'),
                { y: 28, scale: 0.98 },
                {
                    y: 0,
                    scale: 1,
                    duration: 0.7,
                    stagger: 0.08,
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
    }, [purpose]);

    return (
        <section
            ref={sectionRef}
            className="relative py-16 sm:py-24 bg-[#08090D] text-[#FAF8F4] overflow-hidden"
        >
            {/* Warm architectural ambient bounce behind typology cards */}
            <div
                className="pointer-events-none absolute inset-0"
                style={{
                    background:
                        'radial-gradient(ellipse 68% 50% at 50% 18%, rgba(251, 191, 116, 0.1) 0%, rgba(225, 29, 72, 0.08) 42%, transparent 72%)',
                }}
            />
            <div className="dof-orb absolute top-1/3 -left-24 w-[420px] h-[420px] bg-amber-200/[0.14]" />
            <div className="dof-orb absolute bottom-8 right-0 w-[380px] h-[380px] bg-rose-500/[0.18]" />

            {/* Atmospheric scene text drifting on scroll */}
            <div
                ref={wordRef}
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-x-0 top-6 flex justify-center overflow-hidden will-change-transform"
            >
                <span className="font-display font-black uppercase tracking-[-0.04em] text-[18vw] sm:text-[14vw] leading-none scene-text-stroke opacity-45 whitespace-nowrap">
                    {isSale ? 'PORTFOLIO' : 'SPACES'}
                </span>
            </div>

            <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
                    <div className="space-y-2">
                        <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-rose-400">
                            <span className="w-6 h-px bg-rose-500" />
                            <span>02 / {isSale ? 'Asset Categories' : 'Space Typologies'}</span>
                        </div>
                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#F5F2EC] tracking-[-0.03em]">
                            {isSale ? 'Explore by ' : 'Choose Your '}
                            <span className="font-editorial italic font-normal text-rose-400">
                                {isSale ? 'Property Class' : 'Living Format'}
                            </span>
                        </h2>
                    </div>

                    <Link
                        to={isSale ? '/listings?purpose=sell' : '/listings?purpose=rent'}
                        className="group inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-zinc-300 hover:text-white border border-white/15 hover:border-rose-500/50 bg-white/[0.04] hover:bg-rose-600/20 px-4 py-2.5 rounded-full transition-all w-fit"
                    >
                        <span>View Collection</span>
                        <ArrowUpRight size={14} className="text-rose-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                </div>

                {/* 4 Low-Key Editorial Image Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                    {categories.map((cat) => {
                        const Icon = cat.icon;
                        return (
                            <Link
                                key={cat.title}
                                to={cat.link}
                                className="cat-cinema-card group relative aspect-[4/4.6] sm:aspect-[4/4.9] rounded-[1.75rem] overflow-hidden rim-card flex flex-col justify-between p-5"
                            >
                                {/* Full-bleed image with balanced architectural lighting */}
                                <img
                                    src={cat.image}
                                    alt={cat.title}
                                    loading="lazy"
                                    className="absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-110 brightness-[0.94] contrast-[1.04] group-hover:brightness-[1.06]"
                                />
                                <div
                                    className="absolute inset-0 transition-opacity duration-500"
                                    style={{
                                        background:
                                            'linear-gradient(180deg, rgba(8,9,13,0.34) 0%, rgba(8,9,13,0.04) 42%, rgba(8,9,13,0.86) 100%)',
                                    }}
                                />
                                {/* Controlled specular top-right rim sheen on hover */}
                                <div
                                    className="pointer-events-none absolute -top-20 -right-20 w-44 h-44 rounded-full blur-2xl opacity-0 group-hover:opacity-65 transition-opacity duration-500"
                                    style={{ background: 'radial-gradient(circle, rgba(255,226,184,0.45), transparent 70%)' }}
                                />

                                {/* Top Index & Icon */}
                                <div className="relative z-10 flex items-center justify-between">
                                    <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-zinc-200/90 bg-black/[0.45] backdrop-blur-md px-2.5 py-1 rounded-full border border-white/15">
                                        {cat.index}
                                    </span>
                                    <span className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-md border border-white/15 flex items-center justify-center text-white group-hover:bg-rose-600 group-hover:border-rose-500 transition-all duration-300">
                                        <Icon size={15} />
                                    </span>
                                </div>

                                {/* Bottom Typography */}
                                <div className="relative z-10 flex items-end justify-between gap-3">
                                    <div>
                                        <h3 className="text-lg sm:text-xl font-extrabold text-[#F5F2EC] tracking-tight leading-tight group-hover:text-rose-300 transition-colors">
                                            {cat.title}
                                        </h3>
                                        <p className="text-xs text-zinc-300/[0.85] mt-1 font-normal">
                                            {cat.subtitle}
                                        </p>
                                    </div>
                                    <span className="w-9 h-9 rounded-full bg-white/10 border border-white/20 backdrop-blur-md flex items-center justify-center text-white shrink-0 group-hover:bg-white group-hover:text-zinc-950 transition-all duration-300">
                                        <ArrowUpRight size={15} />
                                    </span>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            </div>
        </section>
    );
};

export default Categories;
