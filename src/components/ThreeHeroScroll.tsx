import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles, ArrowDown, ChevronRight, BookOpen, CheckCircle } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface ThreeHeroScrollProps {
  onOpenTrial: () => void;
  onExploreLibrary: () => void;
}

export const ThreeHeroScroll: React.FC<ThreeHeroScrollProps> = ({ onOpenTrial, onExploreLibrary }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    // Detect software WebGL as per Three.js skill
    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    /* =========================================
       1. Three.js Scene & Camera Setup
       ========================================= */
    const canvas = canvasRef.current;
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 12;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    // Studio Lighting Rig
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfffaed, 1.6);
    keyLight.position.set(7, 9, 8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.85);
    fillLight.position.set(-7, -2, 6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfffbeb, 0.75);
    rimLight.position.set(0, 6, -6);
    scene.add(rimLight);

    /* =========================================
       2. Section 4 Luxury 3D Hardcover Textures
       - Front Cover: Luxury Gold-stamped Navy Hardcover (Section 4 matching)
       - Spine: Gold vertical foil typography
       - Left & Right Inside Pages for Unfolding
       ========================================= */
    
    // Front Hardcover: Identical to Section 4 luxury 3D hardcover
    const createSection4HardcoverTexture = () => {
      const c = document.createElement('canvas');
      c.width = 1024;
      c.height = 1440;
      const ctx = c.getContext('2d')!;

      // Deep obsidian navy to midnight blue gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 1024, 1440);
      bgGrad.addColorStop(0, '#111827');
      bgGrad.addColorStop(0.45, '#0f172a');
      bgGrad.addColorStop(1, '#1e1b4b');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1024, 1440);

      // Subtle fine leather grain noise
      ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
      for (let i = 0; i < 22000; i++) {
        const rx = Math.random() * 1024;
        const ry = Math.random() * 1440;
        ctx.fillRect(rx, ry, 1.5, 1.5);
      }

      // Outer gold foil embossed frame
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 5;
      ctx.strokeRect(50, 50, 924, 1340);

      // Inner bright gold frame
      ctx.strokeStyle = '#FDE047';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(66, 66, 892, 1308);

      // Ornate corner brackets
      const drawCorner = (x: number, y: number, angle: number) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, 32);
        ctx.lineTo(0, 0);
        ctx.lineTo(32, 0);
        ctx.stroke();
        ctx.fillStyle = '#FFE000';
        ctx.fillRect(-3, -3, 6, 6);
        ctx.restore();
      };
      drawCorner(76, 76, 0);
      drawCorner(948, 76, Math.PI / 2);
      drawCorner(948, 1364, Math.PI);
      drawCorner(76, 1364, -Math.PI / 2);

      // Top Tag
      ctx.fillStyle = '#FFE000';
      ctx.font = '900 28px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('SPECIAL 3D EDITION', 110, 150);

      ctx.fillStyle = '#FDE68A';
      ctx.font = 'bold 24px sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('EST. 2026', 914, 150);

      // Divider bar
      ctx.fillStyle = '#FFE000';
      ctx.fillRect(110, 175, 120, 6);

      // Center Main Title
      ctx.textAlign = 'center';

      // 3D Shadow for MILLIE'S
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.font = '900 112px sans-serif';
      ctx.fillText("MILLIE'S", 516, 566);

      ctx.fillStyle = '#FDE047';
      ctx.fillText("MILLIE'S", 512, 560);

      // LIBRARY
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.font = '900 92px sans-serif';
      ctx.fillText('LIBRARY', 516, 666);

      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('LIBRARY', 512, 660);

      // Subtitle
      ctx.fillStyle = '#FEF08A';
      ctx.font = 'bold 36px sans-serif';
      ctx.fillText('인류의 지혜 15만 권을 담은 단 한 권의 책', 512, 750);

      // Ornamental Stars
      ctx.fillStyle = '#D97706';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('✦ ✦ ✦', 512, 820);

      // Bottom section
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(110, 1240);
      ctx.lineTo(914, 1240);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#FDE68A';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('UNLIMITED SUBSCRIPTION', 110, 1290);

      // Bottom badge
      ctx.fillStyle = '#FFE000';
      ctx.fillRect(660, 1255, 254, 48);
      ctx.fillStyle = '#111827';
      ctx.font = '900 24px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FIRST MONTH FREE', 787, 1288);

      const texture = new THREE.CanvasTexture(c);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    };

    // Spine Texture
    const createSpineTexture = () => {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 1024;
      const ctx = c.getContext('2d')!;

      const grad = ctx.createLinearGradient(0, 0, 128, 0);
      grad.addColorStop(0, '#0c1222');
      grad.addColorStop(0.35, '#1e293b');
      grad.addColorStop(0.65, '#1e293b');
      grad.addColorStop(1, '#0c1222');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 1024);

      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 20, 108, 984);

      ctx.save();
      ctx.translate(64, 512);
      ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 36px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('MILLIE CLASSICS · 150,000 VOLS', 0, 0);
      ctx.restore();

      const texture = new THREE.CanvasTexture(c);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    };

    // Paper edge strata
    const createPageEdgeTexture = () => {
      const c = document.createElement('canvas');
      c.width = 64;
      c.height = 512;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#fbf9f4';
      ctx.fillRect(0, 0, 64, 512);

      for (let y = 0; y < 512; y += 3) {
        ctx.fillStyle = y % 6 === 0 ? '#e8e4d8' : '#ded9cb';
        ctx.fillRect(0, y, 64, 1);
      }
      const texture = new THREE.CanvasTexture(c);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    };

    // Inside Left Page (Revealed when unfolded): Table of Contents
    const createLeftPageTexture = () => {
      const c = document.createElement('canvas');
      c.width = 1024;
      c.height = 1440;
      const ctx = c.getContext('2d')!;

      const bgGrad = ctx.createLinearGradient(0, 0, 1024, 0);
      bgGrad.addColorStop(0, '#EAE5D8');
      bgGrad.addColorStop(0.12, '#FAF7EF');
      bgGrad.addColorStop(1, '#FFFDF8');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1024, 1440);

      ctx.strokeStyle = 'rgba(0,0,0,0.06)';
      ctx.lineWidth = 2;
      ctx.strokeRect(60, 60, 904, 1320);

      ctx.fillStyle = '#b45309';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('MILLIE CLASSICS ARCHIVE', 100, 140);

      ctx.fillStyle = '#111827';
      ctx.font = '900 56px sans-serif';
      ctx.fillText('목차 및 특별 수록작', 100, 230);

      ctx.fillStyle = '#FFE000';
      ctx.fillRect(100, 265, 120, 6);

      // Chapters List
      const chapters = [
        { num: '01', title: '데미안', author: '헤르만 헤세', page: 'P. 017' },
        { num: '02', title: '돈키호테', author: '미겔 데 세르반테스', page: 'P. 182' },
        { num: '03', title: '노인과 바다', author: '어니스트 헤밍웨이', page: 'P. 340' },
      ];

      chapters.forEach((ch, idx) => {
        const yPos = 360 + idx * 140;
        ctx.fillStyle = '#1f2937';
        ctx.font = 'bold 36px sans-serif';
        ctx.fillText(`${ch.num}. ${ch.title}`, 100, yPos);

        ctx.fillStyle = '#6b7280';
        ctx.font = '500 26px sans-serif';
        ctx.fillText(`저자: ${ch.author}`, 100, yPos + 40);

        ctx.fillStyle = '#9ca3af';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText(ch.page, 860, yPos + 10);
      });

      // Bottom Notice Box
      ctx.fillStyle = '#FEF3C7';
      ctx.fillRect(100, 840, 824, 300);
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 2;
      ctx.strokeRect(100, 840, 824, 300);

      ctx.fillStyle = '#92400E';
      ctx.font = '900 30px sans-serif';
      ctx.fillText('★ 밀리의 서재 구독자 추천 명작 소설', 140, 910);

      ctx.fillStyle = '#78350F';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('• 데미안·돈키호테·노인과 바다 완역본 무제한 열람', 140, 970);
      ctx.fillText('• 책 한 권 가격으로 15만 권을 자유롭게 구독 감상', 140, 1020);
      ctx.fillText('• 전문 성우 오디오북과 챗북 요약까지 한 번에', 140, 1070);

      ctx.fillStyle = '#9ca3af';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('MILLIE 2026', 100, 1320);

      const texture = new THREE.CanvasTexture(c);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    };

    // Inside Right Page: Demian Cover & First Chapter Preview
    const createRightPageTexture = () => {
      const c = document.createElement('canvas');
      c.width = 1024;
      c.height = 1440;
      const ctx = c.getContext('2d')!;

      const bgGrad = ctx.createLinearGradient(0, 0, 1024, 0);
      bgGrad.addColorStop(0, '#FFFDF8');
      bgGrad.addColorStop(0.88, '#FAF7EF');
      bgGrad.addColorStop(1, '#EAE5D8');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, 1024, 1440);

      ctx.strokeStyle = 'rgba(0,0,0,0.06)';
      ctx.lineWidth = 2;
      ctx.strokeRect(60, 60, 904, 1320);

      ctx.fillStyle = '#059669';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('CHAPTER 01 / 나를 찾는 독서', 100, 140);

      ctx.fillStyle = '#111827';
      ctx.font = '900 58px sans-serif';
      ctx.fillText('데미안 (Demian)', 100, 230);

      ctx.fillStyle = '#4b5563';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('헤르만 헤세 저 · 완역본', 100, 280);

      ctx.fillStyle = '#10b981';
      ctx.fillRect(100, 315, 120, 6);

      // Demian famous quote
      ctx.fillStyle = '#1f2937';
      ctx.font = 'italic bold 34px serif';
      const quote = [
        '“새는 알을 깨고 나오려 힘겹게 싸운다.',
        '알은 세계다. 태어나려는 자는',
        '하나의 세계를 파괴해야 한다.”',
      ];
      quote.forEach((line, idx) => {
        ctx.fillText(line, 100, 410 + idx * 56);
      });

      // Summary text
      ctx.fillStyle = '#374151';
      ctx.font = '500 28px sans-serif';
      const text = [
        '밀리의 서재에서 만나는 『데미안』은',
        '인생의 혼돈 속에서 자신만의 길을 걷고자 하는',
        '독자들에게 가장 깊은 울림을 전합니다.',
        '',
        'AI 밀리 맞춤 큐레이션으로',
        '나에게 꼭 맞는 명문장을 발견해 보세요.',
      ];
      text.forEach((line, idx) => {
        ctx.fillText(line, 100, 640 + idx * 46);
      });

      // Stats badge
      ctx.fillStyle = '#ECFDF5';
      ctx.fillRect(100, 960, 824, 180);
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 2;
      ctx.strokeRect(100, 960, 824, 180);

      ctx.fillStyle = '#065F46';
      ctx.font = '900 28px sans-serif';
      ctx.fillText('밀리 완독 지수 88% (높음)', 140, 1030);

      ctx.fillStyle = '#047857';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('완독 예상 시간 3시간 40분 · 누적 서재 42만+', 140, 1080);

      ctx.fillStyle = '#9ca3af';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('P. 017', 860, 1320);

      const texture = new THREE.CanvasTexture(c);
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    };

    const frontCoverTexture = createSection4HardcoverTexture();
    const spineTexture = createSpineTexture();
    const pageEdgeTexture = createPageEdgeTexture();
    const leftPageTexture = createLeftPageTexture();
    const rightPageTexture = createRightPageTexture();

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    [frontCoverTexture, spineTexture, pageEdgeTexture, leftPageTexture, rightPageTexture].forEach((tex) => {
      tex.anisotropy = maxAnisotropy;
    });

    /* =========================================
       3. 3D Unfolding Book Assembly (THREE.Group)
       ========================================= */
    const bookWidth = 4.2;
    const bookHeight = 6.0;
    const bookThickness = 0.65;

    // Shared Geometries & Materials (reused across all 6 falling book instances)
    const rightBlockGeometry = new THREE.BoxGeometry(bookWidth, bookHeight, bookThickness);
    const pageEdgeMat = new THREE.MeshStandardMaterial({ map: pageEdgeTexture, roughness: 0.9 });
    const spineMat = new THREE.MeshStandardMaterial({ map: spineTexture, roughness: 0.4, metalness: 0.2 });
    const rightPageMat = new THREE.MeshStandardMaterial({ map: rightPageTexture, roughness: 0.45 });
    const backCoverMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5, metalness: 0.1 });

    const rightBlockMaterials = [
      pageEdgeMat,   // +X right edge
      spineMat,      // -X left spine
      pageEdgeMat,   // +Y top
      pageEdgeMat,   // -Y bottom
      rightPageMat,  // +Z Right Page surface
      backCoverMat,  // -Z Back Cover
    ];

    const spineGeom = new THREE.CylinderGeometry(0.35, 0.35, bookHeight, 16);

    const coverThickness = 0.05;
    const coverGeometry = new THREE.BoxGeometry(bookWidth, bookHeight, coverThickness);

    const coverEdgeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.5 });
    const frontCoverMat = new THREE.MeshStandardMaterial({ map: frontCoverTexture, roughness: 0.25, metalness: 0.15 });
    const leftPageMat = new THREE.MeshStandardMaterial({ map: leftPageTexture, roughness: 0.45 });

    const coverMaterials = [
      coverEdgeMat,      // +X
      coverEdgeMat,      // -X
      coverEdgeMat,      // +Y
      coverEdgeMat,      // -Y
      frontCoverMat,     // +Z Section 4 Luxury Hardcover
      leftPageMat,       // -Z Inside Left Page
    ];

    // Factory creating a centered 3D book instance sharing the same textures/geometries
    const createBookInstance = () => {
      const group = new THREE.Group();

      const rightBlock = new THREE.Mesh(rightBlockGeometry, rightBlockMaterials);
      rightBlock.position.set(0, 0, 0);
      group.add(rightBlock);

      const spineMesh = new THREE.Mesh(spineGeom, spineMat);
      spineMesh.position.set(-bookWidth / 2, 0, 0);
      group.add(spineMesh);

      const coverPivot = new THREE.Group();
      coverPivot.position.set(-bookWidth / 2, 0, bookThickness / 2);

      const coverMesh = new THREE.Mesh(coverGeometry, coverMaterials);
      coverMesh.position.set(bookWidth / 2, 0, coverThickness / 2);
      coverPivot.add(coverMesh);

      group.add(coverPivot);
      return group;
    };

    /* =========================================
       6 COMPACT 3D BOOKS WITH COLLISION AVOIDANCE & SPIN PHYSICS
       - 4 previous + 2 newly added identical book models (total 6)
       - 3D OBB SAT collision keeps books non-overlapping & induces spin on impact
       - Zero scroll-linked interaction
       - Strictly clipped to Sections 1-3 (never crosses Section 3/4 boundary)
       ========================================= */
    type FallPattern = 'graceful' | 'corkscrew' | 'leaf' | 'somersault' | 'pendulum' | 'spiral';

    interface FallingBookConfig {
      mesh: THREE.Group;
      pattern: FallPattern;
      scale: number;
      fallSpeed: number;
      startY: number;
      desktopX: number;
      tabletX: number;
      mobileX: number;
      desktopZ: number;
      mobileZ: number;
      phaseOffset: number;
      swayAmp: number;
      swayFreq: number;
      baseAngVel: THREE.Vector3;
      // Rigid-body simulation state
      vel: THREE.Vector3;
      angVel: THREE.Vector3;
      hx: number;
      hy: number;
      hz: number;
      boundingRadius: number;
      invMass: number;
      invInertia: number;
      lastBookHitTime: number;
      lastPointerHitTime: number;
      isFreeFlying: boolean;
      freeFlyAge: number;
    }

    const getXForWidth = (cfg: FallingBookConfig, width: number) => {
      if (width < 768) return cfg.mobileX;
      if (width < 1024) return cfg.tabletX;
      return cfg.desktopX;
    };

    const getLaneBounds = (width: number) => {
      if (width < 768) return { minX: -1.7, maxX: 1.7, minZ: -2.9, maxZ: -0.9 };
      if (width < 1024) return { minX: 0.5, maxX: 4.4, minZ: -1.6, maxZ: 0.8 };
      return { minX: 0.9, maxX: 6.2, minZ: -1.2, maxZ: 0.8 };
    };

    const topBoundary = 7.2;
    const bottomBoundary = -7.2;

    const createBookBody = (
      pattern: FallPattern,
      scale: number,
      fallSpeed: number,
      startY: number,
      desktopX: number,
      tabletX: number,
      mobileX: number,
      desktopZ: number,
      mobileZ: number,
      phaseOffset: number,
      swayAmp: number,
      swayFreq: number,
      baseAngVel: [number, number, number]
    ): FallingBookConfig => {
      // Conservative OBB half-extents (covers spine & hardcover edges cleanly without visual clipping)
      const hx = (bookWidth * 0.5 + 0.16) * scale;
      const hy = (bookHeight * 0.5 + 0.10) * scale;
      const hz = (bookThickness * 0.5 + 0.14) * scale;
      const boundingRadius = Math.hypot(hx, hy, hz);
      const mass = Math.pow(scale / 0.45, 3);
      const invMass = 1 / mass;
      // Tuned rotational inertia so collisions produce crisp, realistic spin bursts
      const inertia = mass * (hx * hx + hy * hy) * 0.28;
      const invInertia = 1 / inertia;

      return {
        mesh: createBookInstance(),
        pattern,
        scale,
        fallSpeed,
        startY,
        desktopX,
        tabletX,
        mobileX,
        desktopZ,
        mobileZ,
        phaseOffset,
        swayAmp,
        swayFreq,
        baseAngVel: new THREE.Vector3(baseAngVel[0], baseAngVel[1], baseAngVel[2]),
        vel: new THREE.Vector3(0, -fallSpeed, 0),
        angVel: new THREE.Vector3(baseAngVel[0], baseAngVel[1], baseAngVel[2]),
        hx,
        hy,
        hz,
        boundingRadius,
        invMass,
        invInertia,
        lastBookHitTime: -1,
        lastPointerHitTime: -1,
        isFreeFlying: false,
        freeFlyAge: 0,
      };
    };

    const fallingBooks: FallingBookConfig[] = [
      // Book 0: Graceful Y-spin & gentle sway
      createBookBody('graceful', 0.46, 2.5, 4.2, 3.2, 2.4, 1.1, 0.15, -1.5, 0.0, 0.55, 1.1, [0.05, 0.75, 0.05]),
      // Book 1: Fast corkscrew diver (catches up & collides with slower books)
      createBookBody('corkscrew', 0.40, 3.4, 6.6, 4.8, 3.6, -1.2, -0.15, -2.1, 1.7, 0.95, 1.7, [0.18, 1.35, 0.52]),
      // Book 2: Slow buoyant leaf drift
      createBookBody('leaf', 0.43, 1.65, 0.6, 2.1, 1.5, 0.1, 0.05, -1.8, 3.1, 0.85, 0.9, [0.15, 0.35, 0.45]),
      // Book 3: End-over-end forward somersault
      createBookBody('somersault', 0.45, 2.25, -2.9, 4.1, 3.1, -0.5, -0.1, -2.3, 4.5, 0.7, 1.0, [1.15, 0.22, -0.1]),
      // Book 4 (Added #1): Wide swinging pendulum drop
      createBookBody('pendulum', 0.42, 2.95, 2.2, 2.9, 2.1, 0.7, -0.22, -1.6, 2.4, 1.15, 1.35, [-0.35, -0.85, 0.65]),
      // Book 5 (Added #2): Diagonal spiral glider
      createBookBody('spiral', 0.41, 1.95, -5.1, 5.3, 3.8, -0.9, 0.2, -2.0, 5.2, 0.9, 1.25, [0.48, -0.65, -0.75]),
    ];

    const initWidth = window.innerWidth;
    const isMobileInit = initWidth < 768;

    fallingBooks.forEach((b) => {
      b.mesh.scale.setScalar(b.scale);
      b.mesh.position.set(
        getXForWidth(b, initWidth),
        b.startY,
        isMobileInit ? b.mobileZ : b.desktopZ
      );
      b.mesh.rotation.set(0.32, -0.45 + b.phaseOffset * 0.5, 0.14);
      scene.add(b.mesh);
    });

    /* =========================================
       Pre-allocated Scratch Math for Zero-GC 3D OBB SAT Physics
       ========================================= */
    const _axesA = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    const _axesB = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    const _matA = new THREE.Matrix4();
    const _matB = new THREE.Matrix4();
    const _deltaT = new THREE.Vector3();
    const _testAxis = new THREE.Vector3();
    const _bestNormal = new THREE.Vector3();
    const _suppA = new THREE.Vector3();
    const _suppB = new THREE.Vector3();
    const _contactPt = new THREE.Vector3();
    const _rA = new THREE.Vector3();
    const _rB = new THREE.Vector3();
    const _vA = new THREE.Vector3();
    const _vB = new THREE.Vector3();
    const _vRel = new THREE.Vector3();
    const _vRelT = new THREE.Vector3();
    const _tangentDir = new THREE.Vector3();
    const _impulse = new THREE.Vector3();
    const _rCrossN = new THREE.Vector3();
    const _angImpulse = new THREE.Vector3();
    const _rotAxis = new THREE.Vector3();
    const _deltaQuat = new THREE.Quaternion();
    const _targetAng = new THREE.Vector3();

    // Pointer collision scratch vectors (zero-GC)
    const _pointerNDC = new THREE.Vector2(99, 99);
    const _unproj = new THREE.Vector3();
    const _rayDir = new THREE.Vector3();
    const _pointerPlanePt = new THREE.Vector3();
    const _prevPointerPlanePt = new THREE.Vector3();
    const _pointerVel = new THREE.Vector3();
    const _pointerAtBookZ = new THREE.Vector3();
    const _closestWorld = new THREE.Vector3();
    const _pushVec = new THREE.Vector3();
    const _pushNormal = new THREE.Vector3();
    const _bookPtVel = new THREE.Vector3();

    /* =========================================
       Small White Collision Impact Effect Pool (Zero-GC)
       - Tiny crisp white sparks (InstancedMesh) + expanding white pulse rings
       ========================================= */
    const SPARK_COUNT = 96;
    const sparkGeom = new THREE.OctahedronGeometry(0.078, 0);
    const sparkMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      toneMapped: false,
      transparent: false,
      depthWrite: false,
    });
    const sparkInstanced = new THREE.InstancedMesh(sparkGeom, sparkMat, SPARK_COUNT);
    sparkInstanced.frustumCulled = false;
    sparkInstanced.renderOrder = 15;
    sparkInstanced.visible = false;
    scene.add(sparkInstanced);

    interface SparkParticle {
      active: boolean;
      age: number;
      life: number;
      pos: THREE.Vector3;
      vel: THREE.Vector3;
      baseScale: number;
      rot: THREE.Vector3;
      rotVel: THREE.Vector3;
    }

    const sparks: SparkParticle[] = Array.from({ length: SPARK_COUNT }, () => ({
      active: false,
      age: 0,
      life: 0.3,
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
      baseScale: 1,
      rot: new THREE.Vector3(),
      rotVel: new THREE.Vector3(),
    }));
    let sparkCursor = 0;

    const RING_COUNT = 16;
    const ringGeom = new THREE.RingGeometry(0.165, 0.255, 24);
    interface ImpactRing {
      mesh: THREE.Mesh;
      mat: THREE.MeshBasicMaterial;
      active: boolean;
      age: number;
      life: number;
      startScale: number;
      endScale: number;
    }
    const ringPool: ImpactRing[] = Array.from({ length: RING_COUNT }, () => {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        toneMapped: false,
        transparent: true,
        opacity: 1.0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(ringGeom, mat);
      mesh.visible = false;
      mesh.renderOrder = 16;
      scene.add(mesh);
      return {
        mesh,
        mat,
        active: false,
        age: 0,
        life: 0.24,
        startScale: 0.3,
        endScale: 1.05,
      };
    });
    let ringCursor = 0;

    const _efMat = new THREE.Matrix4();
    const _efQuat = new THREE.Quaternion();
    const _efEuler = new THREE.Euler();
    const _efScale = new THREE.Vector3();
    const _efTangent1 = new THREE.Vector3();
    const _efTangent2 = new THREE.Vector3();
    const _efDir = new THREE.Vector3();
    const _efRefUp = new THREE.Vector3(0, 1, 0);
    const _efRefAlt = new THREE.Vector3(1, 0, 0);

    const spawnWhiteImpact = (point: THREE.Vector3, normal: THREE.Vector3, intensity = 1) => {
      const clampedInt = THREE.MathUtils.clamp(intensity, 0.65, 1.35);

      const ref = Math.abs(normal.y) < 0.8 ? _efRefUp : _efRefAlt;
      _efTangent1.crossVectors(normal, ref);
      if (_efTangent1.lengthSq() < 1e-5) _efTangent1.set(1, 0, 0);
      else _efTangent1.normalize();
      _efTangent2.crossVectors(normal, _efTangent1).normalize();

      const burstCount = 7;
      for (let k = 0; k < burstCount; k++) {
        const p = sparks[sparkCursor];
        sparkCursor = (sparkCursor + 1) % SPARK_COUNT;

        p.active = true;
        p.age = 0;
        p.life = 0.26 + Math.random() * 0.14;
        p.pos.copy(point).addScaledVector(normal, 0.04);
        p.pos.z += 0.22;

        const ang = (k / burstCount) * Math.PI * 2 + Math.random() * 0.6;
        const spd = (1.8 + Math.random() * 2.4) * clampedInt;
        _efDir
          .copy(_efTangent1)
          .multiplyScalar(Math.cos(ang))
          .addScaledVector(_efTangent2, Math.sin(ang))
          .addScaledVector(normal, (Math.random() - 0.35) * 0.7)
          .normalize();

        p.vel.copy(_efDir).multiplyScalar(spd);
        p.baseScale = (0.75 + Math.random() * 0.55) * clampedInt;
        p.rot.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
        p.rotVel.set(
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 14
        );
      }
      sparkInstanced.visible = true;

      const ring = ringPool[ringCursor];
      ringCursor = (ringCursor + 1) % RING_COUNT;
      ring.active = true;
      ring.age = 0;
      ring.life = 0.24;
      ring.startScale = 0.28 * clampedInt;
      ring.endScale = 1.05 * clampedInt;
      ring.mesh.position.copy(point);
      ring.mesh.position.z += 0.25;
      ring.mesh.quaternion.copy(camera.quaternion);
      ring.mesh.scale.setScalar(ring.startScale);
      ring.mat.opacity = 1.0;
      ring.mesh.visible = true;
    };

    const updateWhiteImpacts = (dt: number) => {
      let anySparkActive = false;
      for (let i = 0; i < SPARK_COUNT; i++) {
        const p = sparks[i];
        if (!p.active) {
          _efScale.setScalar(0);
          _efMat.compose(p.pos, _efQuat, _efScale);
          sparkInstanced.setMatrixAt(i, _efMat);
          continue;
        }
        p.age += dt;
        if (p.age >= p.life) {
          p.active = false;
          _efScale.setScalar(0);
          _efMat.compose(p.pos, _efQuat, _efScale);
          sparkInstanced.setMatrixAt(i, _efMat);
          continue;
        }
        anySparkActive = true;
        const progress = p.age / p.life;
        const drag = Math.exp(-4.5 * dt);
        p.vel.multiplyScalar(drag);
        p.vel.y -= 2.2 * dt;
        p.pos.addScaledVector(p.vel, dt);

        p.rot.addScaledVector(p.rotVel, dt);
        _efEuler.set(p.rot.x, p.rot.y, p.rot.z);
        _efQuat.setFromEuler(_efEuler);

        const s = p.baseScale * Math.pow(1 - progress, 0.75);
        _efScale.setScalar(s);
        _efMat.compose(p.pos, _efQuat, _efScale);
        sparkInstanced.setMatrixAt(i, _efMat);
      }
      if (anySparkActive || sparkInstanced.visible) {
        sparkInstanced.instanceMatrix.needsUpdate = true;
      }
      sparkInstanced.visible = anySparkActive;

      for (let i = 0; i < RING_COUNT; i++) {
        const r = ringPool[i];
        if (!r.active) continue;
        r.age += dt;
        if (r.age >= r.life) {
          r.active = false;
          r.mesh.visible = false;
          continue;
        }
        const progress = r.age / r.life;
        const easeOut = 1 - (1 - progress) * (1 - progress);
        const s = THREE.MathUtils.lerp(r.startScale, r.endScale, easeOut);
        r.mesh.scale.setScalar(s);
        r.mesh.quaternion.copy(camera.quaternion);
        r.mat.opacity = Math.pow(1 - progress, 0.55);
      }
    };

    const resolvePairOBB = (a: FallingBookConfig, b: FallingBookConfig, applyImpulse: boolean): boolean => {
      _deltaT.subVectors(b.mesh.position, a.mesh.position);
      const maxR = a.boundingRadius + b.boundingRadius;
      if (_deltaT.lengthSq() >= maxR * maxR) return false;

      _matA.makeRotationFromQuaternion(a.mesh.quaternion);
      _matA.extractBasis(_axesA[0], _axesA[1], _axesA[2]);

      _matB.makeRotationFromQuaternion(b.mesh.quaternion);
      _matB.extractBasis(_axesB[0], _axesB[1], _axesB[2]);

      let minPen = Infinity;
      let minScore = Infinity;

      const testAxis = (axis: THREE.Vector3, isEdge: boolean): boolean => {
        const lenSq = axis.lengthSq();
        if (lenSq < 1e-6) return true;
        axis.multiplyScalar(1 / Math.sqrt(lenSq));

        const rA =
          a.hx * Math.abs(_axesA[0].dot(axis)) +
          a.hy * Math.abs(_axesA[1].dot(axis)) +
          a.hz * Math.abs(_axesA[2].dot(axis));
        const rB =
          b.hx * Math.abs(_axesB[0].dot(axis)) +
          b.hy * Math.abs(_axesB[1].dot(axis)) +
          b.hz * Math.abs(_axesB[2].dot(axis));
        const dist = Math.abs(_deltaT.dot(axis));
        const pen = rA + rB - dist;

        if (pen <= 0) return false;

        const score = isEdge ? pen * 1.03 : pen;
        if (score < minScore) {
          minScore = score;
          minPen = pen;
          _bestNormal.copy(axis);
        }
        return true;
      };

      // 3 Face axes of A
      for (let i = 0; i < 3; i++) {
        _testAxis.copy(_axesA[i]);
        if (!testAxis(_testAxis, false)) return false;
      }
      // 3 Face axes of B
      for (let j = 0; j < 3; j++) {
        _testAxis.copy(_axesB[j]);
        if (!testAxis(_testAxis, false)) return false;
      }
      // 9 Edge-edge cross axes
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) {
          _testAxis.crossVectors(_axesA[i], _axesB[j]);
          if (!testAxis(_testAxis, true)) return false;
        }
      }

      if (!Number.isFinite(minPen)) return false;

      // Ensure normal points from A toward B
      if (_deltaT.dot(_bestNormal) < 0) {
        _bestNormal.negate();
      }

      // Positional separation so models never overlap
      const totalInvMass = a.invMass + b.invMass;
      const corr = (minPen + 0.004) / totalInvMass;
      a.mesh.position.addScaledVector(_bestNormal, -corr * a.invMass);
      b.mesh.position.addScaledVector(_bestNormal, corr * b.invMass);

      if (!applyImpulse) return true;

      // Compute support-midpoint contact point for realistic off-center spin torque
      _suppA.copy(a.mesh.position);
      _suppB.copy(b.mesh.position);
      const aExt = [a.hx, a.hy, a.hz];
      const bExt = [b.hx, b.hy, b.hz];

      for (let k = 0; k < 3; k++) {
        const dA = _axesA[k].dot(_bestNormal);
        if (Math.abs(dA) > 0.12) {
          _suppA.addScaledVector(_axesA[k], (dA >= 0 ? 1 : -1) * aExt[k]);
        }
        const dB = _axesB[k].dot(_bestNormal);
        if (Math.abs(dB) > 0.12) {
          _suppB.addScaledVector(_axesB[k], (dB >= 0 ? -1 : 1) * bExt[k]);
        }
      }

      _contactPt.addVectors(_suppA, _suppB).multiplyScalar(0.5);
      _rA.subVectors(_contactPt, a.mesh.position);
      _rB.subVectors(_contactPt, b.mesh.position);

      _vA.crossVectors(a.angVel, _rA).add(a.vel);
      _vB.crossVectors(b.angVel, _rB).add(b.vel);
      _vRel.subVectors(_vB, _vA);

      const vRelN = _vRel.dot(_bestNormal);
      if (vRelN < 0) {
        const restitution = 0.78;
        _rCrossN.crossVectors(_rA, _bestNormal);
        const termA = _rCrossN.lengthSq() * a.invInertia;
        _rCrossN.crossVectors(_rB, _bestNormal);
        const termB = _rCrossN.lengthSq() * b.invInertia;

        const j = (-(1 + restitution) * vRelN) / (totalInvMass + termA + termB);
        _impulse.copy(_bestNormal).multiplyScalar(j);

        a.vel.addScaledVector(_impulse, -a.invMass);
        b.vel.addScaledVector(_impulse, b.invMass);

        // Apply rotational spin torque from off-center collision (r x J)
        _angImpulse.crossVectors(_rA, _impulse);
        a.angVel.addScaledVector(_angImpulse, -a.invInertia * 1.35);

        _angImpulse.crossVectors(_rB, _impulse);
        b.angVel.addScaledVector(_angImpulse, b.invInertia * 1.35);

        // Tangential friction impulse induces natural spin even on glancing face hits
        _vA.crossVectors(a.angVel, _rA).add(a.vel);
        _vB.crossVectors(b.angVel, _rB).add(b.vel);
        _vRel.subVectors(_vB, _vA);
        _vRelT.copy(_vRel).addScaledVector(_bestNormal, -_vRel.dot(_bestNormal));
        const tLen = _vRelT.length();

        if (tLen > 1e-4) {
          _tangentDir.copy(_vRelT).divideScalar(tLen);
          _rCrossN.crossVectors(_rA, _tangentDir);
          const tTermA = _rCrossN.lengthSq() * a.invInertia;
          _rCrossN.crossVectors(_rB, _tangentDir);
          const tTermB = _rCrossN.lengthSq() * b.invInertia;

          const maxFric = j * 0.55;
          const jt = THREE.MathUtils.clamp(-tLen / (totalInvMass + tTermA + tTermB), -maxFric, maxFric);
          _impulse.copy(_tangentDir).multiplyScalar(jt);

          a.vel.addScaledVector(_impulse, -a.invMass);
          b.vel.addScaledVector(_impulse, b.invMass);

          _angImpulse.crossVectors(_rA, _impulse);
          a.angVel.addScaledVector(_angImpulse, -a.invInertia * 1.35);

          _angImpulse.crossVectors(_rB, _impulse);
          b.angVel.addScaledVector(_angImpulse, b.invInertia * 1.35);
        }

        // Clamp spin speed to keep collisions crisp and readable
        const maxSpin = 6.8;
        if (a.angVel.lengthSq() > maxSpin * maxSpin) a.angVel.setLength(maxSpin);
        if (b.angVel.lengthSq() > maxSpin * maxSpin) b.angVel.setLength(maxSpin);

        // Trigger small white impact spark + pulse ring on real collision
        if (
          vRelN < -0.35 &&
          (elapsedTotal - a.lastBookHitTime > 0.14 || elapsedTotal - b.lastBookHitTime > 0.14)
        ) {
          const intensity = THREE.MathUtils.clamp(-vRelN / 3.2, 0.7, 1.3);
          spawnWhiteImpact(_contactPt, _bestNormal, intensity);
          a.lastBookHitTime = elapsedTotal;
          b.lastBookHitTime = elapsedTotal;
        }
      }

      return true;
    };

    const resolvePointerHit = (b: FallingBookConfig, rayOrigin: THREE.Vector3, rayDir: THREE.Vector3) => {
      if (Math.abs(rayDir.z) < 1e-4) return;
      const tZ = (b.mesh.position.z - rayOrigin.z) / rayDir.z;
      if (tZ <= 0) return;

      _pointerAtBookZ.copy(rayOrigin).addScaledVector(rayDir, tZ);

      _matA.makeRotationFromQuaternion(b.mesh.quaternion);
      _matA.extractBasis(_axesA[0], _axesA[1], _axesA[2]);

      _deltaT.subVectors(_pointerAtBookZ, b.mesh.position);
      const lx = THREE.MathUtils.clamp(_deltaT.dot(_axesA[0]), -b.hx, b.hx);
      const ly = THREE.MathUtils.clamp(_deltaT.dot(_axesA[1]), -b.hy, b.hy);
      const lz = THREE.MathUtils.clamp(_deltaT.dot(_axesA[2]), -b.hz, b.hz);

      _closestWorld
        .copy(b.mesh.position)
        .addScaledVector(_axesA[0], lx)
        .addScaledVector(_axesA[1], ly)
        .addScaledVector(_axesA[2], lz);

      _pushVec.subVectors(_closestWorld, _pointerAtBookZ);
      const pointerRadius = 0.68;
      const distSq = _pushVec.lengthSq();
      if (distSq >= pointerRadius * pointerRadius) return;

      const dist = Math.sqrt(distSq);
      if (dist > 1e-4) {
        _pushNormal.copy(_pushVec).divideScalar(dist);
      } else {
        const pSpeedSq = _pointerVel.lengthSq();
        if (pSpeedSq > 0.05) {
          _pushNormal.copy(_pointerVel).normalize();
        } else {
          _pushNormal.set(-0.6, 0.7, 0.2).normalize();
        }
      }

      // Separate book from cursor sphere
      const pen = pointerRadius - dist;
      b.mesh.position.addScaledVector(_pushNormal, pen * 0.65);

      // Release ONLY this pointer-hit book from fixed lane bounds so it can fly away
      b.isFreeFlying = true;
      b.freeFlyAge = 0;

      // Compute bounce + rotational torque around contact point
      _rA.subVectors(_closestWorld, b.mesh.position);
      _bookPtVel.crossVectors(b.angVel, _rA).add(b.vel);
      _vRel.subVectors(_bookPtVel, _pointerVel);

      const vRelN = _vRel.dot(_pushNormal);
      if (vRelN < 0) {
        const restitution = 0.95;
        _rCrossN.crossVectors(_rA, _pushNormal);
        const term = _rCrossN.lengthSq() * b.invInertia;
        const j = (-(1 + restitution) * vRelN) / (b.invMass + term);

        _impulse.copy(_pushNormal).multiplyScalar(j * 1.35);
        b.vel.addScaledVector(_impulse, b.invMass);

        _angImpulse.crossVectors(_rA, _impulse);
        b.angVel.addScaledVector(_angImpulse, b.invInertia * 1.9);
      } else {
        // Ensure even a gentle touch launches it outward from the pointer
        b.vel.addScaledVector(_pushNormal, 2.2 * subStepLaunchScale(b));
      }

      // Add strong directional swat from cursor sweeps so hit books fly freely across screen
      const pSpeed = _pointerVel.length();
      if (pSpeed > 0.8) {
        _impulse.copy(_pointerVel).multiplyScalar(0.11);
        b.vel.addScaledVector(_impulse, b.invMass);
        _angImpulse.crossVectors(_rA, _impulse);
        b.angVel.addScaledVector(_angImpulse, b.invInertia * 2.2);
      }

      // Clamp max flight speed & spin so motion stays smooth and readable
      const maxFlySpeed = 16;
      if (b.vel.lengthSq() > maxFlySpeed * maxFlySpeed) b.vel.setLength(maxFlySpeed);

      const maxSpin = 8.2;
      if (b.angVel.lengthSq() > maxSpin * maxSpin) b.angVel.setLength(maxSpin);

      // Trigger small white impact spark + pulse ring on mouse pointer collision
      if ((vRelN < -0.25 || pSpeed > 1.8) && elapsedTotal - b.lastPointerHitTime > 0.14) {
        const intensity = THREE.MathUtils.clamp(Math.max(-vRelN, pSpeed * 0.35) / 3.0, 0.7, 1.25);
        spawnWhiteImpact(_closestWorld, _pushNormal, intensity);
        b.lastPointerHitTime = elapsedTotal;
      }
    };

    const subStepLaunchScale = (b: FallingBookConfig) => Math.min(1.2, b.invMass * 0.45);

    // Ensure initial frame starts completely overlap-free
    for (let iter = 0; iter < 4; iter++) {
      for (let i = 0; i < fallingBooks.length; i++) {
        for (let j = i + 1; j < fallingBooks.length; j++) {
          resolvePairOBB(fallingBooks[i], fallingBooks[j], false);
        }
      }
    }

    /* =========================================
       4. ScrollTrigger (Section 1-3 Background color transitions only)
       ========================================= */
    const ctx = gsap.context(() => {
      const sections = containerRef.current?.querySelectorAll<HTMLElement>('.hero-scroll-section');
      if (sections) {
        sections.forEach((section) => {
          ScrollTrigger.create({
            trigger: section,
            start: 'top 50%',
            end: 'bottom 50%',
            onEnter: () => {
              const color = section.dataset.color;
              if (color) gsap.to(containerRef.current, { backgroundColor: color, duration: 0.7 });
            },
            onEnterBack: () => {
              const color = section.dataset.color;
              if (color) gsap.to(containerRef.current, { backgroundColor: color, duration: 0.7 });
            },
          });
        });
      }
    }, containerRef);

    /* =========================================
       5. Scroll-Reactive Top-Down Loop, Pointer Collision & Boundary Clip
       ========================================= */
    let lastScrollY = window.scrollY;
    let scrollBoost = 0; // + = accelerate downward fall; - = lift upward on scroll up
    let pointerActive = false;
    let pointerHasPrev = false;
    let pointerClientY = -9999;

    const syncCanvasBoundary = () => {
      if (!containerRef.current || !canvasRef.current) return false;
      const rect = containerRef.current.getBoundingClientRect();
      const vh = window.innerHeight;

      if (rect.bottom <= 0 || rect.top >= vh) {
        canvas.style.visibility = 'hidden';
        return false;
      }

      const clipTop = Math.max(0, rect.top);
      const clipBottom = Math.max(0, vh - rect.bottom);
      canvas.style.visibility = 'visible';
      canvas.style.clipPath = `inset(${clipTop}px 0px ${clipBottom}px 0px)`;
      return true;
    };

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - lastScrollY;
      lastScrollY = currentScrollY;

      if (Math.abs(scrollDelta) > 0.1) {
        // Scroll down (+delta) accelerates fall; scroll up (-delta) lifts books upward
        scrollBoost = THREE.MathUtils.clamp(scrollBoost + scrollDelta * 0.085, -18, 18);

        // Give an immediate physical momentum nudge & slight tumble on rapid scroll
        const vKick = THREE.MathUtils.clamp(scrollDelta * 0.035, -4.5, 4.5);
        for (let i = 0; i < fallingBooks.length; i++) {
          const b = fallingBooks[i];
          const weightFactor = 0.85 + (i % 3) * 0.15;
          b.vel.y = THREE.MathUtils.clamp(b.vel.y - vKick * weightFactor, -22, 16);
          b.angVel.x = THREE.MathUtils.clamp(b.angVel.x + vKick * 0.08, -7.5, 7.5);
        }
      }
      syncCanvasBoundary();
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointerClientY = e.clientY;
      _pointerNDC.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
      pointerActive = true;
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerClientY = e.clientY;
      _pointerNDC.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -(e.clientY / window.innerHeight) * 2 + 1
      );
      pointerActive = true;
    };

    const handlePointerLeave = () => {
      pointerActive = false;
      pointerHasPrev = false;
      _pointerVel.set(0, 0, 0);
    };

    const clock = new THREE.Clock();
    let frameId = 0;
    let elapsedTotal = 0;
    let currentWidth = window.innerWidth;

    function animate() {
      frameId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      elapsedTotal += delta;

      const heroRect = containerRef.current?.getBoundingClientRect();
      const pointerInsideHero =
        pointerActive &&
        !!heroRect &&
        pointerClientY >= heroRect.top &&
        pointerClientY <= heroRect.bottom &&
        heroRect.bottom > 0 &&
        heroRect.top < window.innerHeight;

      if (pointerInsideHero) {
        _unproj.set(_pointerNDC.x, _pointerNDC.y, 0.5).unproject(camera);
        _rayDir.copy(_unproj).sub(camera.position).normalize();

        if (Math.abs(_rayDir.z) > 1e-4) {
          const tPlane = -camera.position.z / _rayDir.z;
          _pointerPlanePt.copy(camera.position).addScaledVector(_rayDir, tPlane);
          if (!pointerHasPrev) {
            _prevPointerPlanePt.copy(_pointerPlanePt);
            _pointerVel.set(0, 0, 0);
            pointerHasPrev = true;
          } else {
            _pointerVel
              .subVectors(_pointerPlanePt, _prevPointerPlanePt)
              .divideScalar(Math.max(delta, 0.008));
            if (_pointerVel.lengthSq() > 24 * 24) _pointerVel.setLength(24);
            _prevPointerPlanePt.copy(_pointerPlanePt);
          }
        }
      } else {
        pointerHasPrev = false;
        _pointerVel.set(0, 0, 0);
      }

      const bounds = getLaneBounds(currentWidth);
      const subSteps = 2;
      const subDt = delta / subSteps;

      for (let step = 0; step < subSteps; step++) {
        // Decay scroll impulse smoothly so lifted books naturally arc and fall down again
        scrollBoost = THREE.MathUtils.damp(scrollBoost, 0, 3.2, subDt);

        // 1. Advance forces, velocity, orientation & bidirectional boundary wrap
        for (let i = 0; i < fallingBooks.length; i++) {
          const b = fallingBooks[i];
          const t = elapsedTotal + b.phaseOffset;
          const anchorX = THREE.MathUtils.clamp(getXForWidth(b, currentWidth), bounds.minX, bounds.maxX);
          const anchorZ = currentWidth < 768 ? b.mobileZ : b.desktopZ;
          const scrollFactor = 0.85 + (i % 3) * 0.15;

          if (b.isFreeFlying) {
            // Pointer-hit book flies freely across the screen with ballistic arc & light drag
            b.freeFlyAge += subDt;
            const airDrag = Math.exp(-0.35 * subDt);
            b.vel.x *= airDrag;
            b.vel.z *= airDrag;
            b.vel.y -= (3.4 + scrollBoost * 0.35) * subDt;

            const spinDrag = Math.exp(-0.22 * subDt);
            b.angVel.multiplyScalar(spinDrag);

            b.mesh.position.addScaledVector(b.vel, subDt);

            _rotAxis.copy(b.angVel);
            const angSpeed = _rotAxis.length();
            if (angSpeed > 1e-5) {
              _rotAxis.divideScalar(angSpeed);
              _deltaQuat.setFromAxisAngle(_rotAxis, angSpeed * subDt);
              b.mesh.quaternion.premultiply(_deltaQuat).normalize();
            }

            // Respawn cleanly into fixed cascade once the launched book exits the viewport
            const camDist = Math.max(2, camera.position.z - b.mesh.position.z);
            const halfH = camDist * Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
            const halfW = halfH * camera.aspect;
            const outOfView =
              Math.abs(b.mesh.position.x) > halfW + b.boundingRadius + 1.0 ||
              b.mesh.position.y < -halfH - b.boundingRadius - 1.2 ||
              b.mesh.position.y > halfH + b.boundingRadius + 2.0 ||
              b.mesh.position.z > 7.5 ||
              b.mesh.position.z < -12 ||
              b.freeFlyAge > 4.5;

            if (outOfView) {
              let spawnY = topBoundary;
              for (let k = 0; k < fallingBooks.length; k++) {
                if (k === i) continue;
                const other = fallingBooks[k];
                const dx = Math.abs(other.mesh.position.x - anchorX);
                const dy = Math.abs(other.mesh.position.y - spawnY);
                if (dx < b.boundingRadius + other.boundingRadius && dy < b.boundingRadius + other.boundingRadius) {
                  spawnY = Math.max(spawnY, other.mesh.position.y + other.hy + b.hy + 0.6);
                }
              }
              b.isFreeFlying = false;
              b.freeFlyAge = 0;
              b.mesh.position.set(anchorX, spawnY, anchorZ);
              b.vel.set(0, -b.fallSpeed, 0);
              b.angVel.copy(b.baseAngVel);
            }
            continue;
          }

          const targetVx =
            Math.cos(t * b.swayFreq) * b.swayAmp +
            (anchorX - b.mesh.position.x) * 0.9;
          // Scrolling down accelerates fall; scrolling up lifts books upward before gravity pulls them back down
          const targetVy = -b.fallSpeed - scrollBoost * scrollFactor;
          const targetVz =
            (anchorZ + Math.sin(t * 0.85) * 0.25 - b.mesh.position.z) * 2.2;

          b.vel.x = THREE.MathUtils.damp(b.vel.x, targetVx, 2.4, subDt);
          b.vel.y = THREE.MathUtils.damp(b.vel.y, targetVy, 5.2, subDt);
          b.vel.z = THREE.MathUtils.damp(b.vel.z, targetVz, 3.0, subDt);

          _targetAng.copy(b.baseAngVel);
          if (b.pattern === 'leaf') {
            _targetAng.z += Math.cos(t * 1.4) * 0.55;
            _targetAng.x += Math.sin(t * 1.1) * 0.25;
          } else if (b.pattern === 'pendulum') {
            _targetAng.z += Math.sin(t * 1.5) * 0.45;
          } else if (b.pattern === 'spiral') {
            _targetAng.y += Math.sin(t * 1.2) * 0.35;
          }

          b.angVel.x = THREE.MathUtils.damp(b.angVel.x, _targetAng.x, 1.35, subDt);
          b.angVel.y = THREE.MathUtils.damp(b.angVel.y, _targetAng.y, 1.35, subDt);
          b.angVel.z = THREE.MathUtils.damp(b.angVel.z, _targetAng.z, 1.35, subDt);

          b.mesh.position.addScaledVector(b.vel, subDt);

          _rotAxis.copy(b.angVel);
          const angSpeed = _rotAxis.length();
          if (angSpeed > 1e-5) {
            _rotAxis.divideScalar(angSpeed);
            _deltaQuat.setFromAxisAngle(_rotAxis, angSpeed * subDt);
            b.mesh.quaternion.premultiply(_deltaQuat).normalize();
          }

          // Soft X/Z lane walls so non-hit books stay inside fixed area & clear of left text
          if (b.mesh.position.x < bounds.minX) {
            b.mesh.position.x = bounds.minX;
            if (b.vel.x < 0) {
              b.vel.x = -b.vel.x * 0.7;
              b.angVel.z -= 0.8;
            }
          } else if (b.mesh.position.x > bounds.maxX) {
            b.mesh.position.x = bounds.maxX;
            if (b.vel.x > 0) {
              b.vel.x = -b.vel.x * 0.7;
              b.angVel.z += 0.8;
            }
          }

          if (b.mesh.position.z < bounds.minZ) {
            b.mesh.position.z = bounds.minZ;
            if (b.vel.z < 0) b.vel.z = -b.vel.z * 0.6;
          } else if (b.mesh.position.z > bounds.maxZ) {
            b.mesh.position.z = bounds.maxZ;
            if (b.vel.z > 0) b.vel.z = -b.vel.z * 0.6;
          }

          // Bidirectional Y wrapping without overlapping other books
          if (b.mesh.position.y < bottomBoundary) {
            let spawnY = topBoundary;
            const spawnX = THREE.MathUtils.clamp(getXForWidth(b, currentWidth), bounds.minX, bounds.maxX);
            for (let k = 0; k < fallingBooks.length; k++) {
              if (k === i) continue;
              const other = fallingBooks[k];
              const dx = Math.abs(other.mesh.position.x - spawnX);
              const dy = Math.abs(other.mesh.position.y - spawnY);
              if (dx < b.boundingRadius + other.boundingRadius && dy < b.boundingRadius + other.boundingRadius) {
                spawnY = Math.max(spawnY, other.mesh.position.y + other.hy + b.hy + 0.6);
              }
            }
            b.mesh.position.set(spawnX, spawnY, anchorZ);
            b.vel.set(0, Math.min(-b.fallSpeed, -b.fallSpeed - scrollBoost * scrollFactor), 0);
            b.angVel.copy(b.baseAngVel);
          } else if (b.mesh.position.y > topBoundary + 0.8 && b.vel.y > 0) {
            let spawnY = bottomBoundary;
            const spawnX = THREE.MathUtils.clamp(getXForWidth(b, currentWidth), bounds.minX, bounds.maxX);
            for (let k = 0; k < fallingBooks.length; k++) {
              if (k === i) continue;
              const other = fallingBooks[k];
              const dx = Math.abs(other.mesh.position.x - spawnX);
              const dy = Math.abs(other.mesh.position.y - spawnY);
              if (dx < b.boundingRadius + other.boundingRadius && dy < b.boundingRadius + other.boundingRadius) {
                spawnY = Math.min(spawnY, other.mesh.position.y - other.hy - b.hy - 0.6);
              }
            }
            b.mesh.position.set(spawnX, spawnY, anchorZ);
            b.vel.set(0, Math.max(0.5, -b.fallSpeed - scrollBoost * scrollFactor), 0);
            b.angVel.copy(b.baseAngVel);
          }
        }

        // 2. Mouse pointer collision & spin impulse
        if (pointerInsideHero) {
          for (let i = 0; i < fallingBooks.length; i++) {
            resolvePointerHit(fallingBooks[i], camera.position, _rayDir);
          }
        }

        // 3. Pairwise 3D OBB collision detection & impulse response (2 solver passes for zero overlap)
        for (let pass = 0; pass < 2; pass++) {
          const applyImp = pass === 0;
          for (let i = 0; i < fallingBooks.length; i++) {
            for (let j = i + 1; j < fallingBooks.length; j++) {
              resolvePairOBB(fallingBooks[i], fallingBooks[j], applyImp);
            }
          }
        }
      }

      updateWhiteImpacts(delta);

      const isVisible = syncCanvasBoundary();
      if (isVisible) {
        renderer.render(scene, camera);
      }
    }
    animate();

    const handleResize = () => {
      if (!canvasRef.current) return;
      currentWidth = window.innerWidth;
      const height = window.innerHeight;
      camera.aspect = currentWidth / height;
      camera.updateProjectionMatrix();
      renderer.setSize(currentWidth, height);

      const mobileNow = currentWidth < 768;
      fallingBooks.forEach((b) => {
        b.mesh.position.z = mobileNow ? b.mobileZ : b.desktopZ;
      });
      syncCanvasBoundary();
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);
    window.addEventListener('blur', handlePointerLeave);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('blur', handlePointerLeave);
      cancelAnimationFrame(frameId);
      ctx.revert();
      renderer.dispose();
      rightBlockGeometry.dispose();
      coverGeometry.dispose();
      spineGeom.dispose();
      frontCoverTexture.dispose();
      leftPageTexture.dispose();
      rightPageTexture.dispose();
      spineTexture.dispose();
      pageEdgeTexture.dispose();
      rightBlockMaterials.forEach((m) => m.dispose());
      coverMaterials.forEach((m) => m.dispose());
      pageEdgeMat.dispose();
      spineMat.dispose();
      rightPageMat.dispose();
      backCoverMat.dispose();
      coverEdgeMat.dispose();
      frontCoverMat.dispose();
      leftPageMat.dispose();
      sparkGeom.dispose();
      sparkMat.dispose();
      ringGeom.dispose();
      ringPool.forEach((r) => r.mat.dispose());
    };
  }, []);

  return (
    <div
      ref={containerRef}
      id="hero"
      className="relative w-full transition-colors duration-700 ease-out"
      style={{ backgroundColor: '#FFEB00' }}
    >
      {/* Three.js Fixed WebGL Canvas (Clipped strictly at Section 3/4 boundary) */}
      <canvas
        ref={canvasRef}
        id="webgl-canvas"
        className="fixed top-0 left-0 w-full h-full pointer-events-none z-10"
      />

      {/* Kinetic Top Marquee Strip */}
      <div className="relative z-20 pt-20 pb-2 bg-black text-[#FFE000] text-xs sm:text-sm font-black tracking-widest uppercase border-b border-black overflow-hidden">
        <div className="animate-marquee whitespace-nowrap flex items-center gap-8">
          <span>MILLIE'S LIBRARY 2026</span>
          <span>·</span>
          <span>WORLD CLASSICS UNLIMITED</span>
          <span>·</span>
          <span>READING, REDEFINED</span>
          <span>·</span>
          <span>150,000+ UNLIMITED TITLES</span>
          <span>·</span>
          <span>DEMIAN · DON QUIXOTE · OLD MAN AND THE SEA</span>
          <span>·</span>
          <span>FIRST MONTH 100% FREE</span>
          <span>·</span>
          <span>MILLIE'S LIBRARY 2026</span>
          <span>·</span>
          <span>WORLD CLASSICS UNLIMITED</span>
        </div>
      </div>

      {/* Content Scroll Container */}
      <div className="relative z-20">
        
        {/* ====================================================
            Section 1: READING, REDEFINED. (밀리 옐로우 #FFEB00)
            Left-bounded layout: text strictly in left 45%
            Book model is naturally centered at (x: 3.2, y: 0.0) on the right!
            Zero text overlap!
            ==================================================== */}
        <section
          className="hero-scroll-section min-h-screen flex items-center px-6 sm:px-12 md:px-16 lg:px-24 relative"
          data-color="#FFEB00"
        >
          <div className="w-full md:w-6/12 lg:w-5/12 text-left select-none pointer-events-auto">
            {/* Anti-pill clean typographic badge */}
            <div className="flex items-center gap-2 text-xs sm:text-sm font-black uppercase tracking-widest text-slate-900 mb-4">
              <span className="text-[#000000]">MILLIE SUBSCRIPTION</span>
              <span aria-hidden="true">/</span>
              <span>15만 권 무제한 서재</span>
            </div>

            {/* Ultra-bold Display Headline */}
            <h1 className="text-5xl sm:text-7xl md:text-8xl font-black text-slate-950 tracking-tighter leading-[0.92] mb-6">
              READING,<br />
              <span className="relative inline-block text-black underline decoration-black decoration-8 sm:decoration-[12px] underline-offset-8">
                REDEFINED.
              </span>
            </h1>

            <p className="text-lg sm:text-2xl font-extrabold text-slate-900 leading-snug mb-8">
              가장 생생한 15만 권의 서재, 첫 달 무료.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={onOpenTrial}
                className="px-8 py-4 bg-black text-[#FFE000] font-black text-base sm:text-lg rounded-full border-2 border-black shadow-[5px_5px_0px_0px_rgba(255,255,255,1)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[3px_3px_0px_0px_rgba(255,255,255,1)] active:translate-x-[5px] active:translate-y-[5px] active:shadow-none transition-all cursor-pointer flex items-center gap-2"
              >
                <span>지금 무료로 시작하기</span>
                <ChevronRight className="w-5 h-5" />
              </button>

              <button
                onClick={onExploreLibrary}
                className="px-6 py-4 bg-white/95 text-black font-extrabold text-sm sm:text-base rounded-full border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-white transition-all cursor-pointer flex items-center gap-2"
              >
                <BookOpen className="w-4 h-4" />
                <span>3D 책장 펼쳐보기</span>
              </button>
            </div>

            {/* Subtle scroll cue */}
            <div className="mt-12 flex items-center gap-2 text-xs font-black text-slate-800 animate-bounce">
              <ArrowDown className="w-4 h-4 text-black" />
              <span>아래로 스크롤하여 밀리의 서재를 탐험하세요</span>
            </div>
          </div>
        </section>

        {/* ====================================================
            Section 2: REALISTIC EXPERIENCE (파스텔 민트 #B5EAEA)
            Left-bounded layout: text strictly in left 45%
            Book model glides to right (x: 3.2, y: -0.35)
            Zero text overlap!
            ==================================================== */}
        <section
          className="hero-scroll-section min-h-screen flex items-center justify-start px-6 sm:px-12 md:px-16 lg:px-24 relative"
          data-color="#B5EAEA"
        >
          <div className="w-full md:w-6/12 lg:w-5/12 text-left select-none pointer-events-auto">
            {/* Anti-pill clean typographic badge */}
            <div className="flex items-center justify-start gap-2 text-xs sm:text-sm font-black uppercase tracking-widest text-slate-800 mb-4">
              <span className="text-[#ffffff]">FAMOUS NOVELS</span>
              <span aria-hidden="true" className="text-[#ffffff]">/</span>
              <span className="text-[#ffffff]">UNLIMITED SUBSCRIPTION</span>
            </div>

            <h2 className="text-4xl sm:text-6xl md:text-7xl font-black text-[#ffffff] tracking-tighter leading-[0.95] mb-5">
              TIMELESS<br />
              <span className="text-teal-950 bg-white/70 px-4 py-1 rounded-2xl border-2 border-black inline-block mt-2">
                CLASSICS
              </span>
            </h2>

            {/* Feature Highlights Card */}
            <div className="p-6 bg-white/85 backdrop-blur-sm rounded-3xl border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] mb-6 text-left">
              <div className="flex items-center justify-between mb-3 border-b border-black/10 pb-2">
                <span className="text-xs font-black text-teal-800 uppercase">
                  구독으로 만나는 세계 명작 소설
                </span>
                <span className="text-xs font-bold text-slate-500">월 9,900원 무제한</span>
              </div>

              <h3 className="text-2xl font-black text-slate-950 mb-1">
                인생의 시야를 넓히는 불후의 걸작들
              </h3>
              <p className="text-xs font-bold text-slate-600 mb-4">
                『데미안』 · 『돈키호테』 · 『노인과 바다』 외 15만 권 수록
              </p>

              <p className="text-xs sm:text-sm font-medium text-slate-800 leading-relaxed mb-4">
                한 권씩 소장하기엔 부담스러웠던 두꺼운 세계 문학 전집부터 화제의 현대 소설까지.
                밀리의 서재 구독 한 번으로 언제 어디서나 원하는 명작 소설을 즉시 펼쳐볼 수 있습니다.
              </p>

              <div className="space-y-2 pt-2 border-t border-black/10 text-xs font-bold text-slate-700">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>『데미안』·『돈키호테』·『노인과 바다』 완역본 무제한 열람</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>책 한 권 값보다 가벼운 구독료로 15만 권 이상 자유 이용</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>성우 오디오북 &amp; 42만 회원 하이라이트로 손쉬운 완독</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-start gap-3">
              <button
                onClick={onOpenTrial}
                className="px-6 py-3 bg-black text-white hover:bg-slate-800 text-xs sm:text-sm font-extrabold rounded-full border border-black transition-all cursor-pointer"
              >
                첫 달 0원으로 읽기 →
              </button>
            </div>
          </div>
        </section>

        {/* ====================================================
            Section 3: UNLIMITED LIBRARY (파스텔 핑크 #FFD6E8)
            Centered bold typography
            Book moves towards center, then unfolds as user scrolls into Section 4!
            ==================================================== */}
        <section
          className="hero-scroll-section min-h-screen flex flex-col justify-center items-center text-center px-6 relative"
          data-color="#FFD6E8"
        >
          <div className="max-w-3xl select-none pointer-events-auto">
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-black uppercase tracking-widest text-rose-800 mb-4">
              <Sparkles className="w-4 h-4 text-[#ffffff] border-[#ffffff] [&>path]:text-[#ffffff]" />
              <span className="text-[#ffffff]">THE GRAND ARCHIVE</span>
              <span aria-hidden="true" className="text-[#ffffff]">/</span>
              <span className="text-[#ffffff]">150,000 TITLES</span>
            </div>

            <h2 className="text-4xl sm:text-6xl md:text-7xl font-black text-[#ffffff] border-0 border-none rounded-none no-underline tracking-tighter leading-[0.95] mb-6">
              UNLIMITED<br />
              LIBRARY
            </h2>

            <p className="text-base sm:text-xl font-bold text-slate-800 leading-relaxed max-w-xl mx-auto mb-8">
              고전 명작 소설부터 실시간 베스트셀러까지 15만 권의 모든 책. <br />
              <span className="bg-white/80 px-2 py-0.5 rounded font-black text-slate-950">
                아래에서 밀리 구독으로 만나는 대표 명작 소설을 직접 펼쳐보세요.
              </span>
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
              <button
                onClick={onOpenTrial}
                className="px-10 py-4 bg-[#111827] text-white hover:bg-black font-extrabold text-base sm:text-lg rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all cursor-pointer"
              >
                지금 무료로 시작하기
              </button>

              <button
                onClick={onExploreLibrary}
                className="px-8 py-4 bg-white text-black font-black text-base rounded-full border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-[#FFE000] transition-all cursor-pointer flex items-center gap-2"
              >
                <BookOpen className="w-5 h-5" />
                <span>구독 명작 소설 보기</span>
              </button>
            </div>

            {/* Scroll Down to Section 4 indicator */}
            <div className="inline-flex items-center gap-2 text-xs font-black text-[#000000] bg-white/70 px-4 py-2 rounded-full border border-[#000000] animate-bounce">
              <ArrowDown className="w-4 h-4 text-[#000000]" />
              <span className="text-[#000000]">아래 섹션에서 구독으로 읽는 세계 명작 소설을 감상하세요</span>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};
