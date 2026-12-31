import React, { useEffect, useState, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Hero from '../components/layout/Hero';
import Categories from '../components/layout/Categories';
import HowItWorks from '../components/layout/HowItWorks';
import EcosystemBenefits from '../components/home/EcosystemBenefits';
import PropertyCard from '../components/common/PropertyCard';
import { databases, DATABASE_ID, COLLECTION, Query, parseJsonField } from '../lib/supabase';
import { ArrowRight, Home as HomeIcon, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

gsap.registerPlugin(ScrollTrigger);

const Home = () => {
    const [purpose, setPurpose] = useState('rent');
    const [allListings, setAllListings] = useState([]);
    const [filteredListings, setFilteredListings] = useState([]);
    const [selectedCity, setSelectedCity] = useState('All');
    const [loading, setLoading] = useState(true);

    const listingsSectionRef = useRef(null);
    const listingsWordRef = useRef(null);

    useEffect(() => {
        document.title = purpose === 'sell'
            ? 'StaySetu — Verified Properties for Sale, Flats & Plots'
            : 'StaySetu — Verified Student PGs, Hostels & Roommates';
    }, [purpose]);

    useEffect(() => {
        const fetchAllHomeData = async () => {
            setLoading(true);
            try {
                const res = await databases.listDocuments(
                    DATABASE_ID,
                    COLLECTION.listings,
                    [
                        Query.equal('status', ['approved', 'active']),
                        Query.orderDesc('$createdAt'),
                        Query.limit(50),
                    ]
                );

                const parsed = (res.documents || []).map(item => ({
                    ...item,
                    images: parseJsonField(item.images),
                    amenities: parseJsonField(item.amenities)
                }));
                setAllListings(parsed);
            } catch (err) {
                console.error('Home Page Fetch Error:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchAllHomeData();
    }, []);

    useEffect(() => {
        let list = allListings;
        if (purpose === 'sell') {
            list = list.filter(item => item.purpose === 'sell' || item.purpose === 'sale' || Number(item.price) >= 500000);
        } else {
            list = list.filter(item => !(item.purpose === 'sell' || item.purpose === 'sale' || Number(item.price) >= 500000));
        }

        if (selectedCity !== 'All') {
            const q = selectedCity.toLowerCase();
            list = list.filter(item =>
                String(item.location || '').toLowerCase().includes(q) ||
                String(item.title || '').toLowerCase().includes(q)
            );
        }
        setFilteredListings(list);
        const timer = setTimeout(() => ScrollTrigger.refresh(), 120);
        return () => clearTimeout(timer);
    }, [purpose, selectedCity, allListings]);

    // Scroll-driven oversized wordmark parallax for curated listings
    useEffect(() => {
        const el = listingsSectionRef.current;
        if (!el || !listingsWordRef.current) return;

        const mm = gsap.matchMedia();
        mm.add('(prefers-reduced-motion: no-preference)', () => {
            gsap.fromTo(
                listingsWordRef.current,
                { xPercent: 5 },
                {
                    xPercent: -7,
                    ease: 'none',
                    scrollTrigger: {
                        trigger: el,
                        start: 'top bottom',
                        end: 'bottom top',
                        scrub: 0.7,
                    },
                }
            );
        });

        return () => mm.revert();
    }, []);

    const handleCityFilter = (city) => {
        setSelectedCity(city);
    };

    return (
        <div className="cinematic-world min-h-screen overflow-x-clip bg-[#08090D] text-[#FAF8F4]">
            {/* 1. Full-Bleed Cinematic Hero with Scroll-Controlled Camera */}
            <Hero purpose={purpose} onPurposeChange={setPurpose} />

            {/* 2. Sculpturally Lit Space / Property Typology Gallery */}
            <Categories purpose={purpose} />

            {/* 3. Curated Residences Showcase */}
            <section
                ref={listingsSectionRef}
                className="relative py-20 sm:py-28 bg-[#0C0F16] overflow-hidden"
            >
                <div className="spotlight-divider absolute top-0 inset-x-0" />
                {/* Sculptural overhead studio wash + warm amber bounce */}
                <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background:
                            'radial-gradient(ellipse 75% 48% at 50% 0%, rgba(251, 207, 148, 0.12) 0%, rgba(225, 29, 72, 0.08) 40%, transparent 72%)',
                    }}
                />
                <div className="dof-orb absolute top-1/4 right-[-4%] w-[480px] h-[480px] bg-rose-500/[0.20]" />
                <div className="dof-orb absolute bottom-0 left-[-6%] w-[420px] h-[420px] bg-amber-200/[0.14]" />
                <div className="cinema-grain absolute inset-0 pointer-events-none" />

                {/* Oversized Scene Word */}
                <div
                    ref={listingsWordRef}
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute inset-x-0 top-10 flex justify-center overflow-hidden will-change-transform"
                >
                    <span className="font-display font-black uppercase tracking-[-0.04em] text-[15vw] sm:text-[12vw] leading-none scene-text-stroke opacity-45 whitespace-nowrap">
                        {purpose === 'sell' ? 'RESIDENCES' : 'CURATED'}
                    </span>
                </div>

                <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-rose-400">
                                <span className="w-6 h-px bg-rose-500" />
                                <span>03 / Live Inventory</span>
                            </div>
                            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[#F5F2EC] tracking-[-0.03em]">
                                {purpose === 'sell' ? 'Properties for ' : 'Available Rooms & '}
                                <span className="font-editorial italic font-normal text-rose-400">
                                    {purpose === 'sell' ? 'Acquisition' : 'Stays'}
                                </span>
                            </h2>
                            <p className="text-zinc-400 text-xs sm:text-sm font-normal max-w-lg">
                                {purpose === 'sell'
                                    ? 'Verified flats, villas, and plots currently open for direct seller visits.'
                                    : 'Verified student rooms, PGs, and apartments currently open on StaySetu.'}
                            </p>
                        </div>

                        <Link
                            to={`/listings?purpose=${purpose}`}
                            className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-white bg-rose-600 hover:bg-rose-500 px-5 py-2.5 rounded-full shadow-[0_10px_28px_-10px_rgba(225,29,72,0.85)] transition-all w-fit"
                        >
                            <span>View All Listings</span>
                            <ArrowRight size={14} />
                        </Link>
                    </div>

                    {/* Filter Pills Row */}
                    <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-1 scrollbar-none">
                        {['All', 'Crossings Republik', 'Ghaziabad', 'Noida', 'Greater Noida', 'Lucknow'].map((loc) => (
                            <button
                                key={loc}
                                onClick={() => handleCityFilter(loc)}
                                className={`px-4 py-2 rounded-full text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 border ${
                                    selectedCity === loc
                                        ? 'bg-rose-600 text-white border-rose-500 shadow-[0_8px_22px_-8px_rgba(225,29,72,0.8)]'
                                        : 'bg-white/[0.04] text-zinc-300 border-white/10 hover:bg-white/[0.09] hover:text-white'
                                }`}
                            >
                                {loc !== 'All' && <MapPin size={11} className={selectedCity === loc ? 'text-white' : 'text-rose-400'} />}
                                <span>{loc === 'All' ? 'All Locations' : loc}</span>
                            </button>
                        ))}
                    </div>

                    {/* Property Cards Grid */}
                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {[1, 2, 3, 4].map((i) => (
                                <div key={i} className="rim-card rounded-3xl h-48 animate-pulse" />
                            ))}
                        </div>
                    ) : filteredListings.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
                            {filteredListings.slice(0, 6).map((listing) => (
                                <PropertyCard
                                    key={listing.$id || listing.id}
                                    property={listing}
                                    variant="cinematic"
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16 rounded-[2rem] rim-card p-8 max-w-md mx-auto">
                            <div className="w-14 h-14 bg-rose-600/15 border border-rose-500/30 text-rose-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
                                <HomeIcon size={26} />
                            </div>
                            <h3 className="text-base font-extrabold text-[#F5F2EC] mb-1.5">
                                {purpose === 'sell' ? 'No sale properties found in this location' : 'No properties listed here yet'}
                            </h3>
                            <p className="text-zinc-400 text-xs sm:text-sm font-normal mb-6 leading-relaxed">
                                {purpose === 'sell'
                                    ? 'Have a flat, villa, or plot to sell? List on StaySetu and connect directly with verified buyers.'
                                    : 'Are you an owner or landlord? List your flat, PG, or room on StaySetu with direct WhatsApp connects.'}
                            </p>
                            <div className="flex flex-wrap items-center justify-center gap-3">
                                <Link
                                    to={`/dashboard/add-listing?purpose=${purpose}`}
                                    className="bg-rose-600 hover:bg-rose-500 text-white font-extrabold py-2.5 px-5 rounded-full text-xs transition-colors"
                                >
                                    {purpose === 'sell' ? '+ List Property for Sale' : '+ List Your Property'}
                                </Link>
                                <Link
                                    to={`/listings?purpose=${purpose}`}
                                    className="bg-white/[0.08] hover:bg-white/[0.15] text-white font-extrabold py-2.5 px-5 rounded-full text-xs border border-white/15 transition-colors"
                                >
                                    View All {purpose === 'sell' ? 'Sale Listings' : 'Listings'}
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* 5. Ecosystem Pillars */}
            <EcosystemBenefits />

            {/* 6. How It Works */}
            <HowItWorks />
        </div>
    );
};

export default Home;
