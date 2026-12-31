import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
    Search, MapPin, ChevronDown, ArrowRight, Crosshair,
    Sparkles, Check, ArrowUpRight, ShieldCheck
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { databases, DATABASE_ID, COLLECTION, Query, parseJsonField } from '../../lib/supabase';
import { ALL_INDIAN_CITIES } from '../../lib/indianCities';
import { formatPropertyPrice } from '../../lib/formatters';

gsap.registerPlugin(ScrollTrigger);

const VIKRANT_PG_DEFAULT = {
    $id: '69cbc4bc0023a8c61505',
    id: '69cbc4bc0023a8c61505',
    title: 'VIKRANT GIRLS PG',
    price: 10000,
    location: 'Arihant Ambience, Crossings Republik',
    type: 'PG',
    genderPreference: 'girls',
    listedBy: 'owner',
    purpose: 'rent',
    images: [
        '/properties/crossings/indian_bedroom.jpg',
        '/properties/crossings/indian_drawing_room.jpg'
    ],
    amenities: ['WiFi', 'Food', 'Parking', 'Laundry', 'Security', 'Attached Bath'],
    whatsappNumber: '7393011350',
};

const SALE_SPOTLIGHT_DEFAULT = {
    $id: 'c5fa45a1-6fed-4782-89bc-6f35cb73d93c',
    id: 'c5fa45a1-6fed-4782-89bc-6f35cb73d93c',
    title: '3 BHK Flat in GH 07, Crossings Republik',
    price: 11000000,
    location: 'GH 07, Crossings Republik, Ghaziabad',
    type: 'Flat',
    purpose: 'sell',
    listedBy: 'owner',
    images: [
        '/properties/crossings/crossings_republik_towers.jpg',
        '/properties/crossings/indian_tower_balconies.jpg'
    ],
    amenities: ['Power Backup', 'Gym', 'Swimming Pool', 'Security', 'Covered Parking'],
    whatsappNumber: '7393011350',
};

const QUICK_CITIES = [
    'Crossings Republik',
    'Ghaziabad',
    'Noida',
    'Greater Noida',
    'Lucknow',
    'Delhi NCR',
];

const Hero = ({ purpose = 'rent', onPurposeChange }) => {
    const [localPurpose, setLocalPurpose] = useState('rent');
    const activePurpose = onPurposeChange ? purpose : localPurpose;
    const isSale = activePurpose === 'sell';

    const handleSetPurpose = (newPurpose) => {
        if (onPurposeChange) {
            onPurposeChange(newPurpose);
        } else {
            setLocalPurpose(newPurpose);
        }
    };

    const [propertyType] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [city, setCity] = useState('');
    const [isCityOpen, setIsCityOpen] = useState(false);
    const [citySearchText, setCitySearchText] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [featuredRentProperty, setFeaturedRentProperty] = useState(VIKRANT_PG_DEFAULT);
    const [featuredSaleProperty, setFeaturedSaleProperty] = useState(SALE_SPOTLIGHT_DEFAULT);

    const heroRef = useRef(null);
    const bgLayerRef = useRef(null);
    const sceneWordRef = useRef(null);
    const foregroundRef = useRef(null);
    const spotlightRef = useRef(null);
    const searchRef = useRef(null);
    const cityRef = useRef(null);
    const navigate = useNavigate();

    const filteredHubs = useMemo(() => {
        const q = (citySearchText || '').trim().toLowerCase();
        if (!q) return ALL_INDIAN_CITIES.slice(0, 12);
        return ALL_INDIAN_CITIES.filter(c =>
            String(c?.name || '').toLowerCase().includes(q) ||
            String(c?.state || '').toLowerCase().includes(q) ||
            String(c?.region || '').toLowerCase().includes(q) ||
            String(c?.badge || '').toLowerCase().includes(q)
        ).slice(0, 12);
    }, [citySearchText]);

    const filteredSuggestions = useMemo(() => {
        const q = (searchQuery || '').trim().toLowerCase();
        if (!q || suggestions.length === 0) return [];
        return suggestions.filter(s => String(s || '').toLowerCase().includes(q)).slice(0, 5);
    }, [searchQuery, suggestions]);

    useEffect(() => {
        const fetchSuggestions = async () => {
            try {
                const res = await databases.listDocuments(
                    DATABASE_ID,
                    COLLECTION.listings,
                    [
                        Query.equal('status', 'approved'),
                        Query.limit(50),
                    ]
                );

                if (res.documents.length > 0) {
                    const vals = new Set();
                    res.documents.forEach(doc => {
                        if (doc.location) {
                            vals.add(doc.location);
                            const parts = String(doc.location).split(',');
                            if (parts[0]) vals.add(parts[0].trim());
                        }
                        if (doc.nearbyCollege) vals.add(doc.nearbyCollege);
                    });
                    setSuggestions(Array.from(vals));

                    const customId = localStorage.getItem('staysetu_hero_featured_id');
                    let chosenRent = null;
                    if (customId) {
                        chosenRent = res.documents.find(d => (d.$id === customId || d.id === customId));
                    }
                    if (!chosenRent) {
                        chosenRent = res.documents.find(d => d.title && String(d.title).toLowerCase().includes('vikrant'));
                    }
                    if (!chosenRent) {
                        chosenRent = res.documents.find(d => d.purpose !== 'sell' && d.purpose !== 'sale') || res.documents[0];
                    }
                    if (chosenRent) {
                        setFeaturedRentProperty(chosenRent);
                    }

                    const chosenSale = res.documents.find(d => d.purpose === 'sell' || d.purpose === 'sale' || Number(d.price) >= 500000);
                    if (chosenSale) {
                        setFeaturedSaleProperty(chosenSale);
                    }
                }
            } catch (err) {
                console.error('Fetch suggestions error:', err);
            }
        };

        fetchSuggestions();

        const handleClickOutside = (e) => {
            if (searchRef.current && !searchRef.current.contains(e.target)) {
                setShowSuggestions(false);
            }
            if (cityRef.current && !cityRef.current.contains(e.target)) {
                setIsCityOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // GSAP Cinematic Intro + Scroll-Controlled Camera + Depth-of-Field
    useEffect(() => {
        const heroEl = heroRef.current;
        if (!heroEl) return;

        const mm = gsap.matchMedia();

        mm.add('(prefers-reduced-motion: no-preference)', () => {
            // Opening reveal choreography
            const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });

            intro
                .from('.hero-intro-meta', { y: 18, opacity: 0, duration: 0.75, stagger: 0.08 })
                .from('.hero-line-inner', { yPercent: 112, opacity: 0, duration: 0.95, stagger: 0.1 }, '-=0.45')
                .from('.hero-intro-fade', { y: 24, opacity: 0, duration: 0.8, stagger: 0.09 }, '-=0.55')
                .from(spotlightRef.current, { y: 40, opacity: 0, scale: 0.94, duration: 1.05, ease: 'power3.out' }, '-=0.75');

            // Scroll-controlled camera zoom + DOF defocus + parallax depth
            const scrollTl = gsap.timeline({
                scrollTrigger: {
                    trigger: heroEl,
                    start: 'top top',
                    end: 'bottom top',
                    scrub: 0.65,
                    invalidateOnRefresh: true,
                }
            });

            if (bgLayerRef.current) {
                scrollTl.to(bgLayerRef.current, {
                    scale: 1.14,
                    yPercent: 14,
                    filter: 'blur(5px) brightness(0.84)',
                    ease: 'none',
                }, 0);
            }

            if (sceneWordRef.current) {
                scrollTl.to(sceneWordRef.current, {
                    xPercent: -10,
                    yPercent: 22,
                    opacity: 0.05,
                    scale: 1.08,
                    ease: 'none',
                }, 0);
            }

            if (foregroundRef.current) {
                scrollTl.to(foregroundRef.current, {
                    y: -60,
                    opacity: 0.25,
                    ease: 'none',
                }, 0);
            }

            if (spotlightRef.current) {
                scrollTl.to(spotlightRef.current, {
                    y: -95,
                    rotateY: -8,
                    rotateX: 4,
                    scale: 0.96,
                    ease: 'none',
                }, 0);
            }

            // Subtle mouse-driven parallax depth on desktop
            const handlePointerMove = (e) => {
                if (window.innerWidth < 1024) return;
                const rect = heroEl.getBoundingClientRect();
                const nx = (e.clientX - rect.left) / rect.width - 0.5;
                const ny = (e.clientY - rect.top) / rect.height - 0.5;

                if (sceneWordRef.current) {
                    gsap.to(sceneWordRef.current, {
                        x: nx * -26,
                        y: ny * -14,
                        duration: 1.1,
                        ease: 'power2.out',
                        overwrite: 'auto',
                    });
                }
                if (spotlightRef.current) {
                    gsap.to(spotlightRef.current, {
                        x: nx * 16,
                        y: ny * 12,
                        rotateY: nx * 7,
                        rotateX: ny * -5,
                        duration: 0.9,
                        ease: 'power2.out',
                        overwrite: 'auto',
                    });
                }
            };

            heroEl.addEventListener('pointermove', handlePointerMove, { passive: true });
            return () => heroEl.removeEventListener('pointermove', handlePointerMove);
        });

        return () => mm.revert();
    }, []);

    const currentSpotlight = isSale
        ? (featuredSaleProperty || SALE_SPOTLIGHT_DEFAULT)
        : (featuredRentProperty || VIKRANT_PG_DEFAULT);

    const spotlightImages = parseJsonField(currentSpotlight?.images) || [];
    const spotlightImg = spotlightImages[0] || (isSale ? '/properties/crossings/crossings_republik_towers.jpg' : '/properties/crossings/indian_bedroom.jpg');

    const handleSearch = (e) => {
        if (e) e.preventDefault();
        setShowSuggestions(false);
        const params = new URLSearchParams();
        if (activePurpose) params.append('purpose', activePurpose);
        if (searchQuery.trim()) params.append('q', searchQuery.trim());
        if (propertyType !== 'All') params.append('type', propertyType);
        if (city && city !== 'All India') params.append('city', city);
        navigate(`/listings?${params.toString()}`);
    };

    const handleNearMe = () => {
        if (!navigator.geolocation) {
            navigate(`/listings?purpose=${activePurpose}&view=map`);
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                navigate(`/listings?purpose=${activePurpose}&lat=${pos.coords.latitude}&lng=${pos.coords.longitude}&view=map`);
            },
            () => {
                navigate(`/listings?purpose=${activePurpose}&view=map`);
            },
            { enableHighAccuracy: true, timeout: 8000 }
        );
    };

    return (
        <section
            ref={heroRef}
            className="relative w-full min-h-[94dvh] sm:min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#08090D] text-[#FAF8F4]"
            style={{ perspective: '1400px' }}
        >
            {/* ── LAYER 0: Full-Bleed Architectural Background with Camera Zoom & Crossfade ── */}
            <div
                ref={bgLayerRef}
                className="absolute inset-0 w-full h-full will-change-transform origin-center pointer-events-none"
            >
                <div className="absolute inset-0 animate-ken-burns">
                    <img
                        src="/hero/hero_apartments_rent.jpg"
                        alt="Modern Residential Apartments — StaySetu"
                        className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-out ${
                            !isSale ? 'opacity-100' : 'opacity-0'
                        }`}
                    />
                    <img
                        src="/hero/hero_dream_house_buy.jpg"
                        alt="Architectural Residence for Sale — StaySetu"
                        className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-out ${
                            isSale ? 'opacity-100' : 'opacity-0'
                        }`}
                    />
                </div>
            </div>

            {/* ── LAYER 1: Sculptural Architectural Key, Fill & Rim Lighting ── */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background:
                        'linear-gradient(104deg, rgba(8,9,13,0.86) 0%, rgba(8,9,13,0.58) 38%, rgba(8,9,13,0.16) 68%, rgba(8,9,13,0.42) 100%)',
                }}
            />
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background:
                        'linear-gradient(180deg, rgba(8,9,13,0.58) 0%, transparent 22%, transparent 66%, #08090D 100%)',
                }}
            />
            {/* Warm golden-hour architectural light sweep from upper-right */}
            <div
                className="absolute inset-0 pointer-events-none"
                style={{
                    background:
                        'radial-gradient(ellipse 60% 55% at 78% 28%, rgba(253, 214, 152, 0.22) 0%, rgba(251, 146, 60, 0.08) 42%, transparent 72%)',
                    mixBlendMode: 'screen',
                }}
            />
            <div className="light-beam-diagonal absolute inset-0" />
            {/* Warm foreground bounce + rose rim glow */}
            <div className="dof-orb absolute -bottom-24 -left-24 w-[460px] h-[460px] sm:w-[640px] sm:h-[640px] bg-rose-500/[0.22]" />
            <div className="dof-orb absolute top-[18%] right-[12%] w-[360px] h-[360px] sm:w-[520px] sm:h-[520px] bg-amber-200/[0.16]" />
            <div className="cinema-grain absolute inset-0 pointer-events-none" />

            {/* ── LAYER 2: Monumental Typography in the Scene ── */}
            <div
                ref={sceneWordRef}
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-x-0 bottom-[18%] sm:bottom-[12%] flex justify-center overflow-hidden z-[2] will-change-transform"
            >
                <span className="font-display font-black uppercase tracking-[-0.04em] leading-[0.82] whitespace-nowrap text-[24vw] sm:text-[18vw] lg:text-[16.5vw] scene-text-stroke opacity-65 transition-all duration-700">
                    {isSale ? 'ACQUIRE' : 'STAYSETU'}
                </span>
            </div>

            {/* ── LAYER 3: Top Editorial Bar (Below Fixed Navbar) ── */}
            <div className="relative z-20 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 pt-24 sm:pt-28 flex flex-wrap items-center justify-between gap-3">
                <div className="hero-intro-meta flex items-center gap-3">
                    <span className="inline-flex items-center p-1 rounded-full glass-obsidian">
                        <button
                            type="button"
                            onClick={() => handleSetPurpose('rent')}
                            className={`px-4 py-1.5 rounded-full text-[11px] font-extrabold tracking-wide uppercase transition-all cursor-pointer ${
                                !isSale
                                    ? 'bg-rose-600 text-white shadow-[0_6px_20px_-4px_rgba(225,29,72,0.75)]'
                                    : 'text-zinc-300 hover:text-white'
                            }`}
                        >
                            Rent
                        </button>
                        <button
                            type="button"
                            onClick={() => handleSetPurpose('sell')}
                            className={`px-4 py-1.5 rounded-full text-[11px] font-extrabold tracking-wide uppercase transition-all cursor-pointer ${
                                isSale
                                    ? 'bg-rose-600 text-white shadow-[0_6px_20px_-4px_rgba(225,29,72,0.75)]'
                                    : 'text-zinc-300 hover:text-white'
                            }`}
                        >
                            Buy / Sell
                        </button>
                    </span>

                    <span className="hidden md:inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-300/90">
                        <span className="w-6 h-px bg-rose-500/80" />
                        <span>01 / Curated Living — Delhi NCR & Beyond</span>
                    </span>
                </div>

                <div className="hero-intro-meta inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] text-zinc-200 bg-black/[0.45] backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/15">
                    <ShieldCheck size={13} className="text-emerald-400" />
                    <span>Verified Direct Connect</span>
                </div>
            </div>

            {/* ── LAYER 4: Main Foreground Storytelling + Glass Console + Spotlight Card ── */}
            <div className="relative z-20 max-w-[1440px] w-full mx-auto px-5 sm:px-8 lg:px-12 pb-10 sm:pb-14 pt-10 flex-1 flex items-end">
                <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">

                    {/* Left: Editorial Display Typography + Search Console */}
                    <div ref={foregroundRef} className="lg:col-span-8 space-y-5 sm:space-y-6 will-change-transform">
                        <div className="space-y-2.5 sm:space-y-3">
                            <h1 className="text-[2.7rem] leading-[0.98] sm:text-6xl lg:text-[4.8rem] xl:text-[5.4rem] font-black tracking-[-0.035em] text-[#F5F2EC] drop-shadow-[0_12px_32px_rgba(0,0,0,0.65)]">
                                <span className="block overflow-hidden pb-1">
                                    <span className="hero-line-inner block">
                                        {isSale ? 'Acquire Your' : 'Find a Space'}
                                    </span>
                                </span>
                                <span className="block overflow-hidden pb-1">
                                    <span className="hero-line-inner flex flex-wrap items-baseline gap-x-3 sm:gap-x-4">
                                        <span className="font-editorial italic font-normal text-rose-400 tracking-[-0.01em] text-[1.08em]">
                                            {isSale ? 'Signature' : 'Built for'}
                                        </span>
                                        <span>{isSale ? 'Residence.' : 'Real Living.'}</span>
                                    </span>
                                </span>
                            </h1>

                            <p className="hero-intro-fade text-zinc-300/90 text-xs sm:text-sm md:text-[15px] font-normal max-w-xl leading-relaxed">
                                {isSale
                                    ? 'Curated flats, villas, and freehold plots with verified ownership records, 100% upfront pricing, and direct seller connects.'
                                    : 'Verified student PGs, studio homes, and high-rise apartments near major campuses — with real photos, transparent rent, and direct WhatsApp access.'}
                            </p>
                        </div>

                        {/* Obsidian Glass Search Console */}
                        <form
                            onSubmit={handleSearch}
                            ref={searchRef}
                            className="hero-intro-fade glass-obsidian rounded-2xl sm:rounded-full p-1.5 sm:p-2 flex flex-col sm:flex-row sm:items-center gap-2 max-w-2xl relative"
                        >
                            {/* Top row on mobile: city + input */}
                            <div className="flex items-center gap-2 flex-1 min-w-0">
                                {/* City Picker */}
                                <div className="relative shrink-0" ref={cityRef}>
                                    <button
                                        type="button"
                                        onClick={() => setIsCityOpen(!isCityOpen)}
                                        className="flex items-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-xl sm:rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/10 text-xs font-bold text-white transition-colors cursor-pointer"
                                    >
                                        <MapPin size={13} className="text-rose-400 shrink-0" />
                                        <span className="truncate max-w-[92px] sm:max-w-[125px]">{city || 'All Cities'}</span>
                                        <ChevronDown size={12} className={`text-zinc-400 transition-transform ${isCityOpen ? 'rotate-180' : ''}`} />
                                    </button>

                                    {isCityOpen && (
                                        <div className="absolute bottom-full sm:bottom-auto sm:top-full left-0 mb-2 sm:mb-0 sm:mt-2.5 w-72 glass-obsidian rounded-2xl z-50 p-2.5 text-xs text-white animate-fade-in">
                                            <input
                                                type="text"
                                                value={citySearchText}
                                                onChange={(e) => setCitySearchText(e.target.value)}
                                                placeholder="Filter city or region..."
                                                className="w-full mb-2 px-3 py-2 rounded-xl bg-white/[0.08] border border-white/10 text-xs text-white placeholder:text-zinc-400 focus:outline-none focus:border-rose-500/60"
                                            />
                                            <div className="max-h-48 overflow-y-auto space-y-1 scrollbar-none">
                                                <button
                                                    type="button"
                                                    onClick={() => { setCity(''); setCitySearchText(''); setIsCityOpen(false); }}
                                                    className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between font-bold ${!city ? 'bg-rose-600 text-white' : 'hover:bg-white/10 text-zinc-200'}`}
                                                >
                                                    <span>All India (Every Hub)</span>
                                                    {!city && <Check size={12} />}
                                                </button>
                                                {filteredHubs.map((hub) => (
                                                    <button
                                                        key={`${hub.name}-${hub.state}`}
                                                        type="button"
                                                        onClick={() => { setCity(hub.name); setCitySearchText(''); setIsCityOpen(false); }}
                                                        className={`w-full text-left px-3 py-2 rounded-xl flex items-center justify-between font-semibold ${city === hub.name ? 'bg-rose-600 text-white' : 'hover:bg-white/10 text-zinc-200'}`}
                                                    >
                                                        <span className="truncate">{hub.name}</span>
                                                        <span className="text-[10px] text-zinc-400 ml-2 shrink-0">{hub.state}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Query Input */}
                                <div className="flex-1 flex items-center px-1.5 min-w-0">
                                    <input
                                        type="text"
                                        placeholder={isSale ? 'Search 2/3 BHK, society, plot...' : 'Search PG, flat, campus, area...'}
                                        value={searchQuery}
                                        onFocus={() => setShowSuggestions(true)}
                                        onChange={(e) => {
                                            setSearchQuery(e.target.value);
                                            setShowSuggestions(true);
                                        }}
                                        className="w-full bg-transparent text-xs sm:text-sm font-medium text-white placeholder:text-zinc-400 focus:outline-none truncate"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleNearMe}
                                        className="p-1.5 text-zinc-400 hover:text-rose-400 transition-colors shrink-0 cursor-pointer"
                                        title="Search near my current location"
                                        aria-label="Search near my current location"
                                    >
                                        <Crosshair size={15} />
                                    </button>
                                </div>
                            </div>

                            {/* Live Suggestions Dropdown */}
                            {showSuggestions && filteredSuggestions.length > 0 && (
                                <div className="absolute bottom-full sm:bottom-auto sm:top-full left-0 right-0 mb-2 sm:mb-0 sm:mt-2 glass-obsidian rounded-2xl overflow-hidden z-40">
                                    {filteredSuggestions.map((s) => (
                                        <button
                                            key={s}
                                            type="button"
                                            onClick={() => {
                                                setSearchQuery(s);
                                                setShowSuggestions(false);
                                                navigate(`/listings?purpose=${activePurpose}&q=${encodeURIComponent(s)}`);
                                            }}
                                            className="w-full text-left px-4 py-2.5 text-xs font-medium text-zinc-200 hover:bg-white/10 hover:text-white flex items-center gap-2 border-b border-white/[0.06] last:border-0"
                                        >
                                            <MapPin size={12} className="text-rose-400 shrink-0" />
                                            <span className="truncate">{s}</span>
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Primary Search CTA */}
                            <button
                                type="submit"
                                className="w-full sm:w-auto bg-rose-600 hover:bg-rose-500 active:scale-[0.98] text-white font-extrabold text-xs sm:text-sm py-3 sm:py-3 px-6 rounded-xl sm:rounded-full flex items-center justify-center gap-2 transition-all shadow-[0_10px_28px_-8px_rgba(225,29,72,0.8)] shrink-0 cursor-pointer"
                            >
                                <Search size={14} />
                                <span>Search</span>
                            </button>
                        </form>

                        {/* Action CTAs + Location Chips */}
                        <div className="hero-intro-fade space-y-3.5 pt-1">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <Link
                                    to={`/listings?purpose=${activePurpose}`}
                                    className="inline-flex items-center gap-2 bg-[#F5F2EC] hover:bg-white text-zinc-950 font-extrabold text-xs px-5 py-2.5 rounded-full transition-all hover:scale-[1.02] shadow-[0_12px_28px_-10px_rgba(255,255,255,0.3)]"
                                >
                                    <span>Explore {isSale ? 'Properties' : 'Stays'}</span>
                                    <ArrowRight size={13} />
                                </Link>
                                <Link
                                    to={`/dashboard/add-listing?purpose=${activePurpose}`}
                                    className="inline-flex items-center gap-1.5 bg-white/[0.07] hover:bg-white/[0.15] text-white font-extrabold text-xs px-5 py-2.5 rounded-full border border-white/20 backdrop-blur-md transition-all"
                                >
                                    <span>+ List Property Free</span>
                                </Link>
                            </div>

                            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none flex-nowrap">
                                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500 mr-1.5 shrink-0 hidden sm:inline">
                                    Hubs
                                </span>
                                {QUICK_CITIES.map((loc) => (
                                    <button
                                        key={loc}
                                        type="button"
                                        onClick={() => {
                                            setSearchQuery(loc);
                                            navigate(`/listings?purpose=${activePurpose}&q=${encodeURIComponent(loc)}`);
                                        }}
                                        className="px-3 py-1 rounded-full bg-white/[0.06] hover:bg-rose-600/80 border border-white/10 hover:border-rose-500/60 text-[10px] sm:text-[11px] font-semibold text-zinc-300 hover:text-white transition-all shrink-0 whitespace-nowrap cursor-pointer"
                                    >
                                        {loc}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Right: Floating Featured Residence Card with DOF Perspective (Desktop) */}
                    <div className="hidden lg:flex lg:col-span-4 justify-end items-end pb-1">
                        <Link
                            ref={spotlightRef}
                            to={`/property/${currentSpotlight.$id || currentSpotlight.id}`}
                            className="group w-full max-w-[320px] glass-obsidian rounded-[1.75rem] p-3 text-left transition-colors hover:border-rose-500/[0.45] will-change-transform"
                            style={{ transformStyle: 'preserve-3d' }}
                        >
                            <div className="relative aspect-[4/3] rounded-[1.25rem] overflow-hidden bg-zinc-900 mb-3.5">
                                <img
                                    src={spotlightImg}
                                    alt={currentSpotlight.title}
                                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                                    onError={(e) => {
                                        e.currentTarget.src = isSale
                                            ? '/properties/crossings/crossings_republik_towers.jpg'
                                            : '/properties/crossings/indian_bedroom.jpg';
                                    }}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15" />

                                <span className="absolute top-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-[10px] font-bold uppercase tracking-[0.12em] text-white">
                                    <Sparkles size={10} className="text-rose-400" />
                                    Featured {isSale ? 'Sale' : 'Stay'}
                                </span>

                                <span className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                                    <span className="text-lg font-black tracking-tight">
                                        {isSale
                                            ? formatPropertyPrice(currentSpotlight.price, 'sell')
                                            : `₹${Number(currentSpotlight.price || 10000).toLocaleString()}`}
                                        {!isSale && <span className="text-[11px] font-medium text-zinc-300">/mo</span>}
                                    </span>
                                    <span className="w-8 h-8 rounded-full bg-white text-zinc-950 flex items-center justify-center group-hover:bg-rose-500 group-hover:text-white transition-colors">
                                        <ArrowUpRight size={14} />
                                    </span>
                                </span>
                            </div>

                            <div className="px-1.5 pb-1">
                                <h3 className="text-sm font-extrabold text-[#F5F2EC] line-clamp-1 group-hover:text-rose-300 transition-colors">
                                    {currentSpotlight.title}
                                </h3>
                                <p className="text-[11px] text-zinc-400 flex items-center gap-1 mt-1 truncate">
                                    <MapPin size={11} className="text-rose-400 shrink-0" />
                                    <span className="truncate">{currentSpotlight.location}</span>
                                </p>
                            </div>
                        </Link>
                    </div>
                </div>
            </div>

            {/* ── Bottom Scroll Cue ── */}
            <div className="hidden sm:flex relative z-20 pb-5 justify-center pointer-events-none">
                <div className="flex flex-col items-center gap-2 opacity-80">
                    <span className="text-[9px] font-bold uppercase tracking-[0.28em] text-zinc-400">
                        Scroll to Explore
                    </span>
                    <span className="w-px h-7 bg-gradient-to-b from-rose-500 to-transparent animate-scroll-cue" />
                </div>
            </div>
        </section>
    );
};

export default Hero;
