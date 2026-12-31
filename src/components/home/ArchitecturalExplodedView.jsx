import React, { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Layers, RotateCcw, Sparkles, ArrowRight, ShieldCheck, Move3d } from 'lucide-react';
import { Link } from 'react-router-dom';

gsap.registerPlugin(ScrollTrigger);

const buildLayerMeta = (isSale) => [
    {
        id: 4,
        code: '05',
        title: isSale ? 'Terrace & Club Amenities' : 'Rooftop & Connectivity',
        subtitle: isSale ? 'Sky deck, solar & resident lounge' : 'High-speed WiFi, backup & lounge',
        detail: isSale
            ? 'Every high-rise society listing maps rooftop amenities, backup power, and green terraces upfront before your site visit.'
            : 'Filter PGs and flats by real power backup, verified WiFi, rooftop laundry, and shared lounge facilities.',
        metric: isSale ? 'Full Spec Sheet' : '100% Listed',
        accent: '#FB7185',
        baseY: 2.38,
        explodeOffset: 2.45,
        cameraTargetY: 3.1,
    },
    {
        id: 3,
        code: '04',
        title: isSale ? 'Interior Layout & Finish' : 'Verified Living Suites',
        subtitle: isSale ? 'True BHK dimensions & furnishing' : 'Furnished rooms & real walkthroughs',
        detail: isSale
            ? 'Room counts, carpet area, semi/fully furnished finish, and natural light angles documented straight from the source.'
            : 'Inspect real bedroom layouts, attached washroom details, and single/double sharing setups with zero surprise photos.',
        metric: isSale ? 'Real Floorplan' : 'Real Photos',
        accent: '#F59E0B',
        baseY: 1.56,
        explodeOffset: 1.48,
        cameraTargetY: 1.9,
    },
    {
        id: 2,
        code: '03',
        title: 'Daylight & Balcony Envelope',
        subtitle: 'Cross ventilation & open views',
        detail: 'Cantilevered glass balconies and wide window glazing frame society views, daylight direction, and street-level calm.',
        metric: 'Open Aspect',
        accent: '#38BDF8',
        baseY: 0.78,
        explodeOffset: 0.52,
        cameraTargetY: 0.85,
    },
    {
        id: 1,
        code: '02',
        title: isSale ? 'Structure & Gated Security' : 'Safety & Verification Core',
        subtitle: isSale ? 'Freehold status & society gates' : 'Manual admin review & CCTV core',
        detail: isSale
            ? 'Listings undergo team verification covering ownership type, society name, possession readiness, and seller contact.'
            : 'Every property stays in review until StaySetu verifies the owner phone, location pin, and living standards.',
        metric: 'Admin Vetted',
        accent: '#E11D48',
        baseY: 0.0,
        explodeOffset: -0.45,
        cameraTargetY: -0.25,
    },
    {
        id: 0,
        code: '01',
        title: 'Direct Owner Bridge',
        subtitle: isSale ? 'Transparent price & seller line' : 'Upfront rent, deposit & WhatsApp',
        detail: isSale
            ? 'The foundation of StaySetu: connect directly with sellers and schedule site visits with complete pricing clarity.'
            : 'Direct WhatsApp and visit scheduling connect students and families straight to owners — no guesswork, clear terms.',
        metric: 'Direct Desk',
        accent: '#10B981',
        baseY: -0.86,
        explodeOffset: -1.42,
        cameraTargetY: -1.45,
    },
];

// Creates a subtle architectural grid texture via offscreen canvas (no external asset needed)
function createGridTexture() {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#090A0F';
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    const step = 32;
    for (let i = 0; i <= size; i += step) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, size);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(size, i);
        ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(225,29,72,0.22)';
    ctx.lineWidth = 2;
    ctx.strokeRect(24, 24, size - 48, size - 48);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
}

function disposeObject(obj) {
    obj.traverse((child) => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) {
            if (Array.isArray(child.material)) {
                child.material.forEach((m) => {
                    if (m.map) m.map.dispose();
                    m.dispose();
                });
            } else {
                if (child.material.map) child.material.map.dispose();
                child.material.dispose();
            }
        }
    });
}

const ArchitecturalExplodedView = ({ purpose = 'rent' }) => {
    const isSale = purpose === 'sell';
    const layersMeta = useMemo(() => buildLayerMeta(isSale), [isSale]);

    const sectionRef = useRef(null);
    const canvasHostRef = useRef(null);
    const [activeLayerId, setActiveLayerId] = useState(null);
    const [explodeValue, setExplodeValue] = useState(0.72);
    const [manualOverride, setManualOverride] = useState(false);
    const [webglSupported] = useState(() => {
        if (typeof document === 'undefined') return true;
        try {
            const c = document.createElement('canvas');
            return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
        } catch {
            return false;
        }
    });

    // Refs read inside the Three.js animation loop without re-initializing WebGL
    const stateRef = useRef({
        targetExplode: 0.72,
        currentExplode: 0.15,
        targetRotY: 0.68,
        currentRotY: 0.45,
        targetRotX: 0.34,
        currentRotX: 0.28,
        scrollRotY: 0,
        activeLayerId: null,
        isDragging: false,
        lastPointerX: 0,
        lastPointerY: 0,
        targetCamY: 0.55,
        currentCamY: 0.55,
        targetCamZ: 10.6,
        currentCamZ: 11.4,
        inView: true,
        reducedMotion: false,
    });

    const syncSliderRef = useRef(null);
    const manualOverrideRef = useRef(false);

    useEffect(() => {
        manualOverrideRef.current = manualOverride;
    }, [manualOverride]);

    const handleSelectLayer = useCallback((layerId) => {
        const nextId = activeLayerId === layerId ? null : layerId;
        setActiveLayerId(nextId);
        stateRef.current.activeLayerId = nextId;

        if (nextId !== null) {
            const meta = layersMeta.find((l) => l.id === nextId);
            if (meta) {
                stateRef.current.targetExplode = 1.0;
                stateRef.current.targetCamY = meta.cameraTargetY * 0.42 + 0.5;
                stateRef.current.targetCamZ = 8.4;
                setExplodeValue(1);
                setManualOverride(true);
                if (syncSliderRef.current) syncSliderRef.current.value = '1';
            }
        } else {
            stateRef.current.targetCamY = 0.55;
            stateRef.current.targetCamZ = 10.4;
        }
    }, [activeLayerId, layersMeta]);

    const handleSetMode = useCallback((value) => {
        setManualOverride(true);
        setActiveLayerId(null);
        stateRef.current.activeLayerId = null;
        setExplodeValue(value);
        stateRef.current.targetExplode = value;
        stateRef.current.targetCamY = 0.55;
        stateRef.current.targetCamZ = 10.4;
        if (syncSliderRef.current) syncSliderRef.current.value = String(value);
    }, []);

    const handleSliderChange = useCallback((e) => {
        const val = parseFloat(e.target.value);
        setManualOverride(true);
        setActiveLayerId(null);
        stateRef.current.activeLayerId = null;
        setExplodeValue(val);
        stateRef.current.targetExplode = val;
    }, []);

    const handleResetView = useCallback(() => {
        setActiveLayerId(null);
        stateRef.current.activeLayerId = null;
        setManualOverride(false);
        setExplodeValue(0.75);
        stateRef.current.targetExplode = 0.75;
        stateRef.current.targetRotY = 0.68;
        stateRef.current.targetRotX = 0.34;
        stateRef.current.targetCamY = 0.55;
        stateRef.current.targetCamZ = 10.4;
        if (syncSliderRef.current) syncSliderRef.current.value = '0.75';
    }, []);

    // Initialize Three.js Low-Key Architectural Studio
    useEffect(() => {
        const host = canvasHostRef.current;
        if (!host || !webglSupported) return;

        // Check reduced motion preference
        const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        stateRef.current.reducedMotion = reducedQuery.matches;

        // Safe WebGL renderer initialization
        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({
                antialias: true,
                alpha: true,
                powerPreference: 'high-performance',
            });
        } catch {
            return;
        }

        const width = host.clientWidth || 640;
        const height = host.clientHeight || 520;
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.18;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        host.innerHTML = '';
        host.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x070709, 0.042);

        const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
        camera.position.set(0, 1.8, 11.4);

        // ── Low-Key Architectural Studio Lighting ──
        const ambient = new THREE.AmbientLight(0xd4d8e8, 0.42);
        scene.add(ambient);

        const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.25);
        keyLight.position.set(6, 10, 7);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 1;
        keyLight.shadow.camera.far = 28;
        keyLight.shadow.bias = -0.0005;
        scene.add(keyLight);

        const rimLightRose = new THREE.DirectionalLight(0xe11d48, 1.9);
        rimLightRose.position.set(-7, 4, -5);
        scene.add(rimLightRose);

        const coolFill = new THREE.DirectionalLight(0x7dd3fc, 0.72);
        coolFill.position.set(-6, -2, 6);
        scene.add(coolFill);

        const warmCoreLight = new THREE.PointLight(0xffb464, 3.2, 8.5, 1.6);
        warmCoreLight.position.set(0, 1.7, 0.5);
        scene.add(warmCoreLight);

        // Root pivot group
        const root = new THREE.Group();
        scene.add(root);

        // Subtle base ground shadow receiver ring
        const shadowFloor = new THREE.Mesh(
            new THREE.CircleGeometry(6.8, 64),
            new THREE.MeshStandardMaterial({
                color: 0x090a0e,
                roughness: 0.9,
                metalness: 0.15,
                transparent: true,
                opacity: 0.6,
            })
        );
        shadowFloor.rotation.x = -Math.PI / 2;
        shadowFloor.position.y = -2.8;
        shadowFloor.receiveShadow = true;
        scene.add(shadowFloor);

        // Vertical guide axis lines (appear as architecture explodes)
        const guideLineMat = new THREE.LineDashedMaterial({
            color: 0xe11d48,
            transparent: true,
            opacity: 0.35,
            dashSize: 0.16,
            gapSize: 0.14,
        });
        const guideCoords = [
            [-1.95, -1.45],
            [1.95, -1.45],
            [-1.95, 1.45],
            [1.95, 1.45],
        ];
        const guideLines = [];
        guideCoords.forEach(([x, z]) => {
            const g = new THREE.BufferGeometry().setFromPoints([
                new THREE.Vector3(x, -2.5, z),
                new THREE.Vector3(x, 5.1, z),
            ]);
            const line = new THREE.Line(g, guideLineMat.clone());
            line.computeLineDistances();
            root.add(line);
            guideLines.push(line);
        });

        // Helper for materials that cleanly respond to layer focus dimming
        const registerMat = (mat, baseOpacity = 1) => {
            mat.userData.baseOpacity = baseOpacity;
            if (baseOpacity < 1) mat.transparent = true;
            return mat;
        };

        const createStdMat = (opts) => {
            const m = new THREE.MeshStandardMaterial({
                roughness: 0.45,
                metalness: 0.25,
                ...opts,
            });
            return registerMat(m, opts.opacity ?? 1);
        };

        // 5 Architectural Layer Groups
        const layerGroups = [];
        const baseYMap = [-0.86, 0.0, 0.78, 1.56, 2.38];
        const explodeOffsetMap = [-1.42, -0.45, 0.52, 1.48, 2.45];

        // ── LAYER 0: Direct Foundation & Owner Bridge Plinth ──
        const g0 = new THREE.Group();
        const gridTex = createGridTexture();
        const plinth = new THREE.Mesh(
            new THREE.BoxGeometry(4.6, 0.28, 3.6),
            createStdMat({ color: 0x11131a, roughness: 0.55, metalness: 0.35 })
        );
        plinth.castShadow = true;
        plinth.receiveShadow = true;
        g0.add(plinth);

        const gridPlate = new THREE.Mesh(
            new THREE.PlaneGeometry(4.35, 3.35),
            createStdMat({
                map: gridTex || undefined,
                color: 0xffffff,
                roughness: 0.7,
                metalness: 0.2,
                opacity: 0.92,
            })
        );
        gridPlate.rotation.x = -Math.PI / 2;
        gridPlate.position.y = 0.145;
        g0.add(gridPlate);

        // Glowing crimson bridge strip on foundation edge
        const bridgeStrip = new THREE.Mesh(
            new THREE.BoxGeometry(4.64, 0.045, 0.06),
            createStdMat({
                color: 0x10b981,
                emissive: 0x10b981,
                emissiveIntensity: 1.5,
                roughness: 0.2,
            })
        );
        bridgeStrip.position.set(0, 0.04, 1.8);
        g0.add(bridgeStrip);

        // Corner coordinate beacons
        const beaconGeo = new THREE.SphereGeometry(0.065, 16, 16);
        const beaconMat = createStdMat({
            color: 0xe11d48,
            emissive: 0xe11d48,
            emissiveIntensity: 2.2,
        });
        [[-2.05, 1.55], [2.05, 1.55], [-2.05, -1.55], [2.05, -1.55]].forEach(([bx, bz]) => {
            const b = new THREE.Mesh(beaconGeo, beaconMat);
            b.position.set(bx, 0.18, bz);
            g0.add(b);
        });
        layerGroups[0] = g0;

        // ── LAYER 1: Structure & Security Core ──
        const g1 = new THREE.Group();
        const structSlab = new THREE.Mesh(
            new THREE.BoxGeometry(4.0, 0.16, 3.0),
            createStdMat({ color: 0x222631, roughness: 0.58, metalness: 0.28 })
        );
        structSlab.castShadow = true;
        structSlab.receiveShadow = true;
        g1.add(structSlab);

        // 6 shear concrete columns
        const colGeo = new THREE.BoxGeometry(0.24, 0.72, 0.24);
        const colMat = createStdMat({ color: 0x353b4a, roughness: 0.48, metalness: 0.35 });
        [
            [-1.78, -1.28], [0, -1.28], [1.78, -1.28],
            [-1.78, 1.28], [0, 1.28], [1.78, 1.28],
        ].forEach(([cx, cz]) => {
            const col = new THREE.Mesh(colGeo, colMat);
            col.position.set(cx, 0.42, cz);
            col.castShadow = true;
            g1.add(col);
        });

        // Central stairwell / security elevator core
        const coreBox = new THREE.Mesh(
            new THREE.BoxGeometry(0.92, 0.72, 0.85),
            createStdMat({ color: 0x161922, roughness: 0.42, metalness: 0.4 })
        );
        coreBox.position.set(0, 0.42, -0.35);
        g1.add(coreBox);

        // Security accent rim
        const secHalo = new THREE.Mesh(
            new THREE.BoxGeometry(0.96, 0.05, 0.89),
            createStdMat({
                color: 0xe11d48,
                emissive: 0xe11d48,
                emissiveIntensity: 1.8,
            })
        );
        secHalo.position.set(0, 0.76, -0.35);
        g1.add(secHalo);
        layerGroups[1] = g1;

        // ── LAYER 2: Daylight & Cantilevered Glass Balconies ──
        const g2 = new THREE.Group();
        const midSlab = new THREE.Mesh(
            new THREE.BoxGeometry(4.28, 0.14, 3.24),
            createStdMat({ color: 0x2c313f, roughness: 0.5, metalness: 0.3 })
        );
        midSlab.castShadow = true;
        midSlab.receiveShadow = true;
        g2.add(midSlab);

        // Architectural glass balustrades wrapped on front and sides
        const glassMat = createStdMat({
            color: 0x7dd3fc,
            roughness: 0.08,
            metalness: 0.75,
            opacity: 0.36,
            transparent: true,
        });
        const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(4.22, 0.42, 0.05), glassMat);
        frontGlass.position.set(0, 0.28, 1.56);
        g2.add(frontGlass);

        const leftGlass = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 3.16), glassMat);
        leftGlass.position.set(-2.08, 0.28, 0);
        g2.add(leftGlass);

        const rightGlass = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 3.16), glassMat);
        rightGlass.position.set(2.08, 0.28, 0);
        g2.add(rightGlass);

        // Slender top steel handrail
        const railMat = createStdMat({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.85 });
        const frontRail = new THREE.Mesh(new THREE.BoxGeometry(4.26, 0.04, 0.07), railMat);
        frontRail.position.set(0, 0.5, 1.56);
        g2.add(frontRail);

        // Warm recessed soffit light line
        const soffit = new THREE.Mesh(
            new THREE.BoxGeometry(3.8, 0.035, 0.045),
            createStdMat({
                color: 0xfde68a,
                emissive: 0xf59e0b,
                emissiveIntensity: 1.35,
            })
        );
        soffit.position.set(0, -0.08, 1.54);
        g2.add(soffit);
        layerGroups[2] = g2;

        // ── LAYER 3: Verified Living Suites & Interiors ──
        const g3 = new THREE.Group();
        const suiteFloor = new THREE.Mesh(
            new THREE.BoxGeometry(3.96, 0.13, 2.96),
            createStdMat({ color: 0x3b312a, roughness: 0.65, metalness: 0.12 }) // warm wood tone
        );
        suiteFloor.castShadow = true;
        suiteFloor.receiveShadow = true;
        g3.add(suiteFloor);

        // Cutaway interior partition walls (warm ivory)
        const wallMat = createStdMat({ color: 0xded9d0, roughness: 0.68, metalness: 0.06 });
        const backWall = new THREE.Mesh(new THREE.BoxGeometry(3.92, 0.68, 0.12), wallMat);
        backWall.position.set(0, 0.4, -1.4);
        backWall.castShadow = true;
        g3.add(backWall);

        const dividerWall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 2.2), wallMat);
        dividerWall.position.set(-0.15, 0.37, -0.25);
        dividerWall.castShadow = true;
        g3.add(dividerWall);

        // Minimalist sofa block (left living zone)
        const sofa = new THREE.Mesh(
            new THREE.BoxGeometry(1.15, 0.24, 0.56),
            createStdMat({ color: 0xbe123c, roughness: 0.72, metalness: 0.05 })
        );
        sofa.position.set(-1.1, 0.19, 0.52);
        sofa.castShadow = true;
        g3.add(sofa);

        // Minimalist coffee table
        const table = new THREE.Mesh(
            new THREE.BoxGeometry(0.68, 0.12, 0.38),
            createStdMat({ color: 0x18181b, roughness: 0.35, metalness: 0.4 })
        );
        table.position.set(-1.05, 0.13, -0.05);
        g3.add(table);

        // Minimalist bed block (right bedroom suite)
        const bedBase = new THREE.Mesh(
            new THREE.BoxGeometry(1.12, 0.18, 1.32),
            createStdMat({ color: 0xf4f1eb, roughness: 0.78, metalness: 0.04 })
        );
        bedBase.position.set(0.95, 0.16, -0.18);
        bedBase.castShadow = true;
        g3.add(bedBase);

        const pillow = new THREE.Mesh(
            new THREE.BoxGeometry(0.9, 0.1, 0.28),
            createStdMat({ color: 0x27272a, roughness: 0.8 })
        );
        pillow.position.set(0.95, 0.28, -0.62);
        g3.add(pillow);

        // Warm interior architectural glowing window strip
        const warmGlowBar = new THREE.Mesh(
            new THREE.BoxGeometry(1.5, 0.05, 0.05),
            createStdMat({
                color: 0xffedd5,
                emissive: 0xf59e0b,
                emissiveIntensity: 2.1,
            })
        );
        warmGlowBar.position.set(0.95, 0.62, -1.32);
        g3.add(warmGlowBar);

        const livingGlowBar = new THREE.Mesh(
            new THREE.BoxGeometry(1.3, 0.05, 0.05),
            createStdMat({
                color: 0xffe4e6,
                emissive: 0xfb7185,
                emissiveIntensity: 1.5,
            })
        );
        livingGlowBar.position.set(-1.05, 0.62, -1.32);
        g3.add(livingGlowBar);
        layerGroups[3] = g3;

        // ── LAYER 4: Rooftop Terrace, Pergola & Connectivity ──
        const g4 = new THREE.Group();
        const roofSlab = new THREE.Mesh(
            new THREE.BoxGeometry(4.36, 0.16, 3.36),
            createStdMat({ color: 0x191c25, roughness: 0.48, metalness: 0.42 })
        );
        roofSlab.castShadow = true;
        roofSlab.receiveShadow = true;
        g4.add(roofSlab);

        // Parapet rim
        const parapetMat = createStdMat({ color: 0x2b303e, roughness: 0.4, metalness: 0.5 });
        const pFront = new THREE.Mesh(new THREE.BoxGeometry(4.36, 0.18, 0.12), parapetMat);
        pFront.position.set(0, 0.16, 1.62);
        g4.add(pFront);
        const pBack = new THREE.Mesh(new THREE.BoxGeometry(4.36, 0.18, 0.12), parapetMat);
        pBack.position.set(0, 0.16, -1.62);
        g4.add(pBack);

        // Architectural pergola louvers
        const slatGeo = new THREE.BoxGeometry(2.1, 0.05, 0.14);
        const slatMat = createStdMat({ color: 0xb45309, roughness: 0.45, metalness: 0.35 });
        for (let i = -3; i <= 3; i++) {
            const slat = new THREE.Mesh(slatGeo, slatMat);
            slat.position.set(-0.75, 0.56, i * 0.34);
            slat.castShadow = true;
            g4.add(slat);
        }

        // Solar panels array (dark satin blue-charcoal)
        const solarMat = createStdMat({ color: 0x0f172a, roughness: 0.16, metalness: 0.9 });
        for (let i = 0; i < 2; i++) {
            const panel = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.04, 0.72), solarMat);
            panel.position.set(1.1, 0.28, -0.5 + i * 0.92);
            panel.rotation.x = 0.22;
            g4.add(panel);
        }

        // Rooftop connectivity beacon ring (floating pulse)
        const ringGeo = new THREE.TorusGeometry(0.42, 0.025, 16, 48);
        const ringMat = createStdMat({
            color: 0xfb7185,
            emissive: 0xe11d48,
            emissiveIntensity: 2.4,
            opacity: 0.9,
            transparent: true,
        });
        const wifiRing = new THREE.Mesh(ringGeo, ringMat);
        wifiRing.rotation.x = Math.PI / 2;
        wifiRing.position.set(1.1, 0.85, 0.0);
        g4.add(wifiRing);

        layerGroups[4] = g4;

        layerGroups.forEach((grp, idx) => {
            grp.position.y = baseYMap[idx];
            root.add(grp);
        });

        // Subtle floating ambient dust motes for atmospheric depth of field
        const moteCount = 90;
        const motePositions = new Float32Array(moteCount * 3);
        for (let i = 0; i < moteCount; i++) {
            motePositions[i * 3] = (Math.random() - 0.5) * 11;
            motePositions[i * 3 + 1] = (Math.random() - 0.5) * 8;
            motePositions[i * 3 + 2] = (Math.random() - 0.5) * 7;
        }
        const moteGeo = new THREE.BufferGeometry();
        moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
        const moteMat = new THREE.PointsMaterial({
            color: 0xfde2e4,
            size: 0.035,
            transparent: true,
            opacity: 0.4,
            depthWrite: false,
        });
        const motes = new THREE.Points(moteGeo, moteMat);
        scene.add(motes);

        // Pointer drag orbit handlers
        const dom = renderer.domElement;
        const onPointerDown = (e) => {
            stateRef.current.isDragging = true;
            stateRef.current.lastPointerX = e.clientX;
            stateRef.current.lastPointerY = e.clientY;
            dom.style.cursor = 'grabbing';
        };
        const onPointerMove = (e) => {
            if (!stateRef.current.isDragging) return;
            const dx = e.clientX - stateRef.current.lastPointerX;
            const dy = e.clientY - stateRef.current.lastPointerY;
            stateRef.current.lastPointerX = e.clientX;
            stateRef.current.lastPointerY = e.clientY;
            stateRef.current.targetRotY += dx * 0.0068;
            stateRef.current.targetRotX = Math.max(0.08, Math.min(0.88, stateRef.current.targetRotX + dy * 0.0045));
        };
        const onPointerUp = () => {
            stateRef.current.isDragging = false;
            dom.style.cursor = 'grab';
        };

        dom.style.cursor = 'grab';
        dom.style.touchAction = 'pan-y';
        dom.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('pointerup', onPointerUp);

        // ResizeObserver for crisp responsiveness
        const resizeObserver = new ResizeObserver((entries) => {
            for (const entry of entries) {
                const w = entry.contentRect.width;
                const h = entry.contentRect.height;
                if (w > 0 && h > 0) {
                    camera.aspect = w / h;
                    camera.updateProjectionMatrix();
                    renderer.setSize(w, h);
                }
            }
        });
        resizeObserver.observe(host);

        // Pause loop when scrolled offscreen for battery & FPS efficiency
        const io = new IntersectionObserver(
            (entries) => {
                stateRef.current.inView = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.05 }
        );
        io.observe(host);

        // ScrollTrigger drives explosion & gentle camera orbit unless overridden manually
        const st = ScrollTrigger.create({
            trigger: sectionRef.current,
            start: 'top 78%',
            end: 'bottom 25%',
            scrub: 0.65,
            onUpdate: (self) => {
                if (stateRef.current.reducedMotion) return;
                const p = self.progress;
                stateRef.current.scrollRotY = (p - 0.5) * 0.58;
                if (!manualOverrideRef.current) {
                    // Smooth arc: assemble slightly → full exploded showcase
                    const eased = Math.min(1, Math.max(0, (p - 0.08) / 0.68));
                    stateRef.current.targetExplode = 0.12 + eased * 0.88;
                    if (syncSliderRef.current) {
                        syncSliderRef.current.value = stateRef.current.targetExplode.toFixed(2);
                    }
                }
            },
        });

        // Animation loop
        let rafId = 0;
        const clock = new THREE.Clock();

        const animate = () => {
            rafId = requestAnimationFrame(animate);
            if (!stateRef.current.inView) return;

            const elapsed = clock.getElapsedTime();
            const s = stateRef.current;

            // Damping
            const lerpFactor = s.reducedMotion ? 0.25 : 0.08;
            s.currentExplode += (s.targetExplode - s.currentExplode) * lerpFactor;

            const autoSpin = s.reducedMotion || s.isDragging ? 0 : Math.sin(elapsed * 0.28) * 0.12;
            const desiredY = s.targetRotY + s.scrollRotY + autoSpin;
            s.currentRotY += (desiredY - s.currentRotY) * 0.07;
            s.currentRotX += (s.targetRotX - s.currentRotX) * 0.07;
            s.currentCamY += (s.targetCamY - s.currentCamY) * 0.06;
            s.currentCamZ += (s.targetCamZ - s.currentCamZ) * 0.06;

            root.rotation.y = s.currentRotY;
            root.rotation.x = s.currentRotX;

            // Responsive FOV scaling on narrow screens
            const mobileZoomOut = camera.aspect < 0.95 ? 2.4 : 0;
            camera.position.y = s.currentCamY + 1.05;
            camera.position.z = s.currentCamZ + mobileZoomOut;
            camera.lookAt(0, s.currentCamY * 0.35 + 0.35, 0);

            // Apply layer explosion offsets + focus isolation (3D depth-of-field dimming)
            layerGroups.forEach((grp, idx) => {
                const isSelected = s.activeLayerId === null || s.activeLayerId === idx;
                const focusLift = s.activeLayerId === idx ? 0.18 : 0;
                const targetY = baseYMap[idx] + explodeOffsetMap[idx] * s.currentExplode + focusLift;
                grp.position.y += (targetY - grp.position.y) * 0.12;

                grp.traverse((child) => {
                    if (child.isMesh && child.material && !Array.isArray(child.material)) {
                        const baseOp = child.material.userData.baseOpacity ?? 1;
                        const desiredOp = isSelected ? baseOp : Math.min(baseOp, 0.16);
                        if (desiredOp < 0.99 && !child.material.transparent) {
                            child.material.transparent = true;
                        }
                        child.material.opacity += (desiredOp - child.material.opacity) * 0.12;
                    }
                });
            });

            // Guide lines visibility scales with explosion amount
            guideLines.forEach((l) => {
                l.material.opacity = Math.max(0, (s.currentExplode - 0.1) * 0.42);
            });

            // Subtle floating pulse on rooftop connectivity ring & motes
            wifiRing.position.y = 0.78 + Math.sin(elapsed * 2.2) * 0.09;
            wifiRing.scale.setScalar(1 + Math.sin(elapsed * 2.2) * 0.08);
            motes.rotation.y = elapsed * 0.02;

            renderer.render(scene, camera);
        };

        animate();

        return () => {
            cancelAnimationFrame(rafId);
            st.kill();
            io.disconnect();
            resizeObserver.disconnect();
            dom.removeEventListener('pointerdown', onPointerDown);
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', onPointerUp);
            disposeObject(scene);
            renderer.dispose();
        };
    }, [webglSupported]);

    const activeMeta = activeLayerId !== null
        ? layersMeta.find((l) => l.id === activeLayerId)
        : null;

    return (
        <section
            ref={sectionRef}
            id="exploded-architecture"
            className="relative py-20 sm:py-28 lg:py-32 bg-[#070709] text-[#F5F2EC] overflow-hidden"
        >
            {/* Atmospheric lighting & divider */}
            <div className="spotlight-divider absolute top-0 inset-x-0" />
            <div className="dof-orb absolute top-1/3 left-1/4 w-[420px] h-[420px] bg-rose-600/14" />
            <div className="dof-orb bottom-12 right-12 w-[360px] h-[360px] bg-amber-300/[0.08]" />
            <div className="cinema-grain absolute inset-0 pointer-events-none" />

            {/* Background Scene Typography */}
            <div
                aria-hidden="true"
                className="pointer-events-none select-none absolute inset-x-0 top-10 flex justify-center overflow-hidden"
            >
                <span className="font-display font-black uppercase tracking-[-0.04em] text-[15vw] sm:text-[13vw] leading-none scene-text-stroke opacity-35 whitespace-nowrap">
                    ANATOMY
                </span>
            </div>

            <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
                {/* Editorial Section Heading */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-14">
                    <div className="space-y-3 max-w-2xl">
                        <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-rose-400">
                            <span className="w-6 h-px bg-rose-500" />
                            <span>03 / Interactive Exploded View</span>
                        </div>
                        <h2 className="text-3xl sm:text-5xl lg:text-[3.4rem] font-black tracking-[-0.03em] leading-[1.03] text-[#F5F2EC]">
                            Every Layer,{' '}
                            <span className="font-editorial italic font-normal text-rose-400">
                                Verified Before You Visit.
                            </span>
                        </h2>
                    </div>

                    <p className="text-zinc-400 text-xs sm:text-sm max-w-md leading-relaxed">
                        Scroll to separate the architecture or drag in 3D to inspect how StaySetu structures every {isSale ? 'listed residence' : 'PG, room, and flat'} — from foundation pricing to rooftop amenities.
                    </p>
                </div>

                {/* Main Interactive Stage */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">

                    {/* Left: Three.js 3D Viewport */}
                    <div className="lg:col-span-7 relative">
                        <div className="glass-obsidian rounded-[2rem] overflow-hidden relative aspect-[4/3.6] sm:aspect-[16/11] lg:aspect-[5/4.3]">
                            {/* Subtle corner HUD */}
                            <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between gap-2 pointer-events-none">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/10 text-[10px] font-bold uppercase tracking-[0.15em] text-zinc-200">
                                    <Move3d size={12} className="text-rose-400" />
                                    Drag to Orbit • Scroll to Explode
                                </span>

                                <button
                                    type="button"
                                    onClick={handleResetView}
                                    className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 hover:bg-white/15 backdrop-blur-md border border-white/10 text-[10px] font-bold uppercase tracking-[0.14em] text-zinc-200 hover:text-white transition-colors cursor-pointer"
                                    title="Reset 3D Camera"
                                >
                                    <RotateCcw size={11} />
                                    Reset
                                </button>
                            </div>

                            {/* WebGL Canvas Host */}
                            {webglSupported ? (
                                <div ref={canvasHostRef} className="w-full h-full" />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                                    <Layers size={42} className="text-rose-400 mb-3" />
                                    <p className="text-sm font-bold text-white">Interactive 5-Layer Residence Blueprint</p>
                                    <p className="text-xs text-zinc-400 mt-1 max-w-xs">
                                        Select any layer on the right to inspect how StaySetu verifies every property.
                                    </p>
                                </div>
                            )}

                            {/* Bottom Interactive Control Strip */}
                            <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl px-3.5 py-2.5">
                                <div className="flex items-center gap-1 shrink-0">
                                    {[
                                        { label: 'Assembled', value: 0 },
                                        { label: 'Balanced', value: 0.58 },
                                        { label: 'Exploded', value: 1 },
                                    ].map((mode) => {
                                        const isActive = Math.abs(explodeValue - mode.value) < 0.14;
                                        return (
                                            <button
                                                key={mode.label}
                                                type="button"
                                                onClick={() => handleSetMode(mode.value)}
                                                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                                                    isActive
                                                        ? 'bg-rose-600 text-white'
                                                        : 'text-zinc-400 hover:text-white hover:bg-white/10'
                                                }`}
                                            >
                                                {mode.label}
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="flex items-center gap-2.5 flex-1 min-w-[120px] max-w-[220px]">
                                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider shrink-0">
                                        Split
                                    </span>
                                    <input
                                        ref={syncSliderRef}
                                        type="range"
                                        min="0"
                                        max="1"
                                        step="0.01"
                                        defaultValue={explodeValue}
                                        onChange={handleSliderChange}
                                        aria-label="Exploded view separation amount"
                                        className="w-full accent-rose-500 h-1 bg-white/15 rounded-full cursor-pointer"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Interactive Layer Stack Inspector */}
                    <div className="lg:col-span-5 space-y-2.5">
                        {layersMeta.map((layer) => {
                            const selected = activeLayerId === layer.id;
                            return (
                                <button
                                    key={layer.code}
                                    type="button"
                                    onClick={() => handleSelectLayer(layer.id)}
                                    className={`w-full text-left rounded-2xl p-4 sm:p-4.5 transition-all duration-300 border cursor-pointer ${
                                        selected
                                            ? 'bg-white/[0.08] border-rose-500/60 shadow-[0_16px_40px_-16px_rgba(225,29,72,0.5)]'
                                            : 'bg-white/[0.025] border-white/[0.07] hover:bg-white/[0.055] hover:border-white/20'
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-start gap-3 min-w-0">
                                            <span
                                                className="font-mono text-[11px] font-black px-2 py-0.5 rounded-md border shrink-0 mt-0.5"
                                                style={{
                                                    color: layer.accent,
                                                    borderColor: `${layer.accent}55`,
                                                    backgroundColor: `${layer.accent}18`,
                                                }}
                                            >
                                                {layer.code}
                                            </span>
                                            <div className="min-w-0">
                                                <h3 className="text-sm sm:text-[15px] font-extrabold text-[#F5F2EC] leading-snug">
                                                    {layer.title}
                                                </h3>
                                                <p className="text-[11px] text-zinc-400 mt-0.5">
                                                    {layer.subtitle}
                                                </p>
                                            </div>
                                        </div>
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-300 bg-white/[0.06] px-2.5 py-1 rounded-full shrink-0">
                                            {layer.metric}
                                        </span>
                                    </div>

                                    {selected && (
                                        <p className="text-xs text-zinc-300 leading-relaxed mt-3 pt-3 border-t border-white/10 animate-fade-in">
                                            {layer.detail}
                                        </p>
                                    )}
                                </button>
                            );
                        })}

                        <div className="pt-3 flex flex-wrap items-center justify-between gap-3 px-1">
                            <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
                                {activeMeta ? (
                                    <>
                                        <Sparkles size={13} className="text-rose-400" />
                                        <span>Isolating Layer {activeMeta.code} — click again to view all</span>
                                    </>
                                ) : (
                                    <>
                                        <ShieldCheck size={13} className="text-emerald-400" />
                                        <span>Click any layer to isolate it in 3D focus</span>
                                    </>
                                )}
                            </span>
                            <Link
                                to={`/listings?purpose=${purpose}`}
                                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-rose-400 hover:text-rose-300 transition-colors"
                            >
                                <span>Explore Verified Listings</span>
                                <ArrowRight size={13} />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ArchitecturalExplodedView;
