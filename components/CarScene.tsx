"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const CAR_SCALE = 0.97;
const FOOTER_SCALE = 0.5;
const MOBILE_SCALE_FACTOR = 0.8;
const MOBILE_BREAKPOINT = 1024;
function isMobile(): boolean { return typeof window !== 'undefined' && window.innerWidth <= MOBILE_BREAKPOINT; }

interface SectionConfig {
  x: number;
  y: number;
  z: number;
  scale: number;
}

const DESKTOP_SECTIONS: Record<string, SectionConfig> = {
  hero:   { x: 0.5,   y: -0.45, z: 0,    scale: CAR_SCALE   },
  stats:  { x: 1.8,   y: -0.2,  z: 0.55, scale: CAR_SCALE   },
  how:    { x: -2.2,  y:  0.0,  z: 0,    scale: CAR_SCALE   },
  map:    { x: 1.3,   y: -0.1,  z: 1.5,  scale: CAR_SCALE * 0.6 },
  footer: { x: 2.5,   y: -1.3,  z: -2.0, scale: FOOTER_SCALE },
};

const MOBILE_SECTIONS: Record<string, SectionConfig> = {
  hero:   { x: 0,     y:  0.35, z: 0,    scale: CAR_SCALE   },
  stats:  { x: 0,     y:  0.15, z: 0.3,  scale: CAR_SCALE * 0.85 },
  how:    { x: 0,     y:  0.25, z: 0,    scale: CAR_SCALE * 0.85 },
  map:    { x: 0,     y:  0.2,  z: 0,    scale: CAR_SCALE * 0.85 },
  footer: { x: 0,     y: -0.5,  z: -1.5, scale: FOOTER_SCALE },
};

let SECTIONS: Record<string, SectionConfig> = isMobile() ? { ...MOBILE_SECTIONS } : { ...DESKTOP_SECTIONS };

function getSections(): Record<string, SectionConfig> {
  return isMobile() ? MOBILE_SECTIONS : DESKTOP_SECTIONS;
}

function lerp(a: number, b: number, t: number): number { return a + (b - a) * t; }
function easeInOut(t: number): number { return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; }
function depthOffset(y: number): number { return Math.min(0, y) * 0.3; }

interface Vec2 { x: number; y: number; }

export default function CarScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const canvasEl: HTMLCanvasElement = canvas;

    let momentumRAF: number | null = null;
    const scrollTriggers: ScrollTrigger[] = [];

    SECTIONS = { ...getSections() };

    // ─── RENDERER ───────────────────────────────────────────────
    const cw = canvasEl.clientWidth || window.innerWidth;
    const ch = canvasEl.clientHeight || window.innerHeight;
    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(cw, ch);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.64;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    // ─── SCENE & CAMERA ─────────────────────────────────────────
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(isMobile() ? 42 : 32, cw / ch, 0.1, 200);
    camera.position.set(0, 0, 5.5);

    // ─── REFLECTION ENVIRONMENT ─────────────────────────────────
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();
    scene.environment = pmrem.fromScene(new RoomEnvironment() as unknown as THREE.Scene, 0.04).texture;

    // ─── LIGHTING ───────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0xfff0dd, 0.55));
    const keyLight = new THREE.DirectionalLight(0xffeedd, 1.6);
    keyLight.position.set(-2, 4, 5);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0xf5e8d0, 0.35);
    fillLight.position.set(4, 1, -2);
    scene.add(fillLight);
    scene.add(new THREE.HemisphereLight(0xfff0dd, 0xcfc0ae, 0.4));

    // ─── CONTACT SHADOW PLANE ──────────────────────────────────
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 512; shadowCanvas.height = 512;
    const sctx = shadowCanvas.getContext('2d')!;

    // Layer 1: wide soft outer falloff
    sctx.save();
    sctx.translate(256, 256);
    sctx.scale(1.6, 1.0);
    const outerGrad = sctx.createRadialGradient(0, 0, 0, 0, 0, 200);
    outerGrad.addColorStop(0, 'rgba(0,0,0,0.35)');
    outerGrad.addColorStop(0.3, 'rgba(0,0,0,0.22)');
    outerGrad.addColorStop(0.6, 'rgba(0,0,0,0.08)');
    outerGrad.addColorStop(1, 'rgba(0,0,0,0)');
    sctx.fillStyle = outerGrad;
    sctx.fillRect(-256, -256, 512, 512);
    sctx.restore();

    // Layer 2: tighter inner core (darker, car-shaped)
    sctx.save();
    sctx.translate(256, 256);
    sctx.scale(1.3, 0.85);
    const innerGrad = sctx.createRadialGradient(0, 0, 0, 0, 0, 140);
    innerGrad.addColorStop(0, 'rgba(0,0,0,0.4)');
    innerGrad.addColorStop(0.4, 'rgba(0,0,0,0.18)');
    innerGrad.addColorStop(0.8, 'rgba(0,0,0,0.04)');
    innerGrad.addColorStop(1, 'rgba(0,0,0,0)');
    sctx.fillStyle = innerGrad;
    sctx.fillRect(-256, -256, 512, 512);
    sctx.restore();

    // Layer 3: dark center under car body
    sctx.save();
    sctx.translate(256, 256);
    sctx.scale(0.9, 0.6);
    const coreGrad = sctx.createRadialGradient(0, 0, 0, 0, 0, 100);
    coreGrad.addColorStop(0, 'rgba(0,0,0,0.3)');
    coreGrad.addColorStop(0.5, 'rgba(0,0,0,0.1)');
    coreGrad.addColorStop(1, 'rgba(0,0,0,0)');
    sctx.fillStyle = coreGrad;
    sctx.fillRect(-256, -256, 512, 512);
    sctx.restore();

    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex, transparent: true, depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.15;
    shadowPlane.renderOrder = -1;

    function updateShadow() {
      if (!car) return;
    }

    // ─── CAR STATE ─────────────────────────────────────────────
    let car: THREE.Group | null = null;
    let carLoaded = false;
    let baseScale = 1;
    let currentSection = "hero";
    let statsProgress = 0;
    let howProgress = 0;
    let statsAligned = false;
    let howAligned = false;

    // ─── LOAD CAR ──────────────────────────────────────────────
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath("https://www.gstatic.com/draco/versioned/decoders/1.5.6/");
    const loader = new GLTFLoader();
    loader.setDRACOLoader(dracoLoader);

    function carEntrance() {
      if (!car) return;
      const targetS = baseScale * SECTIONS.hero.scale;

      if (isMobile()) {
        car.scale.setScalar(targetS);
        return;
      }

      car.scale.setScalar(targetS * 0.25);

      gsap.to(car.scale, {
        x: targetS, y: targetS, z: targetS,
        duration: 1.3, ease: 'expo.out', delay: 0.5,
        onComplete: () => { enableDrag(); }
      });
      gsap.fromTo(car.position,
        { y: SECTIONS.hero.y - 0.8 },
        { y: SECTIONS.hero.y, duration: 1.3, ease: 'expo.out', delay: 0.5 }
      );
    }

    loader.load('/models/2021_ford_bronco_2-door.glb', (gltf) => {
      car = gltf.scene;

      car.traverse((child: THREE.Object3D) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          const mat = mesh.material as THREE.Material;
          mat.transparent = true;
          mat.opacity = 1;
        }
      });

      const box = new THREE.Box3().setFromObject(car);
      const center = box.getCenter(new THREE.Vector3());
      car.position.sub(center);

      const size = box.getSize(new THREE.Vector3());
      baseScale = 2.4 / Math.max(size.x, size.y, size.z);
      if (isMobile()) baseScale *= MOBILE_SCALE_FACTOR;
      car.scale.setScalar(baseScale * SECTIONS.hero.scale);
      car.position.set(SECTIONS.hero.x, SECTIONS.hero.y, SECTIONS.hero.z);

      scene.add(car);
      carLoaded = true;

      const statsEl = document.getElementById('stats-section');
      const isPastHero = statsEl && statsEl.getBoundingClientRect().top < window.innerHeight;

      if (isPastHero) {
        car.scale.setScalar(0);
        ScrollTrigger.refresh();
        ScrollTrigger.update();
      } else {
        carEntrance();
        ScrollTrigger.refresh();
      }
    }, undefined, (err: unknown) => console.error('GLB Error:', err));

    // ─── DRAG PHYSICS ───────────────────────────────────────────
    let isDragging = false;
    let prevMouse: Vec2 = { x: 0, y: 0 };
    let velocity: Vec2 = { x: 0, y: 0 };
    const DAMPING = 0.94;
    const BASE_SPEED = 0.003;
    let autoVel: Vec2 = {
      x: (Math.random() - 0.5) * 0.003,
      y: BASE_SPEED + Math.random() * 0.002,
    };

    function enableDrag()  { canvasEl.classList.add('drag-enabled'); }
    function disableDrag() { canvasEl.classList.remove('drag-enabled'); }

    function getPos(e: MouseEvent): Vec2 {
      return { x: e.clientX, y: e.clientY };
    }

    function onDragStart(e: MouseEvent) {
      if (!carLoaded || currentSection !== "hero") return;
      isDragging = true;
      prevMouse = getPos(e);
      velocity = { x: 0, y: 0 };
      if (momentumRAF) cancelAnimationFrame(momentumRAF);
    }
    function onDragMove(e: MouseEvent) {
      if (!isDragging || !car) return;
      const pos = getPos(e);
      velocity.x = (pos.y - prevMouse.y) * 0.006;
      velocity.y = (pos.x - prevMouse.x) * 0.006;
      car.rotation.x += velocity.x;
      car.rotation.y += velocity.y;
      prevMouse = { ...pos };
    }
    function onDragEnd() {
      if (!isDragging) return;
      isDragging = false;
      applyMomentum();
    }
    function applyMomentum() {
      if (!car) return;
      if ((statsProgress > 0.85 && howProgress < 0.15) || (howProgress > 0.85)) {
        velocity = { x: 0, y: 0 };
        return;
      }
      velocity.x *= DAMPING;
      velocity.y *= DAMPING;
      car.rotation.x += velocity.x;
      car.rotation.y += velocity.y;
      if (Math.abs(velocity.x) + Math.abs(velocity.y) > 0.0003) {
        momentumRAF = requestAnimationFrame(applyMomentum);
      } else {
        const speed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y);
        if (speed > 0.00005) {
          autoVel = { x: velocity.x / speed * BASE_SPEED, y: velocity.y / speed * BASE_SPEED };
        }
        velocity = { x: 0, y: 0 };
      }
    }

    canvasEl.addEventListener('mousedown', onDragStart);
    window.addEventListener('mousemove', onDragMove);
    window.addEventListener('mouseup', onDragEnd);

    // ─── TOUCH DRAG (mobile) ────────────────────────────────────
    function getTouchPos(e: TouchEvent): Vec2 {
      const t = e.touches[0] || e.changedTouches[0];
      return { x: t.clientX, y: t.clientY };
    }

    function onTouchStart(e: TouchEvent) {
      if (!carLoaded || currentSection !== "hero") return;
      if (!canvasEl.classList.contains('drag-enabled')) return;
      e.preventDefault();
      isDragging = true;
      prevMouse = getTouchPos(e);
      velocity = { x: 0, y: 0 };
      if (momentumRAF) cancelAnimationFrame(momentumRAF);
    }

    function onTouchMove(e: TouchEvent) {
      if (!isDragging || !car) return;
      e.preventDefault();
      const pos = getTouchPos(e);
      velocity.x = (pos.y - prevMouse.y) * 0.006;
      velocity.y = (pos.x - prevMouse.x) * 0.006;
      car.rotation.x += velocity.x;
      car.rotation.y += velocity.y;
      prevMouse = { ...pos };
    }

    function onTouchEnd(e: TouchEvent) {
      if (!isDragging) return;
      e.preventDefault();
      isDragging = false;
      applyMomentum();
    }

    canvasEl.addEventListener('touchstart', onTouchStart, { passive: false });
    canvasEl.addEventListener('touchmove', onTouchMove, { passive: false });
    canvasEl.addEventListener('touchend', onTouchEnd, { passive: false });

    // ─── SCROLL-DRIVEN CAR POSITIONING ─────────────────────────
    function setupScrollCar() {
      // Hero → Stats
      scrollTriggers.push(
        ScrollTrigger.create({
          trigger: '#stats-section',
          start: 'top bottom', end: 'top top', scrub: 2,
          onUpdate: (self) => {
            if (!car || isDragging) return;
            statsProgress = self.progress;
            const t = self.progress;
            const ly = lerp(SECTIONS.hero.y, SECTIONS.stats.y, easeInOut(t));
            car.position.x = lerp(SECTIONS.hero.x, SECTIONS.stats.x, t);
            car.position.y = ly;
            car.position.z = lerp(SECTIONS.hero.z, SECTIONS.stats.z, t) + depthOffset(ly);
            car.scale.setScalar(lerp(baseScale * SECTIONS.hero.scale, baseScale * SECTIONS.stats.scale, t));
            if (statsProgress > 0.85 && !statsAligned) {
              statsAligned = true;
              const rotY = isMobile() ? -0.3 : -0.8;
              gsap.to(car.rotation, { x: 0.15, y: rotY, z: 0, duration: 1.2, ease: 'power2.out' });
            }
          },
          onEnter: () => { disableDrag(); currentSection = 'stats'; },
          onLeaveBack: () => { currentSection = 'hero'; enableDrag(); statsProgress = 0; statsAligned = false; if (car) { const rotY = isMobile() ? 0.3 : 0.8; gsap.to(car.rotation, { x: 0, y: rotY, z: 0, duration: 1.2, ease: 'power2.out' }); } }
        })
      );

      // Stats → How
      scrollTriggers.push(
        ScrollTrigger.create({
          trigger: '#how-section',
          start: 'top bottom', end: 'top top', scrub: 2,
          onUpdate: (self) => {
            if (!car || isDragging) return;
            howProgress = self.progress;
            const t = self.progress;
            const ly = lerp(SECTIONS.stats.y, SECTIONS.how.y, easeInOut(t));
            car.position.x = lerp(SECTIONS.stats.x, SECTIONS.how.x, t);
            car.position.y = ly;
            car.position.z = lerp(SECTIONS.stats.z, SECTIONS.how.z, t) + depthOffset(ly);
            car.scale.setScalar(lerp(baseScale * SECTIONS.stats.scale, baseScale * SECTIONS.how.scale, t));
            if (howProgress > 0.85 && !howAligned) {
              howAligned = true;
              const rotY = isMobile() ? 0.3 : 0.8;
              gsap.to(car.rotation, { x: 0.25, y: rotY, z: 0, duration: 1.2, ease: 'power2.out' });
            }
          },
          onEnter:     () => { disableDrag(); currentSection = 'how'; },
          onLeaveBack: () => { enableDrag(); currentSection = 'stats'; howProgress = 0; howAligned = false; statsAligned = false; if (car) { const rotY = isMobile() ? -0.3 : -0.8; gsap.to(car.rotation, { x: 0.15, y: rotY, z: 0, duration: 1.2, ease: 'power2.out' }); } }
        })
      );

      // Vanish: How section scrolls away → car fades out
      scrollTriggers.push(
        ScrollTrigger.create({
          trigger: '#how-section',
          start: 'bottom 95%', end: 'bottom -20%', scrub: 8,
          onUpdate: (self) => {
            if (!car || isDragging) return;
            const t = self.progress;
            // Simple fade out on all devices; no pop-out
            car.position.x = SECTIONS.how.x;
            car.position.y = SECTIONS.how.y;
            car.scale.setScalar(lerp(baseScale * SECTIONS.how.scale, 0, easeInOut(t)));
            const rotY = isMobile() ? 0.3 : 0.8;
            car.rotation.y = lerp(rotY, 0, easeInOut(t));
          },
          onEnter:     () => { disableDrag(); currentSection = 'vanishing'; },
          onLeaveBack: () => {
            currentSection = 'how';
            if (car) {
              car.scale.setScalar(baseScale * SECTIONS.how.scale);
              car.position.x = SECTIONS.how.x;
              car.position.y = SECTIONS.how.y;
              car.position.z = SECTIONS.how.z;
            }
          }
        })
      );
    }

    // ─── UI ENTRANCE ANIMATIONS ─────────────────────────────────
    const navTL = gsap.timeline({ delay: 0.15 });
    navTL
      .to('.nav-logo',    { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 0.1)
      .to('.nav-links',   { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 0.15)
      .to('.profile-btn', { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 0.2)
      .to('.ph-embed',    { opacity: 1, y: 0, duration: 0.7, ease: 'expo.out'   }, 0.4)
      .to('#event-card',  { opacity: 1, x: 0, duration: 1.1, ease: 'expo.out'   }, 0.55)
      .to('#hero-text',   { opacity: 1, x: 0, duration: 1.1, ease: 'expo.out'   }, 0.65);

    scrollTriggers.push(
      ScrollTrigger.create({
        trigger: '#stats-section', start: 'top 75%',
        onEnter: () => {
          gsap.to('.stat-card', { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.1, delay: 0.1 });
        }
      })
    );

    scrollTriggers.push(
      ScrollTrigger.create({
        trigger: '#how-section', start: 'top 70%',
        onEnter: () => {
          gsap.to('.step-item', { opacity: 1, x: 0, duration: 0.9, ease: 'expo.out', stagger: 0.15, delay: 0.1 });
        }
      })
    );

    // ─── NAVBAR GLASS ON SCROLL ─────────────────────────────────
    const navEl = document.getElementById('navbar');
    function onScroll() {
      if (navEl) navEl.classList.toggle('scrolled', window.scrollY > 80);
    }
    window.addEventListener('scroll', onScroll, { passive: true });

    // ─── EVENT CARD HOVER ───────────────────────────────────────
    const eventCardEl = document.getElementById('event-card');
    function onCardEnter() {
      gsap.to(eventCardEl, { scale: 1.035, y: -6, duration: 0.55, ease: 'power3.out', overwrite: 'auto' });
    }
    function onCardLeave() {
      gsap.to(eventCardEl, { scale: 1.0, y: 0, duration: 0.55, ease: 'power3.out', overwrite: 'auto' });
    }
    if (eventCardEl) {
      eventCardEl.addEventListener('mouseenter', onCardEnter);
      eventCardEl.addEventListener('mouseleave', onCardLeave);
    }

    // ─── RESIZE ─────────────────────────────────────────────────
    function onResize() {
      const cw = canvasEl.clientWidth || window.innerWidth;
      const ch = canvasEl.clientHeight || window.innerHeight;
      camera.aspect = cw / ch;
      camera.fov = isMobile() ? 42 : 32;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      SECTIONS = { ...getSections() };
      if (car && !isMobile()) {
        const size = new THREE.Box3().setFromObject(car).getSize(new THREE.Vector3());
        const newBase = 2.4 / Math.max(size.x, size.y, size.z) / (car.scale.x / baseScale);
        baseScale = newBase;
        const sec = SECTIONS[currentSection] ?? SECTIONS.hero;
        gsap.to(car.position, { x: sec.x, y: sec.y, z: sec.z, duration: 0.5, ease: 'power2.out' });
        const targetScale = baseScale * sec.scale;
        gsap.to(car.scale, { x: targetScale, y: targetScale, z: targetScale, duration: 0.4, ease: 'power2.out' });
      }
    }
    window.addEventListener('resize', onResize);

    // ─── RENDER LOOP ────────────────────────────────────────────
    function animate() {
      if (car && !isDragging) {
        if (isMobile()) {
          if (currentSection === 'hero') {
            car.rotation.y += 0.004;
          }
        } else {
          if ((statsProgress < 0.85 || howProgress > 0.15) && howProgress < 0.85) {
            car.rotation.x += autoVel.x;
            car.rotation.y += autoVel.y;
          }
        }
      }
      updateShadow();
      renderer.render(scene, camera);
    }
    gsap.ticker.add(animate);

    function onLoad() {
      if (!isMobile()) setupScrollCar();
      ScrollTrigger.refresh();
      ScrollTrigger.update();
    }
    if (document.readyState === 'complete') {
      onLoad();
    } else {
      window.addEventListener('load', onLoad);
    }

    // ─── CLEANUP ────────────────────────────────────────────────
    return () => {
      gsap.ticker.remove(animate);
      if (momentumRAF) cancelAnimationFrame(momentumRAF);
      window.removeEventListener('mousemove', onDragMove);
      window.removeEventListener('mouseup', onDragEnd);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('load', onLoad);
      canvasEl.removeEventListener('mousedown', onDragStart);
      canvasEl.removeEventListener('touchstart', onTouchStart);
      canvasEl.removeEventListener('touchmove', onTouchMove);
      canvasEl.removeEventListener('touchend', onTouchEnd);
      if (eventCardEl) {
        eventCardEl.removeEventListener('mouseenter', onCardEnter);
        eventCardEl.removeEventListener('mouseleave', onCardLeave);
      }
      scrollTriggers.forEach(st => st.kill());
      navTL.kill();
      gsap.killTweensOf('*');
      ScrollTrigger.getAll().forEach(st => st.kill());
      renderer.dispose();
      pmrem.dispose();
      dracoLoader.dispose();
    };
  }, []);

  return (
    <div className="car-canvas-wrapper">
      <canvas id="hero-canvas" ref={canvasRef} />
    </div>
  );
}
