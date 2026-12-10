import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { FeatureCollection, Geometry, Position } from 'geojson';
import worldAtlas from 'world-atlas/countries-110m.json';
import { ArrowRight, Compass, Globe, SkipForward } from 'lucide-react';
import { PAKISTAN_BORDER } from '../data/pakistanBoundary';
import { INTRO_AERIAL_CLIPS } from '../data/films';
import { WanderLogo } from './WanderLogo';
import { CinematicVideo } from './CinematicVideo';
import { useReducedMotion } from '../hooks/usePreferences';

interface PakistanIntro3DProps {
  onExplorePakistan: (rememberSkip: boolean) => void;
  onExploreInternational: (rememberSkip: boolean) => void;
  onSkip: (rememberSkip: boolean) => void;
}

type IntroPhase = 'orbit' | 'south-asia' | 'pakistan' | 'aerial';

const GLOBE_RADIUS = 1.65;
const TOTAL_ORBIT_MS = 7200;

/**
 * Converts geographic latitude/longitude (degrees) into a 3D point matching
 * Three.js SphereGeometry UV mapping (canvas x: -180..180, y: 90..-90).
 */
function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = ((lon + 180) * Math.PI) / 180;
  const theta = ((90 - lat) * Math.PI) / 180;
  const x = -radius * Math.cos(phi) * Math.sin(theta);
  const y = radius * Math.cos(theta);
  const z = radius * Math.sin(phi) * Math.sin(theta);
  return new THREE.Vector3(x, y, z);
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function drawPolygonRing(
  ctx: CanvasRenderingContext2D,
  ring: Position[],
  width: number,
  height: number
) {
  if (ring.length === 0) return;
  for (let i = 0; i < ring.length; i++) {
    const [lon, lat] = ring[i];
    const x = ((lon + 180) / 360) * width;
    const y = ((90 - lat) / 180) * height;
    if (i === 0) {
      ctx.moveTo(x, y);
    } else {
      // Avoid antimeridian horizontal wrap lines
      const prevLon = ring[i - 1][0];
      if (Math.abs(lon - prevLon) > 180) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    }
  }
}

function createEarthTexture(): THREE.CanvasTexture {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Deep atmospheric ocean base
  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#0b1926');
  oceanGrad.addColorStop(0.28, '#102436');
  oceanGrad.addColorStop(0.5, '#132b40');
  oceanGrad.addColorStop(0.72, '#0f2233');
  oceanGrad.addColorStop(1, '#091420');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle bathymetric glow over Arabian Sea & Indian Ocean
  const seaGlow = ctx.createRadialGradient(
    ((66 + 180) / 360) * width,
    ((18 - 90) / -180) * height,
    10,
    ((66 + 180) / 360) * width,
    ((18 - 90) / -180) * height,
    240
  );
  seaGlow.addColorStop(0, 'rgba(129, 152, 168, 0.20)');
  seaGlow.addColorStop(1, 'rgba(16, 36, 54, 0)');
  ctx.fillStyle = seaGlow;
  ctx.fillRect(0, 0, width, height);

  // Faint coordinate graticule
  ctx.strokeStyle = 'rgba(129, 152, 168, 0.11)';
  ctx.lineWidth = 0.8;
  for (let lon = -180; lon <= 180; lon += 15) {
    const x = ((lon + 180) / 360) * width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = ((90 - lat) / 180) * height;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Parse real world-atlas countries
  const topo = worldAtlas as unknown as Topology<{ countries: GeometryCollection }>;
  const geo = feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry>;

  // Soft coastal glow pass
  ctx.save();
  ctx.fillStyle = 'rgba(129, 152, 168, 0.14)';
  for (const feat of geo.features) {
    ctx.beginPath();
    const g = feat.geometry;
    if (g.type === 'Polygon') {
      g.coordinates.forEach((ring) => drawPolygonRing(ctx, ring, width, height));
    } else if (g.type === 'MultiPolygon') {
      g.coordinates.forEach((poly) =>
        poly.forEach((ring) => drawPolygonRing(ctx, ring, width, height))
      );
    }
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(129, 152, 168, 0.12)';
    ctx.stroke();
  }
  ctx.restore();

  // Fill world continents with rich slate-blue atmospheric shading
  for (const feat of geo.features) {
    const isPakistan = String(feat.id) === '586';
    const isNeighbor = ['004', '364', '356', '156', '762'].includes(String(feat.id));
    ctx.beginPath();
    const g = feat.geometry;
    if (g.type === 'Polygon') {
      g.coordinates.forEach((ring) => drawPolygonRing(ctx, ring, width, height));
    } else if (g.type === 'MultiPolygon') {
      g.coordinates.forEach((poly) =>
        poly.forEach((ring) => drawPolygonRing(ctx, ring, width, height))
      );
    }
    ctx.closePath();

    if (isPakistan) {
      ctx.fillStyle = '#335348';
    } else if (isNeighbor) {
      ctx.fillStyle = '#2b3f50';
    } else {
      ctx.fillStyle = '#243747';
    }
    ctx.fill();

    ctx.lineWidth = isPakistan ? 1.5 : 0.75;
    ctx.strokeStyle = isPakistan
      ? 'rgba(181, 239, 117, 0.65)'
      : 'rgba(129, 152, 168, 0.36)';
    ctx.stroke();
  }

  // Subtle snow/elevation highlight across Karakoram & Himalayan arc
  const himalayaGlow = ctx.createRadialGradient(
    ((76 + 180) / 360) * width,
    ((35.5 - 90) / -180) * height,
    4,
    ((76 + 180) / 360) * width,
    ((35.5 - 90) / -180) * height,
    56
  );
  himalayaGlow.addColorStop(0, 'rgba(220, 238, 248, 0.25)');
  himalayaGlow.addColorStop(1, 'rgba(220, 238, 248, 0)');
  ctx.fillStyle = himalayaGlow;
  ctx.fillRect(0, 0, width, height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createPakistanGlowTexture(): THREE.CanvasTexture {
  const width = 2048;
  const height = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, width, height);

  // Outer soft lime bloom
  ctx.save();
  ctx.beginPath();
  drawPolygonRing(ctx, PAKISTAN_BORDER, width, height);
  ctx.closePath();
  ctx.shadowColor = '#B5EF75';
  ctx.shadowBlur = 22;
  ctx.strokeStyle = 'rgba(181, 239, 117, 0.92)';
  ctx.lineWidth = 4.5;
  ctx.stroke();

  // Translucent soft lime interior fill
  ctx.fillStyle = 'rgba(181, 239, 117, 0.30)';
  ctx.fill();
  ctx.restore();

  // Sharp crisp inner border line
  ctx.beginPath();
  drawPolygonRing(ctx, PAKISTAN_BORDER, width, height);
  ctx.closePath();
  ctx.strokeStyle = '#d9ffb0';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createCloudTexture(): THREE.CanvasTexture {
  const width = 1024;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, width, height);

  // Deterministic delicate cloud wisps
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 65; i++) {
    const cx = rand() * width;
    const cy = 60 + rand() * (height - 120);
    const rx = 36 + rand() * 110;
    const ry = 8 + rand() * 20;
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    g.addColorStop(0, `rgba(215, 232, 244, ${(0.04 + rand() * 0.06).toFixed(3)})`);
    g.addColorStop(1, 'rgba(215, 232, 244, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.translate(-cx, -cy);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  return new THREE.CanvasTexture(canvas);
}

const CITY_BEACONS = [
  { name: 'Hunza', lat: 36.3167, lon: 74.65 },
  { name: 'Skardu', lat: 35.2971, lon: 75.6333 },
  { name: 'Islamabad', lat: 33.6844, lon: 73.0479 },
  { name: 'Lahore', lat: 31.582, lon: 74.3294 },
  { name: 'Karachi', lat: 24.8607, lon: 67.0011 },
  { name: 'Gwadar', lat: 25.1216, lon: 62.3254 },
];

export function PakistanIntro3D({
  onExplorePakistan,
  onExploreInternational,
  onSkip,
}: PakistanIntro3DProps) {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();

  const [phase, setPhase] = useState<IntroPhase>(reducedMotion ? 'aerial' : 'orbit');
  const [orbitProgress, setOrbitProgress] = useState(reducedMotion ? 1 : 0);
  const [aerialOpacity, setAerialOpacity] = useState(reducedMotion ? 1 : 0);
  const [webglFailed, setWebglFailed] = useState(false);
  const [rememberSkip, setRememberSkip] = useState(true);
  const [activeClipIndex, setActiveClipIndex] = useState(0);
  const [exiting, setExiting] = useState(false);

  // Rotate aerial showcase clips smoothly during the final phase
  useEffect(() => {
    if (phase !== 'aerial' || reducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveClipIndex((prev) => (prev + 1) % INTRO_AERIAL_CLIPS.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [phase, reducedMotion]);

  // Keyboard Escape to skip intro
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleExit(() => onSkip(rememberSkip));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rememberSkip]);

  // Three.js 3D Globe scene
  useEffect(() => {
    if (reducedMotion) {
      setPhase('aerial');
      setAerialOpacity(1);
      setOrbitProgress(1);
      return;
    }

    const host = canvasHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      // Graceful timed fallback to aerial footage
      const t1 = window.setTimeout(() => setPhase('pakistan'), 1400);
      const t2 = window.setTimeout(() => {
        setPhase('aerial');
        setAerialOpacity(1);
        setOrbitProgress(1);
      }, 3200);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }

    const width = host.clientWidth || window.innerWidth;
    const height = host.clientHeight || window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);

    // Lighting
    const ambient = new THREE.AmbientLight(0xb8d0e0, 0.95);
    scene.add(ambient);

    const sunLight = new THREE.DirectionalLight(0xf3f9ff, 1.85);
    sunLight.position.set(5, 3.8, -4.5);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x8198a8, 0.85);
    rimLight.position.set(-5, -2, 4);
    scene.add(rimLight);

    // Deep space starfield
    const starCount = 1600;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const r = 18 + Math.random() * 28;
      const u = Math.random();
      const v = Math.random();
      const th = 2 * Math.PI * u;
      const ph = Math.acos(2 * v - 1);
      starPositions[i * 3] = r * Math.sin(ph) * Math.cos(th);
      starPositions[i * 3 + 1] = r * Math.cos(ph);
      starPositions[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xdbe9f4,
      size: 0.055,
      transparent: true,
      opacity: 0.72,
      sizeAttenuation: true,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // Earth Sphere
    const earthTex = createEarthTexture();
    const earthGeo = new THREE.SphereGeometry(GLOBE_RADIUS, 72, 72);
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTex,
      roughness: 0.72,
      metalness: 0.12,
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    scene.add(earthMesh);

    // Subtle glowing Pakistan polygon texture sphere
    const pakGlowTex = createPakistanGlowTexture();
    const pakOverlayGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.003, 64, 64);
    const pakOverlayMat = new THREE.MeshBasicMaterial({
      map: pakGlowTex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const pakOverlayMesh = new THREE.Mesh(pakOverlayGeo, pakOverlayMat);
    scene.add(pakOverlayMesh);

    // Crisp 3D glowing lime-green border line + elevated tube around Pakistan
    const borderPoints = PAKISTAN_BORDER.map(([lon, lat]) =>
      latLonToVec3(lat, lon, GLOBE_RADIUS * 1.007)
    );
    const borderCurve = new THREE.CatmullRomCurve3(borderPoints, true, 'catmullrom', 0.15);
    const borderTubeGeo = new THREE.TubeGeometry(borderCurve, 260, 0.0042, 6, true);
    const borderTubeMat = new THREE.MeshBasicMaterial({
      color: 0xb5ef75,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const borderTube = new THREE.Mesh(borderTubeGeo, borderTubeMat);
    scene.add(borderTube);

    // Soft outer border aura
    const auraTubeGeo = new THREE.TubeGeometry(borderCurve, 180, 0.011, 5, true);
    const auraTubeMat = new THREE.MeshBasicMaterial({
      color: 0xb5ef75,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const auraTube = new THREE.Mesh(auraTubeGeo, auraTubeMat);
    scene.add(auraTube);

    // City beacons & pulsing rings across Pakistan
    const beaconGroup = new THREE.Group();
    const pulseRings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }[] = [];
    const dotGeo = new THREE.SphereGeometry(0.013, 12, 12);
    const ringGeo = new THREE.RingGeometry(0.016, 0.025, 24);

    CITY_BEACONS.forEach((city, idx) => {
      const pos = latLonToVec3(city.lat, city.lon, GLOBE_RADIUS * 1.012);
      const dotMat = new THREE.MeshBasicMaterial({
        color: idx < 2 ? 0xffffff : 0xb5ef75,
        transparent: true,
        opacity: 0,
      });
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.copy(pos);
      dot.userData = { mat: dotMat };
      beaconGroup.add(dot);

      const rMat = new THREE.MeshBasicMaterial({
        color: 0xb5ef75,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const ring = new THREE.Mesh(ringGeo, rMat);
      ring.position.copy(latLonToVec3(city.lat, city.lon, GLOBE_RADIUS * 1.013));
      ring.lookAt(ring.position.clone().multiplyScalar(2));
      beaconGroup.add(ring);
      pulseRings.push({ mesh: ring, mat: rMat, phase: idx * 0.65 });
    });
    scene.add(beaconGroup);

    // Drifting delicate cloud shell
    const cloudTex = createCloudTexture();
    const cloudGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.018, 48, 48);
    const cloudMat = new THREE.MeshBasicMaterial({
      map: cloudTex,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
    const cloudMesh = new THREE.Mesh(cloudGeo, cloudMat);
    scene.add(cloudMesh);

    // Realistic atmospheric Fresnel glow halo
    const atmoGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.13, 64, 64);
    const atmoMat = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.66 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          gl_FragColor = vec4(0.506, 0.65, 0.76, 1.0) * intensity * 0.92;
        }
      `,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      transparent: true,
      depthWrite: false,
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    scene.add(atmoMesh);

    const onResize = () => {
      if (!host) return;
      const w = host.clientWidth || window.innerWidth;
      const h = host.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const startTime = performance.now();
    let lastPhase: IntroPhase = 'orbit';
    let lastProgressUpdate = 0;
    let completed = false;

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const t = clamp01(elapsed / TOTAL_ORBIT_MS);

      // Camera choreography along spherical coordinates
      let camLat: number;
      let camLon: number;
      let camDist: number;

      if (t < 0.42) {
        // Phase 1: Slow majestic orbit from Atlantic/Europe toward South Asia
        const p = easeInOutCubic(t / 0.42);
        camLat = THREE.MathUtils.lerp(18, 29.5, p);
        camLon = THREE.MathUtils.lerp(-8, 63.5, p);
        camDist = THREE.MathUtils.lerp(6.4, 4.35, p);
      } else if (t < 0.78) {
        // Phase 2: Smooth zoom onto Pakistan & glowing border highlight
        const p = easeInOutCubic((t - 0.42) / 0.36);
        camLat = THREE.MathUtils.lerp(29.5, 31.2, p);
        camLon = THREE.MathUtils.lerp(63.5, 69.8, p);
        camDist = THREE.MathUtils.lerp(4.35, 2.95, p);
      } else {
        // Phase 3: Dive toward Northern Pakistan (Karakoram / Hunza / Skardu) as aerial blends in
        const p = easeInOutCubic((t - 0.78) / 0.22);
        camLat = THREE.MathUtils.lerp(31.2, 35.8, p);
        camLon = THREE.MathUtils.lerp(69.8, 74.6, p);
        camDist = THREE.MathUtils.lerp(2.95, 2.08, p);
      }

      const camPos = latLonToVec3(camLat, camLon, camDist);
      camera.position.copy(camPos);
      camera.lookAt(0, 0, 0);

      // Gentle cloud drift & fade away during close zoom so Pakistan border stays crisp
      cloudMesh.rotation.y = elapsed * 0.000018;
      cloudMat.opacity = 0.48 * (1 - clamp01((t - 0.35) / 0.3));

      // Gentle star drift
      stars.rotation.y = -elapsed * 0.000008;

      // Pakistan lime-green border & fill glow intensity
      const highlightFactor = clamp01((t - 0.26) / 0.22);
      const pulse = 0.88 + 0.12 * Math.sin(elapsed * 0.005);
      pakOverlayMat.opacity = highlightFactor * 0.92 * pulse;
      borderTubeMat.opacity = highlightFactor * 0.98;
      auraTubeMat.opacity = highlightFactor * 0.36 * pulse;

      // Beacon dots & rings
      const beaconFactor = clamp01((t - 0.4) / 0.16);
      beaconGroup.children.forEach((child) => {
        if (child.userData && child.userData.mat) {
          (child.userData.mat as THREE.MeshBasicMaterial).opacity = beaconFactor;
        }
      });
      pulseRings.forEach(({ mesh, mat, phase: ringPhase }) => {
        const cycle = ((elapsed * 0.00095 + ringPhase) % 1 + 1) % 1;
        const scale = 0.8 + cycle * 2.1;
        mesh.scale.set(scale, scale, 1);
        mat.opacity = beaconFactor * (1 - cycle) * 0.75;
      });

      // Phase state updates (throttled for zero React jank)
      let nextPhase: IntroPhase = 'orbit';
      if (t >= 0.9) nextPhase = 'aerial';
      else if (t >= 0.46) nextPhase = 'pakistan';
      else if (t >= 0.2) nextPhase = 'south-asia';

      if (nextPhase !== lastPhase) {
        lastPhase = nextPhase;
        setPhase(nextPhase);
      }

      if (now - lastProgressUpdate > 60 || t >= 1) {
        lastProgressUpdate = now;
        setOrbitProgress(t);
        const fade = clamp01((t - 0.76) / 0.2);
        setAerialOpacity(fade);
      }

      renderer.render(scene, camera);

      if (t < 1) {
        rafId = requestAnimationFrame(animate);
      } else if (!completed) {
        completed = true;
        setPhase('aerial');
        setAerialOpacity(1);
        setOrbitProgress(1);
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      starGeo.dispose();
      starMat.dispose();
      earthGeo.dispose();
      earthMat.dispose();
      earthTex.dispose();
      pakOverlayGeo.dispose();
      pakOverlayMat.dispose();
      pakGlowTex.dispose();
      borderTubeGeo.dispose();
      borderTubeMat.dispose();
      auraTubeGeo.dispose();
      auraTubeMat.dispose();
      dotGeo.dispose();
      ringGeo.dispose();
      cloudGeo.dispose();
      cloudMat.dispose();
      cloudTex.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  const handleExit = (callback: () => void) => {
    if (exiting) return;
    setExiting(true);
    window.setTimeout(callback, 420);
  };

  const activeClip = INTRO_AERIAL_CLIPS[activeClipIndex];

  const phaseCaption =
    phase === 'orbit'
      ? { step: '01', text: 'APPROACHING PLANET EARTH', coord: 'ORBITAL VIEW · 28,400 KM' }
      : phase === 'south-asia'
      ? { step: '02', text: 'ROTATING TOWARD SOUTH ASIA', coord: '29.5° N · 63.5° E' }
      : phase === 'pakistan'
      ? { step: '03', text: 'PAKISTAN — KARAKORAM TO ARABIAN SEA', coord: '30.3753° N · 69.3451° E' }
      : { step: '04', text: activeClip.label.toUpperCase(), coord: activeClip.coords };

  const timelineSteps = [
    { id: 'orbit', num: '01', label: 'Earth Orbit' },
    { id: 'south-asia', num: '02', label: 'South Asia' },
    { id: 'pakistan', num: '03', label: 'Pakistan Border' },
    { id: 'aerial', num: '04', label: 'Aerial Reveal' },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="WANDER 3D Pakistan Introduction"
      className={`fixed inset-0 z-[100] overflow-hidden bg-[#070e15] text-white transition-opacity duration-500 ${
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Layer 1: 3D WebGL Earth & Glowing Pakistan */}
      <div
        className="absolute inset-0 transition-opacity duration-1000"
        style={{
          opacity: Math.max(0, 1 - aerialOpacity * 1.15),
          background:
            'radial-gradient(circle at 50% 48%, rgba(26, 48, 66, 0.52) 0%, rgba(7, 14, 21, 0.96) 68%, #050a10 100%)',
        }}
      >
        <div ref={canvasHostRef} className="h-full w-full" />

        {/* Graceful SVG fallback if WebGL is unavailable */}
        {webglFailed && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative flex h-72 w-72 items-center justify-center rounded-full border border-[#8198A8]/35 bg-[#102233]/60 shadow-[0_0_90px_rgba(129,152,168,0.28)]">
              <Globe className="h-24 w-24 text-[#B5EF75] opacity-85" strokeWidth={1} />
            </div>
          </div>
        )}

        {/* Subtle Pakistan label glowing directly on orbit phase 3 */}
        <div
          className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-all duration-700 ${
            phase === 'pakistan' ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
          }`}
        >
          <div className="mt-44 text-center sm:mt-52">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#B5EF75]/45 bg-[#0a1620]/75 px-4 py-1.5 font-mono text-[11px] tracking-[0.26em] text-[#B5EF75] backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B5EF75] shadow-[0_0_10px_#B5EF75]" />
              PAKISTAN · 30.38° N, 69.35° E
            </span>
          </div>
        </div>
      </div>

      {/* Layer 2: Cinematic Real Aerial Footage of Pakistan */}
      <div
        className="absolute inset-0 transition-opacity duration-1000 ease-out"
        style={{
          opacity: aerialOpacity,
          pointerEvents: phase === 'aerial' ? 'auto' : 'none',
        }}
      >
        {INTRO_AERIAL_CLIPS.map((clip, idx) => (
          <div
            key={clip.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              idx === activeClipIndex ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <CinematicVideo
              videoUrl={clip.videoUrl}
              posterUrl={clip.posterUrl}
              alt={clip.label}
              active={idx === activeClipIndex && (orbitProgress > 0.55 || phase === 'aerial')}
              priority={idx === 0}
              className="h-full w-full"
            />
          </div>
        ))}
        {/* Dark transparent cinematic overlay matching rgba(5, 15, 25, 0.50) */}
        <div className="cinema-overlay absolute inset-0" />
      </div>

      {/* Top Minimal Chrome: WANDER Logo + Skip Intro */}
      <div className="relative z-20 flex items-center justify-between px-6 py-6 sm:px-12 lg:px-16">
        <div className="animate-fade-up">
          <WanderLogo size="md" />
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <label className="hidden cursor-pointer items-center gap-2 text-xs text-white/70 transition-colors hover:text-white sm:inline-flex">
            <input
              type="checkbox"
              checked={rememberSkip}
              onChange={(e) => setRememberSkip(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-white/30 accent-[#B5EF75]"
            />
            <span>Don’t show again</span>
          </label>
          <button
            type="button"
            onClick={() => handleExit(() => onSkip(rememberSkip))}
            className="btn-outline-cinema px-4 py-2 text-xs tracking-[0.14em] uppercase"
          >
            <span>Skip Intro</span>
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Center / Left-Aligned Reveal Content (Phase 4: Aerial Pakistan) */}
      <div className="pointer-events-none relative z-20 flex h-[calc(100svh-172px)] items-center px-6 sm:px-12 lg:px-16">
        <div
          className={`max-w-3xl transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            phase === 'aerial'
              ? 'pointer-events-auto translate-y-0 opacity-100'
              : 'translate-y-8 opacity-0'
          }`}
        >
          <div className="mb-5 inline-flex items-center gap-2.5 text-xs font-medium tracking-[0.26em] text-[#B5EF75] uppercase">
            <span className="h-px w-8 bg-[#B5EF75]" />
            <span>Karakoram · Hunza · Skardu · Arabian Sea</span>
          </div>

          <h1 className="text-[clamp(2.8rem,7vw,6rem)] leading-[1.02] font-light tracking-[-0.03em] text-white">
            PAKISTAN IS
            <br />
            <span className="font-normal text-white">CALLING</span>
            <span className="text-[#B5EF75]">.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed font-light text-white/85 sm:text-xl">
            Discover extraordinary places. Create unforgettable memories.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3.5 sm:gap-4">
            <button
              type="button"
              onClick={() => handleExit(() => onExplorePakistan(rememberSkip))}
              className="btn-lime group px-7 py-3.5 text-sm tracking-wide"
            >
              <span>Explore Pakistan</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </button>

            <button
              type="button"
              onClick={() => handleExit(() => onExploreInternational(rememberSkip))}
              className="btn-outline-cinema px-6 py-3.5 text-sm tracking-wide"
            >
              <Compass className="h-4 w-4 text-[#B5EF75]" />
              <span>Discover International Tours</span>
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Thin Timeline Indicators & Aerial Clip Selector */}
      <div className="absolute right-0 bottom-0 left-0 z-20 px-6 pb-6 sm:px-12 lg:px-16">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] tracking-[0.24em] text-[#B5EF75] uppercase">
              {phaseCaption.step} / 04 · {phaseCaption.coord}
            </p>
            <p className="mt-1 text-xs font-light tracking-[0.16em] text-white/80 uppercase">
              {phaseCaption.text}
            </p>
          </div>

          {phase === 'aerial' && (
            <div className="flex flex-wrap items-center gap-2">
              {INTRO_AERIAL_CLIPS.map((clip, i) => (
                <button
                  key={clip.id}
                  type="button"
                  onClick={() => setActiveClipIndex(i)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] transition-all ${
                    i === activeClipIndex
                      ? 'border-[#B5EF75] bg-[#B5EF75]/15 text-[#B5EF75]'
                      : 'border-white/20 bg-[#070f17]/40 text-white/65 hover:border-white/45 hover:text-white'
                  }`}
                >
                  {clip.label.split('·')[0].trim()}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Thin 4-segment progress timeline */}
        <div className="grid grid-cols-4 gap-2 sm:gap-3">
          {timelineSteps.map((s, idx) => {
            const segStart = idx * 0.25;
            const segFill = clamp01((orbitProgress - segStart) / 0.25) * 100;
            const isCurrent = phase === s.id;
            return (
              <div key={s.id} className="space-y-1.5">
                <div className="h-[1.5px] w-full overflow-hidden bg-white/20">
                  <div
                    className="h-full bg-[#B5EF75] transition-all duration-150"
                    style={{ width: `${phase === 'aerial' ? 100 : segFill}%` }}
                  />
                </div>
                <div
                  className={`hidden items-center gap-1.5 text-[10px] tracking-[0.16em] uppercase sm:flex ${
                    isCurrent ? 'text-white' : 'text-white/45'
                  }`}
                >
                  <span className="font-mono text-[#B5EF75]/85">{s.num}</span>
                  <span>{s.label}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
