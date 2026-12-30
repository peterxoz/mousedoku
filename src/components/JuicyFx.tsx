import { useEffect, useRef } from 'react';
import {
  subscribeFx,
  type FxBurstKind,
  type FxBurstOptions,
  type FxEvent,
  type FxTrailVariant,
} from '../utils/haptics';

export type { FxBurstKind, FxBurstOptions };

type ParticleShape =
  | 'star'
  | 'cheese'
  | 'heart'
  | 'ribbon'
  | 'dust'
  | 'spark'
  | 'xspark'
  | 'orb'
  | 'teardrop';

interface Particle {
  shape: ParticleShape;
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  size: number;
  endScale: number;
  rotation: number;
  vRot: number;
  tumblePhase: number;
  tumbleSpeed: number;
  swayAmp: number;
  swayFreq: number;
  swayPhase: number;
  swirl: number;
  color: string;
  secondaryColor?: string;
  age: number;
  life: number;
  alpha: number;
  alignToVelocity?: boolean;
}

interface ShockRing {
  x: number;
  y: number;
  startRadius: number;
  endRadius: number;
  lineWidth: number;
  color: string;
  glowColor?: string;
  age: number;
  life: number;
  delay: number;
  alpha: number;
}

interface FloatingLabel {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  strokeColor: string;
  fontSize: number;
  tilt: number;
  age: number;
  life: number;
  staticFade?: boolean;
}

interface Trail {
  fromX: number;
  fromY: number;
  ctrlX: number;
  ctrlY: number;
  toX: number;
  toY: number;
  color: string;
  variant: FxTrailVariant;
  age: number;
  duration: number;
  emitAccum: number;
  spin: number;
}

interface PendingAction {
  delay: number;
  run: () => void;
}

interface FxWorld {
  particles: Particle[];
  rings: ShockRing[];
  labels: FloatingLabel[];
  trails: Trail[];
  pending: PendingAction[];
  rafId: number | null;
  lastTime: number;
  width: number;
  height: number;
  dpr: number;
}

const MAX_PARTICLES = 400;
const MAX_RINGS = 32;
const MAX_LABELS = 12;
const MAX_TRAILS = 24;

const GOLD_PALETTE = ['#ffcb38', '#f4961c', '#ffe270', '#fff3b8'] as const;
const COMBO_PASTEL_PALETTE = ['#ffcf33', '#ff7a90', '#69d2e7', '#7ce3a5', '#ffb347', '#c49bff'] as const;
const CONFETTI_PALETTE = ['#ffcb38', '#ff6b81', '#69c2ff', '#6ee7a8', '#ff9f43', '#b88cff', '#fff0a6'] as const;
const HEART_PALETTE = ['#ff6b81', '#ff8599', '#ff526f', '#ff9eb0'] as const;
const UNDO_PALETTE = ['#748ee6', '#8da4f1', '#b4c8ff', '#eef3ff'] as const;
const TEARDROP_PALETTE = ['#7cc4fa', '#a5d8ff', '#66b2f5', '#cce8ff'] as const;

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)] ?? items[0];
}

function easeOutCubic(t: number): number {
  const inv = 1 - Math.min(1, Math.max(0, t));
  return 1 - inv * inv * inv;
}

function easeInOutQuad(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function easeTrailProgress(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  // Smooth Pixar-fluid launch & glide with crisp kinetic arrival momentum
  return 0.65 * easeInOutQuad(x) + 0.35 * x;
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = Math.min(1, Math.max(0, t)) - 1;
  return 1 + c3 * x * x * x + c1 * x * x;
}

function toTransparent(color: string): string {
  const hex = color.trim();
  if (hex.startsWith('#')) {
    if (hex.length === 7) {
      const r = Number.parseInt(hex.slice(1, 3), 16);
      const g = Number.parseInt(hex.slice(3, 5), 16);
      const b = Number.parseInt(hex.slice(5, 7), 16);
      if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
        return `rgba(${r}, ${g}, ${b}, 0)`;
      }
    } else if (hex.length === 4) {
      const r = Number.parseInt(hex[1] + hex[1], 16);
      const g = Number.parseInt(hex[2] + hex[2], 16);
      const b = Number.parseInt(hex[3] + hex[3], 16);
      if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
        return `rgba(${r}, ${g}, ${b}, 0)`;
      }
    }
  }
  return 'rgba(255, 224, 102, 0)';
}

function evalQuadBezier(
  fromX: number,
  fromY: number,
  ctrlX: number,
  ctrlY: number,
  toX: number,
  toY: number,
  u: number,
): { x: number; y: number; tx: number; ty: number } {
  const clamped = Math.min(1, Math.max(0, u));
  const inv = 1 - clamped;
  const x = inv * inv * fromX + 2 * inv * clamped * ctrlX + clamped * clamped * toX;
  const y = inv * inv * fromY + 2 * inv * clamped * ctrlY + clamped * clamped * toY;
  const tx = 2 * inv * (ctrlX - fromX) + 2 * clamped * (toX - ctrlX);
  const ty = 2 * inv * (ctrlY - fromY) + 2 * clamped * (toY - ctrlY);
  return { x, y, tx, ty };
}

function normalizeTrailDuration(raw: number | undefined, variant: FxTrailVariant): number {
  const fallback = variant === 'sweep' ? 0.34 : variant === 'star' ? 0.46 : 0.5;
  if (raw === undefined || !Number.isFinite(raw) || raw <= 0) return fallback;
  const seconds = raw > 10 ? raw / 1000 : raw;
  return Math.min(1.8, Math.max(0.14, seconds));
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
}

function pushParticle(world: FxWorld, p: Particle): void {
  world.particles.push(p);
  if (world.particles.length > MAX_PARTICLES) {
    world.particles.splice(0, world.particles.length - MAX_PARTICLES);
  }
}

function pushRing(world: FxWorld, r: ShockRing): void {
  world.rings.push(r);
  if (world.rings.length > MAX_RINGS) {
    world.rings.splice(0, world.rings.length - MAX_RINGS);
  }
}

function pushLabel(world: FxWorld, l: FloatingLabel): void {
  world.labels.push(l);
  if (world.labels.length > MAX_LABELS) {
    world.labels.splice(0, world.labels.length - MAX_LABELS);
  }
}

function pushTrail(world: FxWorld, trail: Trail): void {
  world.trails.push(trail);
  if (world.trails.length > MAX_TRAILS) {
    world.trails.splice(0, world.trails.length - MAX_TRAILS);
  }
}

function scaleCount(base: number, override?: number, ratio = 1): number {
  if (override !== undefined && Number.isFinite(override)) {
    return Math.max(1, Math.min(120, Math.round(override * ratio)));
  }
  return base;
}

function makeParticle(
  partial: Partial<Particle> & Pick<Particle, 'shape' | 'x' | 'y' | 'color'>,
): Particle {
  return {
    vx: 0,
    vy: 0,
    gravity: 340,
    drag: 0.96,
    size: 8,
    endScale: 0.35,
    rotation: rand(0, Math.PI * 2),
    vRot: rand(-4, 4),
    tumblePhase: rand(0, Math.PI * 2),
    tumbleSpeed: 0,
    swayAmp: 0,
    swayFreq: 0,
    swayPhase: rand(0, Math.PI * 2),
    swirl: 0,
    age: 0,
    life: 0.65,
    alpha: 1,
    ...partial,
  };
}

function spawnTrail(
  world: FxWorld,
  event: Extract<FxEvent, { type: 'trail' }>,
  reducedMotion: boolean,
): void {
  const { fromX, fromY, toX, toY } = event;
  if (
    !Number.isFinite(fromX) ||
    !Number.isFinite(fromY) ||
    !Number.isFinite(toX) ||
    !Number.isFinite(toY)
  ) {
    return;
  }

  const variant: FxTrailVariant = event.variant ?? 'orb';
  const color = event.color ?? (variant === 'sweep' ? '#ffd95a' : '#ffcb38');

  if (reducedMotion) {
    pushRing(world, {
      x: toX,
      y: toY,
      startRadius: 6,
      endRadius: variant === 'sweep' ? 22 : 30,
      lineWidth: 2.4,
      color,
      glowColor: 'rgba(255, 217, 90, 0.25)',
      age: 0,
      life: 0.42,
      delay: 0,
      alpha: 0.6,
    });
    return;
  }

  const dx = toX - fromX;
  const dy = toY - fromY;
  const dist = Math.hypot(dx, dy);
  const midX = (fromX + toX) * 0.5;
  const midY = (fromY + toY) * 0.5;

  let nx = 0;
  let ny = -1;
  if (dist > 1) {
    nx = -dy / dist;
    ny = dx / dist;
    // Choose the normal that arches gracefully upward/sideways; alternate left/right when nearly vertical
    if (Math.abs(ny) < 0.16) {
      const sideSign = Math.random() < 0.5 ? 1 : -1;
      nx *= sideSign;
      ny *= sideSign;
    } else if (ny > 0) {
      nx = -nx;
      ny = -ny;
    }
  }

  const bow =
    variant === 'sweep'
      ? Math.min(72, Math.max(20, dist * rand(0.18, 0.28)))
      : variant === 'star'
        ? Math.min(115, Math.max(32, dist * rand(0.22, 0.32)))
        : Math.min(132, Math.max(36, dist * rand(0.24, 0.34)));

  const upLift =
    variant === 'sweep'
      ? Math.min(24, dist * 0.08)
      : variant === 'star'
        ? Math.min(38, dist * 0.1)
        : Math.min(46, dist * 0.12);

  const ctrlX = midX + nx * bow;
  const ctrlY = Math.max(14, midY + ny * bow - upLift);

  // Subtle departure launch shimmer at origin
  pushRing(world, {
    x: fromX,
    y: fromY,
    startRadius: 4,
    endRadius: variant === 'sweep' ? 18 : 24,
    lineWidth: 2.1,
    color,
    glowColor: 'rgba(255, 224, 112, 0.32)',
    age: 0,
    life: 0.22,
    delay: 0,
    alpha: 0.72,
  });

  pushTrail(world, {
    fromX,
    fromY,
    ctrlX,
    ctrlY,
    toX,
    toY,
    color,
    variant,
    age: 0,
    duration: normalizeTrailDuration(event.duration, variant),
    emitAccum: 0,
    spin: rand(0, Math.PI * 2),
  });
}

function emitTrailSparkleMote(
  world: FxWorld,
  trail: Trail,
  x: number,
  y: number,
  tx: number,
  ty: number,
): void {
  const len = Math.hypot(tx, ty) || 1;
  const bx = -tx / len;
  const by = -ty / len;
  const px = -by;
  const py = bx;
  const spread = rand(-5.5, 5.5);
  const driftSpeed = rand(18, 52);
  const isSweep = trail.variant === 'sweep';

  pushParticle(
    world,
    makeParticle({
      shape: isSweep ? (Math.random() < 0.55 ? 'spark' : 'star') : Math.random() < 0.58 ? 'star' : 'orb',
      x: x + px * spread,
      y: y + py * spread,
      vx: bx * driftSpeed + px * rand(-24, 24),
      vy: by * driftSpeed + py * rand(-24, 24) - 8,
      gravity: isSweep ? 70 : 45,
      drag: 0.92,
      size: isSweep ? rand(3.5, 6.2) : rand(3.2, 6),
      endScale: 0.1,
      vRot: rand(-8, 8),
      color: Math.random() < 0.45 ? '#fff9db' : trail.color,
      life: rand(0.24, 0.44),
      alpha: 0.92,
      alignToVelocity: isSweep,
    }),
  );
}

function spawnTrailArrival(world: FxWorld, trail: Trail): void {
  const { toX: x, toY: y, color, variant } = trail;

  if (variant === 'sweep') {
    pushRing(world, {
      x,
      y,
      startRadius: 4,
      endRadius: 30,
      lineWidth: 2.6,
      color,
      glowColor: 'rgba(255, 212, 71, 0.36)',
      age: 0,
      life: 0.28,
      delay: 0,
      alpha: 0.88,
    });

    for (let i = 0; i < 9; i++) {
      const angle = (Math.PI * 2 * i) / 9 + rand(-0.22, 0.22);
      const speed = rand(95, 215);
      pushParticle(
        world,
        makeParticle({
          shape: 'spark',
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 12,
          gravity: 160,
          drag: 0.92,
          size: rand(5.5, 9.5),
          endScale: 0.16,
          color: i % 2 === 0 ? '#fff9db' : i % 3 === 0 ? color : pick(GOLD_PALETTE),
          life: rand(0.26, 0.44),
          alignToVelocity: true,
        }),
      );
    }

    for (let i = 0; i < 4; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(55, 130);
      pushParticle(
        world,
        makeParticle({
          shape: 'star',
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 18,
          gravity: 150,
          drag: 0.94,
          size: rand(4.8, 7.5),
          endScale: 0.12,
          vRot: rand(-7, 7),
          color: pick(GOLD_PALETTE),
          life: rand(0.32, 0.5),
        }),
      );
    }
    return;
  }

  if (variant === 'star') {
    pushRing(world, {
      x,
      y,
      startRadius: 5,
      endRadius: 42,
      lineWidth: 3.3,
      color,
      glowColor: 'rgba(255, 212, 71, 0.42)',
      age: 0,
      life: 0.38,
      delay: 0,
      alpha: 0.92,
    });
    pushRing(world, {
      x,
      y,
      startRadius: 3,
      endRadius: 24,
      lineWidth: 1.9,
      color: '#fff9db',
      age: 0,
      life: 0.28,
      delay: 0.045,
      alpha: 0.84,
    });

    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8 + rand(-0.2, 0.2);
      const speed = rand(80, 185);
      pushParticle(
        world,
        makeParticle({
          shape: 'star',
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 22,
          gravity: 210,
          drag: 0.945,
          size: rand(6.2, 10.5),
          endScale: 0.14,
          vRot: rand(-7, 7),
          color: i % 3 === 0 ? color : pick(GOLD_PALETTE),
          life: rand(0.42, 0.68),
        }),
      );
    }

    for (let i = 0; i < 6; i++) {
      const angle = rand(0, Math.PI * 2);
      const speed = rand(110, 220);
      pushParticle(
        world,
        makeParticle({
          shape: 'spark',
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 170,
          drag: 0.925,
          size: rand(5.5, 9),
          endScale: 0.15,
          color: i % 2 === 0 ? '#fff9db' : color,
          life: rand(0.28, 0.46),
          alignToVelocity: true,
        }),
      );
    }
    return;
  }

  // 'orb' variant (Mouse placed -> Region Tray slot): crisp glowing shock ring + 7 mini golden stars
  pushRing(world, {
    x,
    y,
    startRadius: 5,
    endRadius: 38,
    lineWidth: 3.5,
    color,
    glowColor: 'rgba(255, 212, 71, 0.46)',
    age: 0,
    life: 0.38,
    delay: 0,
    alpha: 0.94,
  });
  pushRing(world, {
    x,
    y,
    startRadius: 3,
    endRadius: 23,
    lineWidth: 2,
    color: '#fff9db',
    age: 0,
    life: 0.28,
    delay: 0.04,
    alpha: 0.86,
  });

  for (let i = 0; i < 7; i++) {
    const angle = (Math.PI * 2 * i) / 7 + rand(-0.18, 0.18);
    const speed = rand(72, 168);
    pushParticle(
      world,
      makeParticle({
        shape: 'star',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 18,
        gravity: 195,
        drag: 0.945,
        size: rand(5.8, 9.6),
        endScale: 0.14,
        vRot: rand(-7, 7),
        color: i % 3 === 0 ? '#fff6cc' : pick(GOLD_PALETTE),
        life: rand(0.42, 0.68),
      }),
    );
  }

  for (let i = 0; i < 4; i++) {
    const angle = rand(0, Math.PI * 2);
    const speed = rand(36, 86);
    pushParticle(
      world,
      makeParticle({
        shape: 'orb',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 12,
        gravity: 50,
        drag: 0.93,
        size: rand(3.8, 6.2),
        endScale: 0.15,
        color: i % 2 === 0 ? '#fff8d6' : color,
        life: rand(0.3, 0.48),
        alpha: 0.9,
      }),
    );
  }
}

function spawnFireworkBloom(
  world: FxWorld,
  x: number,
  y: number,
  scale = 1,
  accentColor?: string,
): void {
  pushRing(world, {
    x,
    y,
    startRadius: 10 * scale,
    endRadius: 86 * scale,
    lineWidth: 4.2,
    color: accentColor ?? '#ffe066',
    glowColor: 'rgba(255, 203, 56, 0.4)',
    age: 0,
    life: 0.52,
    delay: 0,
    alpha: 0.92,
  });
  pushRing(world, {
    x,
    y,
    startRadius: 6 * scale,
    endRadius: 58 * scale,
    lineWidth: 2.4,
    color: '#fff6cc',
    age: 0,
    life: 0.42,
    delay: 0.055,
    alpha: 0.85,
  });

  const starCount = Math.max(6, Math.round(12 * scale));
  for (let i = 0; i < starCount; i++) {
    const angle = (Math.PI * 2 * i) / starCount + rand(-0.18, 0.18);
    const speed = rand(110, 290) * scale;
    pushParticle(
      world,
      makeParticle({
        shape: 'star',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        gravity: 260,
        drag: 0.955,
        size: rand(7, 12.5) * scale,
        endScale: 0.15,
        vRot: rand(-5, 5),
        color: accentColor && i % 3 === 0 ? accentColor : pick(GOLD_PALETTE),
        life: rand(0.62, 1.0),
      }),
    );
  }

  const sparkCount = Math.max(8, Math.round(14 * scale));
  for (let i = 0; i < sparkCount; i++) {
    const angle = rand(0, Math.PI * 2);
    const speed = rand(145, 340) * scale;
    pushParticle(
      world,
      makeParticle({
        shape: 'spark',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 30,
        gravity: 290,
        drag: 0.94,
        size: rand(6.5, 12),
        endScale: 0.2,
        color: accentColor && i % 2 === 0 ? accentColor : pick(CONFETTI_PALETTE),
        life: rand(0.42, 0.74),
        alignToVelocity: true,
      }),
    );
  }

  const cheeseCount = Math.max(2, Math.round(4 * scale));
  for (let i = 0; i < cheeseCount; i++) {
    const angle = rand(-Math.PI * 0.9, -Math.PI * 0.1);
    const speed = rand(135, 270) * scale;
    pushParticle(
      world,
      makeParticle({
        shape: 'cheese',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 480,
        drag: 0.97,
        size: rand(8.5, 12.5),
        endScale: 0.65,
        vRot: rand(-8, 8),
        color: '#ffd447',
        life: rand(0.75, 1.15),
      }),
    );
  }
}

function spawnCornerCannonVolley(world: FxWorld, intensity = 1): void {
  const w = world.width || (typeof window !== 'undefined' ? window.innerWidth : 800);
  const h = world.height || (typeof window !== 'undefined' ? window.innerHeight : 700);
  const origins: ReadonlyArray<{ x: number; y: number; dir: 1 | -1 }> = [
    { x: w * 0.05, y: h * 0.96, dir: 1 },
    { x: w * 0.95, y: h * 0.96, dir: -1 },
  ];

  const ribbonsPerSide = Math.round(22 * intensity);
  const starsPerSide = Math.round(7 * intensity);
  const cheesePerSide = Math.round(4 * intensity);

  for (const origin of origins) {
    pushRing(world, {
      x: origin.x,
      y: origin.y,
      startRadius: 8,
      endRadius: 72,
      lineWidth: 3.5,
      color: '#ffd95a',
      glowColor: 'rgba(255, 217, 90, 0.35)',
      age: 0,
      life: 0.42,
      delay: 0,
      alpha: 0.75,
    });

    for (let i = 0; i < ribbonsPerSide; i++) {
      const spreadAngle =
        origin.dir === 1 ? rand(-Math.PI * 0.44, -Math.PI * 0.16) : rand(-Math.PI * 0.84, -Math.PI * 0.56);
      const speed = rand(520, 960) * Math.min(1.18, Math.max(0.75, h / 760));
      pushParticle(
        world,
        makeParticle({
          shape: 'ribbon',
          x: origin.x + rand(-10, 10),
          y: origin.y + rand(-10, 4),
          vx: Math.cos(spreadAngle) * speed,
          vy: Math.sin(spreadAngle) * speed,
          gravity: rand(520, 680),
          drag: 0.972,
          size: rand(7.5, 12.5),
          endScale: 0.85,
          vRot: rand(-7, 7),
          tumbleSpeed: rand(8, 15),
          swayAmp: rand(28, 65),
          swayFreq: rand(4.5, 8.5),
          color: pick(CONFETTI_PALETTE),
          secondaryColor: '#fff5d6',
          life: rand(1.45, 2.35),
        }),
      );
    }

    for (let i = 0; i < starsPerSide; i++) {
      const spreadAngle =
        origin.dir === 1 ? rand(-Math.PI * 0.43, -Math.PI * 0.2) : rand(-Math.PI * 0.8, -Math.PI * 0.57);
      const speed = rand(480, 840) * Math.min(1.15, Math.max(0.75, h / 760));
      pushParticle(
        world,
        makeParticle({
          shape: 'star',
          x: origin.x,
          y: origin.y,
          vx: Math.cos(spreadAngle) * speed,
          vy: Math.sin(spreadAngle) * speed,
          gravity: 540,
          drag: 0.968,
          size: rand(8, 13),
          endScale: 0.25,
          vRot: rand(-8, 8),
          color: pick(GOLD_PALETTE),
          life: rand(1.15, 1.8),
        }),
      );
    }

    for (let i = 0; i < cheesePerSide; i++) {
      const spreadAngle =
        origin.dir === 1 ? rand(-Math.PI * 0.42, -Math.PI * 0.22) : rand(-Math.PI * 0.78, -Math.PI * 0.58);
      const speed = rand(460, 790) * Math.min(1.15, Math.max(0.75, h / 760));
      pushParticle(
        world,
        makeParticle({
          shape: 'cheese',
          x: origin.x,
          y: origin.y,
          vx: Math.cos(spreadAngle) * speed,
          vy: Math.sin(spreadAngle) * speed,
          gravity: 600,
          drag: 0.972,
          size: rand(10, 14),
          endScale: 0.75,
          vRot: rand(-9, 9),
          color: '#ffd447',
          life: rand(1.3, 1.95),
        }),
      );
    }
  }
}

function spawnConfettiCannon(world: FxWorld, reducedMotion: boolean): void {
  const w = world.width || (typeof window !== 'undefined' ? window.innerWidth : 800);
  const h = world.height || (typeof window !== 'undefined' ? window.innerHeight : 700);

  if (reducedMotion) {
    pushRing(world, {
      x: w * 0.5,
      y: h * 0.38,
      startRadius: 20,
      endRadius: 96,
      lineWidth: 3.5,
      color: '#ffcb38',
      glowColor: 'rgba(255, 203, 56, 0.28)',
      age: 0,
      life: 0.8,
      delay: 0,
      alpha: 0.7,
    });
    return;
  }

  spawnCornerCannonVolley(world, 1);

  world.pending.push({
    delay: 0.22,
    run: () => spawnCornerCannonVolley(world, 0.78),
  });
  world.pending.push({
    delay: 0.36,
    run: () => spawnFireworkBloom(world, w * 0.5, h * 0.3, 1.05),
  });
}

function spawnBurst(world: FxWorld, opts: FxBurstOptions, reducedMotion: boolean): void {
  const { x, y, kind, color, count, label } = opts;

  if (reducedMotion) {
    const ringColor =
      color ??
      (kind === 'mistake'
        ? '#e44a45'
        : kind === 'undo'
          ? '#748ee6'
          : kind === 'pet'
            ? '#ff6b81'
            : kind === 'lose'
              ? '#7cc4fa'
              : '#f4961c');
    pushRing(world, {
      x,
      y,
      startRadius: 8,
      endRadius: kind === 'mark-x' || kind === 'button' ? 24 : 48,
      lineWidth: 2.8,
      color: ringColor,
      age: 0,
      life: 0.45,
      delay: 0,
      alpha: 0.65,
    });
    if (label) {
      pushLabel(world, {
        x,
        y: y - 16,
        vy: 0,
        text: label,
        color: '#fff9e6',
        strokeColor: '#533122',
        fontSize: kind === 'combo' ? 22 : 17,
        tilt: 0,
        age: 0,
        life: 0.85,
        staticFade: true,
      });
    }
    return;
  }

  switch (kind) {
    case 'mark-x': {
      pushRing(world, {
        x,
        y,
        startRadius: 5,
        endRadius: 26,
        lineWidth: 2.2,
        color: color ?? 'rgba(255, 250, 242, 0.92)',
        age: 0,
        life: 0.24,
        delay: 0,
        alpha: 0.78,
      });
      const puffs = scaleCount(6, count, 1);
      for (let i = 0; i < puffs; i++) {
        const angle = (Math.PI * 2 * i) / puffs + rand(-0.35, 0.35);
        const speed = rand(36, 86);
        pushParticle(
          world,
          makeParticle({
            shape: 'dust',
            x: x + Math.cos(angle) * 3,
            y: y + Math.sin(angle) * 3,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 12,
            gravity: 30,
            drag: 0.89,
            size: rand(5.5, 9.5),
            endScale: 1.55,
            vRot: rand(-1.5, 1.5),
            color: color ?? '#ffffff',
            life: rand(0.24, 0.38),
            alpha: 0.78,
          }),
        );
      }
      for (let i = 0; i < 3; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(70, 125);
        pushParticle(
          world,
          makeParticle({
            shape: 'spark',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            gravity: 80,
            drag: 0.9,
            size: rand(4, 6.5),
            endScale: 0.2,
            color: color ?? '#fff4dc',
            life: 0.22,
            alpha: 0.82,
            alignToVelocity: true,
          }),
        );
      }
      break;
    }

    case 'mouse': {
      const accent = color ?? '#ffcb38';
      pushRing(world, {
        x,
        y,
        startRadius: 10,
        endRadius: 68,
        lineWidth: 4.4,
        color: accent,
        glowColor: 'rgba(244, 150, 28, 0.42)',
        age: 0,
        life: 0.46,
        delay: 0,
        alpha: 0.94,
      });
      pushRing(world, {
        x,
        y,
        startRadius: 7,
        endRadius: 48,
        lineWidth: 2.8,
        color: '#fff7d6',
        age: 0,
        life: 0.36,
        delay: 0.05,
        alpha: 0.88,
      });

      // Warm luminous impact flash orb
      pushParticle(
        world,
        makeParticle({
          shape: 'orb',
          x,
          y,
          vx: 0,
          vy: 0,
          gravity: 0,
          drag: 1,
          size: 17,
          endScale: 0.25,
          color: '#fff2a8',
          life: 0.24,
          alpha: 0.86,
        }),
      );

      const stars = scaleCount(11, count, 0.48);
      for (let i = 0; i < stars; i++) {
        const angle = (Math.PI * 2 * i) / stars + rand(-0.2, 0.2);
        const speed = rand(115, 255);
        pushParticle(
          world,
          makeParticle({
            shape: 'star',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 70,
            gravity: 340,
            drag: 0.955,
            size: rand(8.5, 14.5),
            endScale: 0.14,
            vRot: rand(-6.5, 6.5),
            color: i % 3 === 0 ? accent : pick(GOLD_PALETTE),
            life: rand(0.56, 0.88),
          }),
        );
      }

      const cheeses = scaleCount(5, count, 0.22);
      for (let i = 0; i < cheeses; i++) {
        const angle = rand(-Math.PI * 0.88, -Math.PI * 0.12);
        const speed = rand(155, 268);
        pushParticle(
          world,
          makeParticle({
            shape: 'cheese',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 44,
            gravity: 520,
            drag: 0.97,
            size: rand(9.5, 13.2),
            endScale: 0.68,
            vRot: rand(-9.5, 9.5),
            color: '#ffd84d',
            life: rand(0.7, 1.02),
          }),
        );
      }

      const fountainSparks = scaleCount(11, count, 0.48);
      for (let i = 0; i < fountainSparks; i++) {
        const angle = rand(-Math.PI * 0.88, -Math.PI * 0.12);
        const speed = rand(175, 350);
        pushParticle(
          world,
          makeParticle({
            shape: 'spark',
            x: x + rand(-8, 8),
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            gravity: 410,
            drag: 0.95,
            size: rand(6.8, 11.5),
            endScale: 0.2,
            color: i % 2 === 0 ? '#fff9db' : '#ffcb38',
            life: rand(0.42, 0.7),
            alignToVelocity: true,
          }),
        );
      }

      if (label) {
        pushLabel(world, {
          x,
          y: y - 22,
          vy: -70,
          text: label,
          color: '#ffe67c',
          strokeColor: '#533122',
          fontSize: 20,
          tilt: rand(-0.07, 0.07),
          age: 0,
          life: 0.92,
        });
      }
      break;
    }

    case 'combo': {
      const accent = color ?? '#ffcb38';
      pushRing(world, {
        x,
        y,
        startRadius: 12,
        endRadius: 102,
        lineWidth: 5.4,
        color: accent,
        glowColor: 'rgba(255, 195, 45, 0.5)',
        age: 0,
        life: 0.56,
        delay: 0,
        alpha: 0.96,
      });
      pushRing(world, {
        x,
        y,
        startRadius: 8,
        endRadius: 76,
        lineWidth: 3.6,
        color: '#ff7a90',
        glowColor: 'rgba(255, 122, 144, 0.36)',
        age: 0,
        life: 0.48,
        delay: 0.05,
        alpha: 0.92,
      });
      pushRing(world, {
        x,
        y,
        startRadius: 6,
        endRadius: 56,
        lineWidth: 2.6,
        color: '#fff9db',
        age: 0,
        life: 0.38,
        delay: 0.1,
        alpha: 0.9,
      });

      // Lush central comic pop glow
      pushParticle(
        world,
        makeParticle({
          shape: 'orb',
          x,
          y,
          vx: 0,
          vy: 0,
          gravity: 0,
          drag: 1,
          size: 24,
          endScale: 0.2,
          color: '#fff3ad',
          life: 0.28,
          alpha: 0.92,
        }),
      );

      const stars = scaleCount(18, count, 0.48);
      for (let i = 0; i < stars; i++) {
        const angle = (Math.PI * 2 * i) / stars + rand(-0.18, 0.18);
        const speed = rand(150, 340);
        pushParticle(
          world,
          makeParticle({
            shape: 'star',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 90,
            gravity: 340,
            drag: 0.958,
            size: rand(9.5, 16),
            endScale: 0.14,
            vRot: rand(-7.5, 7.5),
            color: i % 2 === 0 ? pick(GOLD_PALETTE) : pick(COMBO_PASTEL_PALETTE),
            life: rand(0.68, 1.08),
          }),
        );
      }

      const cheeses = scaleCount(8, count, 0.24);
      for (let i = 0; i < cheeses; i++) {
        const angle = rand(-Math.PI * 0.92, -Math.PI * 0.08);
        const speed = rand(185, 345);
        pushParticle(
          world,
          makeParticle({
            shape: 'cheese',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 60,
            gravity: 540,
            drag: 0.97,
            size: rand(10.5, 15),
            endScale: 0.68,
            vRot: rand(-10.5, 10.5),
            color: '#ffd84d',
            life: rand(0.82, 1.2),
          }),
        );
      }

      const sparks = scaleCount(18, count, 0.46);
      for (let i = 0; i < sparks; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(190, 410);
        pushParticle(
          world,
          makeParticle({
            shape: 'spark',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 42,
            gravity: 320,
            drag: 0.94,
            size: rand(7.8, 13.5),
            endScale: 0.18,
            color: i % 3 === 0 ? '#fff9db' : pick(COMBO_PASTEL_PALETTE),
            life: rand(0.46, 0.8),
            alignToVelocity: true,
          }),
        );
      }

      // Fluttering celebratory micro-ribbons for rich comic fever energy
      for (let i = 0; i < 6; i++) {
        const angle = rand(-Math.PI * 0.9, -Math.PI * 0.1);
        const speed = rand(145, 290);
        pushParticle(
          world,
          makeParticle({
            shape: 'ribbon',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 35,
            gravity: 390,
            drag: 0.968,
            size: rand(6, 9.5),
            endScale: 0.78,
            vRot: rand(-8, 8),
            tumbleSpeed: rand(10, 16),
            swayAmp: rand(18, 38),
            swayFreq: rand(5, 8.5),
            color: pick(COMBO_PASTEL_PALETTE),
            secondaryColor: '#fff6d6',
            life: rand(0.75, 1.15),
          }),
        );
      }

      pushLabel(world, {
        x,
        y: y - 28,
        vy: -88,
        text: label ?? 'COMBO!',
        color: '#ffec7d',
        strokeColor: '#533122',
        fontSize: 27,
        tilt: rand(-0.08, 0.08),
        age: 0,
        life: 1.1,
      });
      break;
    }

    case 'line-clear': {
      const accent = color ?? '#ffcb38';
      const isCompact = count !== undefined && count <= 6;
      pushRing(world, {
        x,
        y,
        startRadius: isCompact ? 6 : 12,
        endRadius: isCompact ? 34 : 82,
        lineWidth: isCompact ? 2.4 : 3.6,
        color: accent,
        glowColor: 'rgba(255, 203, 56, 0.32)',
        age: 0,
        life: isCompact ? 0.34 : 0.46,
        delay: 0,
        alpha: isCompact ? 0.72 : 0.88,
      });

      const horizontalSparks = scaleCount(14, count, 0.55);
      for (let i = 0; i < horizontalSparks; i++) {
        const goRight = i % 2 === 0;
        const speed = rand(170, 390);
        const angle = goRight ? rand(-0.32, 0.32) : Math.PI + rand(-0.32, 0.32);
        pushParticle(
          world,
          makeParticle({
            shape: 'spark',
            x: x + rand(-18, 18),
            y: y + rand(-14, 14),
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 20,
            gravity: 130,
            drag: 0.935,
            size: rand(8, 14),
            endScale: 0.18,
            color: i % 3 === 0 ? '#fff9d6' : accent,
            life: rand(0.42, 0.7),
            alignToVelocity: true,
          }),
        );
      }

      const motes = scaleCount(11, count, 0.45);
      for (let i = 0; i < motes; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(65, 195);
        pushParticle(
          world,
          makeParticle({
            shape: 'star',
            x: x + rand(-24, 24),
            y: y + rand(-12, 12),
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 48,
            gravity: 160,
            drag: 0.955,
            size: rand(6, 11.5),
            endScale: 0.12,
            vRot: rand(-6, 6),
            color: pick(GOLD_PALETTE),
            life: rand(0.52, 0.86),
          }),
        );
      }

      if (label) {
        pushLabel(world, {
          x,
          y: y - 22,
          vy: -72,
          text: label,
          color: '#fff099',
          strokeColor: '#533122',
          fontSize: 20,
          tilt: rand(-0.05, 0.05),
          age: 0,
          life: 0.95,
        });
      }
      break;
    }

    case 'mistake': {
      const crimson = color ?? '#e44a45';
      pushRing(world, {
        x,
        y,
        startRadius: 10,
        endRadius: 74,
        lineWidth: 4.8,
        color: crimson,
        glowColor: 'rgba(228, 74, 69, 0.44)',
        age: 0,
        life: 0.44,
        delay: 0,
        alpha: 0.94,
      });
      pushRing(world, {
        x,
        y,
        startRadius: 6,
        endRadius: 46,
        lineWidth: 2.8,
        color: '#533122',
        age: 0,
        life: 0.32,
        delay: 0.04,
        alpha: 0.65,
      });

      const xSparks = scaleCount(10, count, 0.48);
      for (let i = 0; i < xSparks; i++) {
        const angle = (Math.PI * 2 * i) / xSparks + rand(-0.22, 0.22);
        const speed = rand(120, 255);
        pushParticle(
          world,
          makeParticle({
            shape: 'xspark',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 38,
            gravity: 360,
            drag: 0.945,
            size: rand(6.5, 10.8),
            endScale: 0.3,
            vRot: rand(-9.5, 9.5),
            color: i % 2 === 0 ? crimson : '#ff7b6b',
            life: rand(0.46, 0.75),
          }),
        );
      }

      const puffs = scaleCount(7, count, 0.36);
      for (let i = 0; i < puffs; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(45, 115);
        pushParticle(
          world,
          makeParticle({
            shape: 'dust',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 20,
            gravity: 40,
            drag: 0.9,
            size: rand(8.5, 13.5),
            endScale: 1.68,
            color: i % 2 === 0 ? '#5c382c' : '#8c5a4f',
            life: rand(0.38, 0.58),
            alpha: 0.66,
          }),
        );
      }

      const redSparks = scaleCount(8, count, 0.34);
      for (let i = 0; i < redSparks; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(155, 295);
        pushParticle(
          world,
          makeParticle({
            shape: 'spark',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            gravity: 220,
            drag: 0.92,
            size: rand(6.5, 10.5),
            endScale: 0.2,
            color: i % 2 === 0 ? '#ff6b57' : '#ff9a76',
            life: rand(0.3, 0.48),
            alignToVelocity: true,
          }),
        );
      }

      if (label) {
        pushLabel(world, {
          x,
          y: y - 22,
          vy: -62,
          text: label,
          color: '#ffd8d4',
          strokeColor: '#7a1c19',
          fontSize: 20,
          tilt: rand(-0.09, 0.09),
          age: 0,
          life: 0.92,
        });
      }
      break;
    }

    case 'hint': {
      const gold = color ?? '#ffd95a';
      pushRing(world, {
        x,
        y,
        startRadius: 10,
        endRadius: 74,
        lineWidth: 3.8,
        color: gold,
        glowColor: 'rgba(255, 217, 90, 0.48)',
        age: 0,
        life: 0.64,
        delay: 0,
        alpha: 0.92,
      });
      pushRing(world, {
        x,
        y,
        startRadius: 8,
        endRadius: 52,
        lineWidth: 2.2,
        color: '#fff9db',
        age: 0,
        life: 0.54,
        delay: 0.095,
        alpha: 0.84,
      });

      // Warm central lantern beacon bloom
      pushParticle(
        world,
        makeParticle({
          shape: 'orb',
          x,
          y,
          vx: 0,
          vy: -8,
          gravity: 0,
          drag: 1,
          size: 20,
          endScale: 0.28,
          color: '#fff5b8',
          life: 0.36,
          alpha: 0.85,
        }),
      );

      const orbs = scaleCount(12, count, 0.68);
      for (let i = 0; i < orbs; i++) {
        pushParticle(
          world,
          makeParticle({
            shape: 'orb',
            x: x + rand(-24, 24),
            y: y + rand(-10, 14),
            vx: rand(-28, 28),
            vy: rand(-130, -52),
            gravity: -24,
            drag: 0.975,
            size: rand(6.2, 12),
            endScale: 0.25,
            swayAmp: rand(18, 44),
            swayFreq: rand(4, 7.2),
            color: i % 2 === 0 ? gold : '#fff7c2',
            life: rand(0.78, 1.22),
            alpha: 0.96,
          }),
        );
      }

      const stars = scaleCount(8, count, 0.44);
      for (let i = 0; i < stars; i++) {
        const angle = rand(-Math.PI * 0.92, -Math.PI * 0.08);
        const speed = rand(72, 155);
        pushParticle(
          world,
          makeParticle({
            shape: 'star',
            x: x + rand(-14, 14),
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            gravity: 40,
            drag: 0.96,
            size: rand(6.5, 11),
            endScale: 0.14,
            vRot: rand(-4.5, 4.5),
            color: i % 2 === 0 ? '#fff5c2' : gold,
            life: rand(0.68, 1.02),
          }),
        );
      }
      break;
    }

    case 'sweep': {
      const gold = color ?? '#ffcb38';
      pushRing(world, {
        x,
        y,
        startRadius: 12,
        endRadius: 76,
        lineWidth: 3.2,
        color: gold,
        glowColor: 'rgba(255, 203, 56, 0.34)',
        age: 0,
        life: 0.44,
        delay: 0,
        alpha: 0.84,
      });

      const streaks = scaleCount(13, count, 0.55);
      for (let i = 0; i < streaks; i++) {
        const angle = rand(-0.65, 0.35);
        const speed = rand(180, 390);
        pushParticle(
          world,
          makeParticle({
            shape: 'spark',
            x: x + rand(-28, 10),
            y: y + rand(-16, 16),
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 35,
            gravity: 110,
            drag: 0.94,
            size: rand(8, 14),
            endScale: 0.18,
            swirl: -1.4,
            color: i % 3 === 0 ? '#a7f3d0' : pick(GOLD_PALETTE),
            life: rand(0.38, 0.66),
            alignToVelocity: true,
          }),
        );
      }

      const stardust = scaleCount(10, count, 0.45);
      for (let i = 0; i < stardust; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(65, 175);
        pushParticle(
          world,
          makeParticle({
            shape: i % 3 === 0 ? 'dust' : 'star',
            x: x + rand(-18, 18),
            y: y + rand(-14, 14),
            vx: Math.cos(angle) * speed + 45,
            vy: Math.sin(angle) * speed - 30,
            gravity: 75,
            drag: 0.94,
            size: rand(5.5, 10.5),
            endScale: 0.25,
            swirl: 2.2,
            vRot: rand(-6, 6),
            color: i % 3 === 0 ? '#fffaf0' : pick(GOLD_PALETTE),
            life: rand(0.46, 0.78),
          }),
        );
      }
      break;
    }

    case 'reveal': {
      const gold = color ?? '#ffd447';
      pushRing(world, {
        x,
        y,
        startRadius: 14,
        endRadius: 114,
        lineWidth: 6.2,
        color: '#fff8d6',
        glowColor: 'rgba(255, 212, 71, 0.56)',
        age: 0,
        life: 0.6,
        delay: 0,
        alpha: 0.96,
      });
      pushRing(world, {
        x,
        y,
        startRadius: 10,
        endRadius: 86,
        lineWidth: 3.8,
        color: gold,
        glowColor: 'rgba(244, 150, 28, 0.42)',
        age: 0,
        life: 0.52,
        delay: 0.055,
        alpha: 0.92,
      });
      pushRing(world, {
        x,
        y,
        startRadius: 6,
        endRadius: 58,
        lineWidth: 2.6,
        color: '#ffffff',
        age: 0,
        life: 0.4,
        delay: 0.11,
        alpha: 0.88,
      });

      // Radiant golden sunburst flash & rising magic orbs
      pushParticle(
        world,
        makeParticle({
          shape: 'orb',
          x,
          y,
          vx: 0,
          vy: 0,
          gravity: 0,
          drag: 1,
          size: 26,
          endScale: 0.22,
          color: '#fff6be',
          life: 0.34,
          alpha: 0.94,
        }),
      );
      for (let i = 0; i < 5; i++) {
        pushParticle(
          world,
          makeParticle({
            shape: 'orb',
            x: x + rand(-24, 24),
            y: y + rand(-10, 12),
            vx: rand(-34, 34),
            vy: rand(-135, -60),
            gravity: -18,
            drag: 0.97,
            size: rand(5.5, 9.5),
            endScale: 0.2,
            swayAmp: rand(14, 32),
            swayFreq: rand(4, 7),
            color: i % 2 === 0 ? '#fff9db' : gold,
            life: rand(0.68, 1.05),
            alpha: 0.92,
          }),
        );
      }

      const stars = scaleCount(16, count, 0.52);
      for (let i = 0; i < stars; i++) {
        const angle = rand(-Math.PI * 0.92, -Math.PI * 0.08);
        const speed = rand(175, 380);
        pushParticle(
          world,
          makeParticle({
            shape: 'star',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 44,
            gravity: 380,
            drag: 0.96,
            size: rand(9, 15.2),
            endScale: 0.14,
            vRot: rand(-7.5, 7.5),
            color: i % 4 === 0 ? '#ffffff' : pick(GOLD_PALETTE),
            life: rand(0.7, 1.12),
          }),
        );
      }

      const rays = scaleCount(14, count, 0.48);
      for (let i = 0; i < rays; i++) {
        const angle = (Math.PI * 2 * i) / rays + rand(-0.1, 0.1);
        const speed = rand(190, 345);
        pushParticle(
          world,
          makeParticle({
            shape: 'spark',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            gravity: 160,
            drag: 0.93,
            size: rand(8.5, 14),
            endScale: 0.15,
            color: i % 2 === 0 ? '#ffffff' : '#ffcb38',
            life: rand(0.44, 0.72),
            alignToVelocity: true,
          }),
        );
      }

      for (let i = 0; i < 5; i++) {
        const angle = rand(-Math.PI * 0.84, -Math.PI * 0.16);
        const speed = rand(175, 305);
        pushParticle(
          world,
          makeParticle({
            shape: 'cheese',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            gravity: 500,
            drag: 0.97,
            size: rand(10, 13.8),
            endScale: 0.68,
            vRot: rand(-8.5, 8.5),
            color: '#ffd84d',
            life: rand(0.78, 1.16),
          }),
        );
      }

      if (label) {
        pushLabel(world, {
          x,
          y: y - 24,
          vy: -78,
          text: label,
          color: '#fff6c2',
          strokeColor: '#533122',
          fontSize: 22,
          tilt: 0,
          age: 0,
          life: 1.0,
        });
      }
      break;
    }

    case 'undo': {
      const sky = color ?? '#8da4f1';
      pushRing(world, {
        x,
        y,
        startRadius: 28,
        endRadius: 6,
        lineWidth: 3.2,
        color: sky,
        glowColor: 'rgba(116, 142, 230, 0.34)',
        age: 0,
        life: 0.32,
        delay: 0,
        alpha: 0.88,
      });

      const swirlSparks = scaleCount(10, count, 0.7);
      for (let i = 0; i < swirlSparks; i++) {
        const angle = (Math.PI * 2 * i) / swirlSparks;
        const speed = rand(110, 195);
        pushParticle(
          world,
          makeParticle({
            shape: 'spark',
            x: x + Math.cos(angle) * 8,
            y: y + Math.sin(angle) * 8,
            vx: Math.cos(angle - 0.65) * speed,
            vy: Math.sin(angle - 0.65) * speed,
            gravity: 30,
            drag: 0.935,
            size: rand(6, 10),
            endScale: 0.2,
            swirl: -5.4,
            color: i % 3 === 0 ? '#ffffff' : pick(UNDO_PALETTE),
            life: rand(0.36, 0.56),
            alignToVelocity: true,
          }),
        );
      }

      for (let i = 0; i < 4; i++) {
        const angle = rand(0, Math.PI * 2);
        pushParticle(
          world,
          makeParticle({
            shape: 'dust',
            x,
            y,
            vx: Math.cos(angle) * rand(28, 66),
            vy: Math.sin(angle) * rand(28, 66),
            gravity: 0,
            drag: 0.9,
            size: rand(5, 8.5),
            endScale: 1.4,
            color: '#d8e3ff',
            life: 0.32,
            alpha: 0.68,
          }),
        );
      }
      break;
    }

    case 'pet': {
      const coral = color ?? '#ff6b81';
      pushRing(world, {
        x,
        y,
        startRadius: 10,
        endRadius: 68,
        lineWidth: 3.8,
        color: coral,
        glowColor: 'rgba(255, 107, 129, 0.42)',
        age: 0,
        life: 0.48,
        delay: 0,
        alpha: 0.9,
      });
      pushRing(world, {
        x,
        y,
        startRadius: 6,
        endRadius: 46,
        lineWidth: 2.2,
        color: '#ffd1dc',
        age: 0,
        life: 0.38,
        delay: 0.06,
        alpha: 0.82,
      });

      for (let i = 0; i < 4; i++) {
        pushParticle(
          world,
          makeParticle({
            shape: 'orb',
            x: x + rand(-18, 18),
            y: y + rand(-8, 8),
            vx: rand(-30, 30),
            vy: rand(-95, -40),
            gravity: -15,
            drag: 0.965,
            size: rand(4.5, 8),
            endScale: 0.2,
            swayAmp: rand(12, 28),
            swayFreq: rand(4, 6.5),
            color: i % 2 === 0 ? '#ffc2d1' : '#ffe899',
            life: rand(0.58, 0.92),
            alpha: 0.88,
          }),
        );
      }

      const hearts = scaleCount(11, count, 0.54);
      for (let i = 0; i < hearts; i++) {
        const angle = rand(-Math.PI * 0.88, -Math.PI * 0.12);
        const speed = rand(125, 280);
        pushParticle(
          world,
          makeParticle({
            shape: 'heart',
            x: x + rand(-14, 14),
            y: y + rand(-8, 6),
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 38,
            gravity: 210,
            drag: 0.965,
            size: rand(9, 14.2),
            endScale: 0.45,
            vRot: rand(-2.5, 2.5),
            swayAmp: rand(22, 50),
            swayFreq: rand(4.5, 7.5),
            color: i === 0 && color ? color : pick(HEART_PALETTE),
            life: rand(0.78, 1.22),
          }),
        );
      }

      const stars = scaleCount(8, count, 0.38);
      for (let i = 0; i < stars; i++) {
        const angle = rand(-Math.PI * 0.92, -Math.PI * 0.08);
        const speed = rand(118, 250);
        pushParticle(
          world,
          makeParticle({
            shape: 'star',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 34,
            gravity: 250,
            drag: 0.958,
            size: rand(7.2, 12),
            endScale: 0.14,
            vRot: rand(-6.5, 6.5),
            color: pick(GOLD_PALETTE),
            life: rand(0.64, 0.98),
          }),
        );
      }

      const cheeses = scaleCount(4, count, 0.25);
      for (let i = 0; i < cheeses; i++) {
        const angle = rand(-Math.PI * 0.82, -Math.PI * 0.18);
        const speed = rand(145, 255);
        pushParticle(
          world,
          makeParticle({
            shape: 'cheese',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 28,
            gravity: 430,
            drag: 0.97,
            size: rand(9.5, 12.6),
            endScale: 0.7,
            vRot: rand(-8.5, 8.5),
            color: '#ffd84d',
            life: rand(0.78, 1.12),
          }),
        );
      }

      if (label) {
        pushLabel(world, {
          x,
          y: y - 24,
          vy: -68,
          text: label,
          color: '#ffe4ea',
          strokeColor: '#6e2336',
          fontSize: 20,
          tilt: rand(-0.07, 0.07),
          age: 0,
          life: 0.98,
        });
      }
      break;
    }

    case 'win': {
      // Celebratory star, cheese & confetti firework bloom at the winning cell/point
      // (Full dual-corner cannons are launched via `emitFxConfettiCannon()`)
      spawnFireworkBloom(world, x, y, 0.96, color);
      pushParticle(
        world,
        makeParticle({
          shape: 'orb',
          x,
          y,
          vx: 0,
          vy: 0,
          gravity: 0,
          drag: 1,
          size: 28,
          endScale: 0.2,
          color: '#fff6be',
          life: 0.34,
          alpha: 0.92,
        }),
      );
      const ribbons = scaleCount(10, count, 0.42);
      for (let i = 0; i < ribbons; i++) {
        const angle = rand(-Math.PI * 0.92, -Math.PI * 0.08);
        const speed = rand(155, 325);
        pushParticle(
          world,
          makeParticle({
            shape: 'ribbon',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 48,
            gravity: 420,
            drag: 0.968,
            size: rand(7, 11.2),
            endScale: 0.82,
            vRot: rand(-8.5, 8.5),
            tumbleSpeed: rand(9.5, 16),
            swayAmp: rand(20, 46),
            swayFreq: rand(5, 8.5),
            color: i % 2 === 0 && color ? color : pick(CONFETTI_PALETTE),
            secondaryColor: '#fff6d6',
            life: rand(1.0, 1.55),
          }),
        );
      }
      if (label) {
        pushLabel(world, {
          x,
          y: y - 28,
          vy: -66,
          text: label,
          color: '#ffea80',
          strokeColor: '#533122',
          fontSize: 28,
          tilt: 0,
          age: 0,
          life: 1.24,
        });
      }
      break;
    }

    case 'lose': {
      pushRing(world, {
        x,
        y,
        startRadius: 10,
        endRadius: 62,
        lineWidth: 3.0,
        color: color ?? '#7cc4fa',
        glowColor: 'rgba(124, 196, 250, 0.32)',
        age: 0,
        life: 0.68,
        delay: 0,
        alpha: 0.76,
      });

      const drops = scaleCount(14, count, 1);
      for (let i = 0; i < drops; i++) {
        pushParticle(
          world,
          makeParticle({
            shape: 'teardrop',
            x: x + rand(-48, 48),
            y: y + rand(-18, 12),
            vx: rand(-26, 26),
            vy: rand(22, 85),
            gravity: rand(120, 210),
            drag: 0.985,
            size: rand(7.5, 12),
            endScale: 0.72,
            rotation: 0,
            vRot: 0,
            swayAmp: rand(12, 26),
            swayFreq: rand(2.5, 4.5),
            color: pick(TEARDROP_PALETTE),
            life: rand(0.95, 1.55),
            alpha: 0.92,
          }),
        );
      }

      for (let i = 0; i < 4; i++) {
        pushParticle(
          world,
          makeParticle({
            shape: 'dust',
            x: x + rand(-18, 18),
            y,
            vx: rand(-28, 28),
            vy: rand(-18, 12),
            gravity: 25,
            drag: 0.94,
            size: rand(8, 13),
            endScale: 1.5,
            color: '#c7e3ff',
            life: 0.62,
            alpha: 0.45,
          }),
        );
      }

      if (label) {
        pushLabel(world, {
          x,
          y: y - 18,
          vy: -34,
          text: label,
          color: '#d9eeff',
          strokeColor: '#2d4766',
          fontSize: 19,
          tilt: 0,
          age: 0,
          life: 1.05,
        });
      }
      break;
    }

    case 'button': {
      const gold = color ?? '#ffcb38';
      pushRing(world, {
        x,
        y,
        startRadius: 5,
        endRadius: 24,
        lineWidth: 2.2,
        color: gold,
        glowColor: 'rgba(255, 203, 56, 0.3)',
        age: 0,
        life: 0.24,
        delay: 0,
        alpha: 0.8,
      });

      const flecks = scaleCount(5, count, 1);
      for (let i = 0; i < flecks; i++) {
        const angle = (Math.PI * 2 * i) / flecks + rand(-0.3, 0.3);
        const speed = rand(48, 108);
        pushParticle(
          world,
          makeParticle({
            shape: i % 2 === 0 ? 'star' : 'spark',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 12,
            gravity: 110,
            drag: 0.91,
            size: rand(4.5, 7.5),
            endScale: 0.15,
            vRot: rand(-6, 6),
            color: i % 2 === 0 ? gold : '#fff4c2',
            life: rand(0.24, 0.36),
            alignToVelocity: i % 2 !== 0,
          }),
        );
      }
      break;
    }
  }
}

/* -------------------------------------------------------------------------- */
/* Custom Hand-Crafted Canvas2D Vector Particle Renderers                     */
/* -------------------------------------------------------------------------- */

function drawFourPointStar(ctx: CanvasRenderingContext2D, r: number, color: string): void {
  const inner = r * 0.32;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(inner * 0.45, -inner * 0.45, r, 0);
  ctx.quadraticCurveTo(inner * 0.45, inner * 0.45, 0, r);
  ctx.quadraticCurveTo(-inner * 0.45, inner * 0.45, -r, 0);
  ctx.quadraticCurveTo(-inner * 0.45, -inner * 0.45, 0, -r);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  // Crisp subtle warm contour so golden stars pop sharply over cream/pastel board tiles
  if (r >= 4.2) {
    ctx.lineWidth = Math.max(0.85, r * 0.1);
    ctx.strokeStyle = 'rgba(116, 62, 10, 0.32)';
    ctx.stroke();
  }

  // Bright diamond gleam core
  const core = r * 0.44;
  ctx.beginPath();
  ctx.moveTo(0, -core);
  ctx.lineTo(core * 0.52, 0);
  ctx.lineTo(0, core);
  ctx.lineTo(-core * 0.52, 0);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fill();
}

function drawCheeseWedge(ctx: CanvasRenderingContext2D, r: number): void {
  // Mini Swiss cheese wedge with glossy bevel highlight, warm crust edge & holes
  ctx.beginPath();
  ctx.moveTo(-r, r * 0.62);
  ctx.lineTo(r * 1.05, r * 0.62);
  ctx.lineTo(r * 0.25, -r * 0.85);
  ctx.closePath();
  ctx.fillStyle = '#ffd84d';
  ctx.fill();

  // Sunny glossy upper highlight bevel
  ctx.beginPath();
  ctx.moveTo(-r * 0.72, r * 0.34);
  ctx.lineTo(r * 0.22, -r * 0.72);
  ctx.lineTo(r * 0.38, -r * 0.42);
  ctx.lineTo(-r * 0.42, r * 0.34);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 253, 224, 0.62)';
  ctx.fill();

  // Warm crust shadow along right/bottom edge
  ctx.beginPath();
  ctx.moveTo(-r * 0.92, r * 0.62);
  ctx.lineTo(r * 1.02, r * 0.62);
  ctx.lineTo(r * 0.86, r * 0.32);
  ctx.lineTo(-r * 0.76, r * 0.32);
  ctx.closePath();
  ctx.fillStyle = '#f39c12';
  ctx.fill();

  ctx.lineWidth = Math.max(1.25, r * 0.14);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#924f06';
  ctx.beginPath();
  ctx.moveTo(-r, r * 0.62);
  ctx.lineTo(r * 1.05, r * 0.62);
  ctx.lineTo(r * 0.25, -r * 0.85);
  ctx.closePath();
  ctx.stroke();

  // Swiss holes with subtle inner rim
  ctx.fillStyle = '#c47208';
  ctx.beginPath();
  ctx.arc(-r * 0.15, r * 0.18, r * 0.19, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(r * 0.36, r * 0.24, r * 0.13, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(r * 0.16, -r * 0.22, r * 0.11, 0, Math.PI * 2);
  ctx.fill();
}

function drawHeart(ctx: CanvasRenderingContext2D, r: number, color: string): void {
  ctx.beginPath();
  ctx.moveTo(0, r * 0.82);
  ctx.bezierCurveTo(-r * 1.2, r * 0.12, -r * 1.12, -r * 0.85, 0, -r * 0.24);
  ctx.bezierCurveTo(r * 1.12, -r * 0.85, r * 1.2, r * 0.12, 0, r * 0.82);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  ctx.lineWidth = Math.max(1, r * 0.11);
  ctx.strokeStyle = 'rgba(120, 26, 48, 0.36)';
  ctx.stroke();

  // Glossy highlight
  ctx.beginPath();
  ctx.ellipse(-r * 0.34, -r * 0.26, r * 0.22, r * 0.12, -0.55, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
  ctx.fill();
}

function drawRibbon(
  ctx: CanvasRenderingContext2D,
  r: number,
  color: string,
  secondaryColor: string | undefined,
  tumblePhase: number,
): void {
  const flip = Math.cos(tumblePhase);
  const scaleY = Math.max(0.18, Math.abs(flip));
  ctx.scale(1, scaleY);
  const w = r * 1.35;
  const h = r * 0.56;
  ctx.fillStyle = flip >= 0 ? color : (secondaryColor ?? color);
  ctx.fillRect(-w * 0.5, -h * 0.5, w, h);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.fillRect(-w * 0.5, -h * 0.5, w, h * 0.32);
}

function drawDustPuff(ctx: CanvasRenderingContext2D, r: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
  ctx.arc(-r * 0.42, r * 0.12, r * 0.46, 0, Math.PI * 2);
  ctx.arc(r * 0.42, r * 0.08, r * 0.44, 0, Math.PI * 2);
  ctx.arc(0, -r * 0.32, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
}

function drawSparkNeedle(ctx: CanvasRenderingContext2D, r: number, color: string): void {
  const len = r * 1.45;
  const halfW = Math.max(1.5, r * 0.26);
  ctx.beginPath();
  ctx.moveTo(len, 0);
  ctx.lineTo(0, halfW);
  ctx.lineTo(-len * 0.65, 0);
  ctx.lineTo(0, -halfW);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(len * 0.62, 0);
  ctx.lineTo(0, halfW * 0.45);
  ctx.lineTo(-len * 0.3, 0);
  ctx.lineTo(0, -halfW * 0.45);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fill();
}

function drawXSpark(ctx: CanvasRenderingContext2D, r: number, color: string): void {
  const arm = r * 0.74;
  ctx.lineCap = 'round';

  // Crisp comic outline for sharp readability over warm light tiles
  ctx.lineWidth = Math.max(3.6, r * 0.48);
  ctx.strokeStyle = 'rgba(83, 49, 34, 0.46)';
  ctx.beginPath();
  ctx.moveTo(-arm, -arm);
  ctx.lineTo(arm, arm);
  ctx.moveTo(arm, -arm);
  ctx.lineTo(-arm, arm);
  ctx.stroke();

  ctx.lineWidth = Math.max(2.2, r * 0.32);
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(-arm, -arm);
  ctx.lineTo(arm, arm);
  ctx.moveTo(arm, -arm);
  ctx.lineTo(-arm, arm);
  ctx.stroke();
}

function drawGlowingOrb(ctx: CanvasRenderingContext2D, r: number, color: string): void {
  const grad = ctx.createRadialGradient(0, 0, r * 0.12, 0, 0, r * 1.45);
  grad.addColorStop(0, '#ffffff');
  grad.addColorStop(0.38, color);
  grad.addColorStop(1, toTransparent(color));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
  ctx.fill();
}

function drawTeardrop(ctx: CanvasRenderingContext2D, r: number, color: string): void {
  ctx.beginPath();
  ctx.moveTo(0, -r * 1.05);
  ctx.bezierCurveTo(r * 0.78, -r * 0.1, r * 0.88, r * 0.82, 0, r * 0.92);
  ctx.bezierCurveTo(-r * 0.88, r * 0.82, -r * 0.78, -r * 0.1, 0, -r * 1.05);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  ctx.lineWidth = Math.max(1, r * 0.11);
  ctx.strokeStyle = 'rgba(58, 114, 178, 0.35)';
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(-r * 0.22, r * 0.18, r * 0.14, r * 0.24, -0.25, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.fill();
}

function drawRing(ctx: CanvasRenderingContext2D, r: ShockRing): void {
  if (r.age < r.delay) return;
  const t = Math.min(1, (r.age - r.delay) / r.life);
  const eased = easeOutCubic(t);
  const radius = Math.max(1, r.startRadius + (r.endRadius - r.startRadius) * eased);
  const fade = (1 - t) * (1 - t * 0.35) * r.alpha;
  const lineW = Math.max(0.6, r.lineWidth * (1 - t * 0.72));

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, fade));

  if (r.glowColor) {
    ctx.beginPath();
    ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
    ctx.lineWidth = lineW * 2.8;
    ctx.strokeStyle = r.glowColor;
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
  ctx.lineWidth = lineW;
  ctx.strokeStyle = r.color;
  ctx.stroke();
  ctx.restore();
}

function drawTrail(
  ctx: CanvasRenderingContext2D,
  trail: Trail,
  u: number,
  headX: number,
  headY: number,
  headTx: number,
  headTy: number,
): void {
  const t = Math.min(1, trail.age / trail.duration);
  const baseSpan = trail.variant === 'sweep' ? 0.36 : 0.44;
  const uStart = Math.max(0, u - baseSpan * (0.48 + 0.52 * (1 - t * 0.38)));
  const headR = trail.variant === 'sweep' ? 5.6 : trail.variant === 'star' ? 7.8 : 7.2;

  const segments = 16;
  const samples: Array<{ x: number; y: number; nx: number; ny: number; f: number }> = [];
  for (let i = 0; i <= segments; i++) {
    const f = i / segments;
    const sampleU = uStart + (u - uStart) * f;
    const pt = evalQuadBezier(
      trail.fromX,
      trail.fromY,
      trail.ctrlX,
      trail.ctrlY,
      trail.toX,
      trail.toY,
      sampleU,
    );
    const tLen = Math.hypot(pt.tx, pt.ty) || 1;
    samples.push({
      x: pt.x,
      y: pt.y,
      nx: -pt.ty / tLen,
      ny: pt.tx / tLen,
      f,
    });
  }

  const tailTip = samples[0];
  const tailDist = tailTip ? Math.hypot(headX - tailTip.x, headY - tailTip.y) : 0;

  ctx.save();

  // 1. Glowing tapered stardust ribbon tail
  if (tailTip && tailDist > 1.5) {
    const fillRibbon = (maxHalfW: number, fill: CanvasGradient, alpha: number): void => {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.moveTo(tailTip.x, tailTip.y);
      for (let i = 1; i <= segments; i++) {
        const s = samples[i];
        const w = maxHalfW * Math.pow(s.f, 1.35);
        ctx.lineTo(s.x + s.nx * w, s.y + s.ny * w);
      }
      for (let i = segments; i >= 1; i--) {
        const s = samples[i];
        const w = maxHalfW * Math.pow(s.f, 1.35);
        ctx.lineTo(s.x - s.nx * w, s.y - s.ny * w);
      }
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.restore();
    };

    const outerGrad = ctx.createLinearGradient(tailTip.x, tailTip.y, headX, headY);
    outerGrad.addColorStop(0, toTransparent(trail.color));
    outerGrad.addColorStop(0.6, trail.color);
    outerGrad.addColorStop(1, '#fff3b0');
    fillRibbon(headR * 1.48, outerGrad, 0.64);

    const coreGrad = ctx.createLinearGradient(tailTip.x, tailTip.y, headX, headY);
    coreGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    coreGrad.addColorStop(0.55, 'rgba(255, 252, 224, 0.65)');
    coreGrad.addColorStop(1, '#ffffff');
    fillRibbon(headR * 0.64, coreGrad, 0.92);

    // Embedded twinkling stardust glints along the curved tail
    const glintIndices = [5, 9, 13] as const;
    for (const idx of glintIndices) {
      const s = samples[idx];
      if (!s) continue;
      const wobble = Math.sin(trail.spin * 1.8 + idx) * headR * 0.35 * s.f;
      const gx = s.x + s.nx * wobble;
      const gy = s.y + s.ny * wobble;
      const gr = Math.max(1.2, headR * 0.32 * s.f);
      ctx.save();
      ctx.globalAlpha = 0.78 * s.f;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // 2. Bright comet head (luminous halo + golden/colored orb + white-hot core)
  ctx.translate(headX, headY);

  const haloR = headR * 2.75;
  const haloGrad = ctx.createRadialGradient(0, 0, headR * 0.18, 0, 0, haloR);
  haloGrad.addColorStop(0, '#ffffff');
  haloGrad.addColorStop(0.32, trail.color);
  haloGrad.addColorStop(1, toTransparent(trail.color));
  ctx.fillStyle = haloGrad;
  ctx.beginPath();
  ctx.arc(0, 0, haloR, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = trail.color;
  ctx.beginPath();
  ctx.arc(0, 0, headR * 1.05, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, headR * 0.6, 0, Math.PI * 2);
  ctx.fill();

  if (trail.variant === 'sweep') {
    ctx.rotate(Math.atan2(headTy, headTx));
    drawSparkNeedle(ctx, headR * 1.35, '#fffdf0');
  } else {
    ctx.rotate(trail.spin);
    const flareScale = trail.variant === 'star' ? 1.68 : 1.28;
    drawFourPointStar(ctx, headR * flareScale, '#fff9db');
  }

  ctx.restore();
}

function drawLabel(ctx: CanvasRenderingContext2D, l: FloatingLabel): void {
  const t = Math.min(1, l.age / l.life);
  let scale = 1;
  if (!l.staticFade) {
    scale = t < 0.22 ? 0.36 + 0.64 * easeOutBack(t / 0.22) : 1 + Math.sin(t * Math.PI) * 0.05;
  }
  const alpha = t < 0.1 ? t / 0.1 : t > 0.66 ? 1 - (t - 0.66) / 0.34 : 1;

  ctx.save();
  ctx.translate(l.x, l.y);
  ctx.rotate(l.tilt);
  ctx.scale(scale, scale);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.font = `800 ${l.fontSize}px Fredoka, ui-rounded, "SF Pro Rounded", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;

  // Soft luminous sticker halo for lush comic pop
  ctx.lineWidth = Math.max(5.5, l.fontSize * 0.34);
  ctx.strokeStyle = 'rgba(255, 250, 224, 0.42)';
  ctx.strokeText(l.text, 0, 0);

  // Soft warm drop shadow
  ctx.lineWidth = Math.max(4.2, l.fontSize * 0.27);
  ctx.strokeStyle = 'rgba(42, 22, 14, 0.34)';
  ctx.strokeText(l.text, 0, 2.8);

  // Crisp comic outline
  ctx.lineWidth = Math.max(4, l.fontSize * 0.25);
  ctx.strokeStyle = l.strokeColor;
  ctx.strokeText(l.text, 0, 0);

  ctx.fillStyle = l.color;
  ctx.fillText(l.text, 0, 0);
  ctx.restore();
}

export function JuicyFxOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const worldRef = useRef<FxWorld>({
    particles: [],
    rings: [],
    labels: [],
    trails: [],
    pending: [],
    rafId: null,
    lastTime: 0,
    width: 0,
    height: 0,
    dpr: 1,
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof requestAnimationFrame === 'undefined') {
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const world = worldRef.current;

    const syncCanvasSize = (): void => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      world.width = w;
      world.height = h;
      world.dpr = dpr;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncCanvasSize();

    const step = (now: number): void => {
      const rawDt = world.lastTime === 0 ? 1 / 60 : (now - world.lastTime) / 1000;
      world.lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      // Process delayed multi-wave FX (e.g. second confetti volley)
      for (let i = world.pending.length - 1; i >= 0; i--) {
        const item = world.pending[i];
        item.delay -= dt;
        if (item.delay <= 0) {
          world.pending.splice(i, 1);
          item.run();
        }
      }

      // Advance curved Bezier trails first so arrival pops render on the exact frame of impact
      const activeTrails: Array<{
        trail: Trail;
        u: number;
        x: number;
        y: number;
        tx: number;
        ty: number;
      }> = [];
      for (let i = world.trails.length - 1; i >= 0; i--) {
        const trail = world.trails[i];
        trail.age += dt;
        trail.spin += dt * 7.5;
        if (trail.age >= trail.duration) {
          world.trails.splice(i, 1);
          spawnTrailArrival(world, trail);
          continue;
        }

        const t = trail.age / trail.duration;
        const u = easeTrailProgress(t);
        const pos = evalQuadBezier(
          trail.fromX,
          trail.fromY,
          trail.ctrlX,
          trail.ctrlY,
          trail.toX,
          trail.toY,
          u,
        );

        const emitInterval = trail.variant === 'sweep' ? 0.02 : 0.024;
        trail.emitAccum += dt;
        while (trail.emitAccum >= emitInterval) {
          trail.emitAccum -= emitInterval;
          emitTrailSparkleMote(world, trail, pos.x, pos.y, pos.tx, pos.ty);
        }

        activeTrails.push({ trail, u, x: pos.x, y: pos.y, tx: pos.tx, ty: pos.ty });
      }

      ctx.setTransform(world.dpr, 0, 0, world.dpr, 0, 0);
      ctx.clearRect(0, 0, world.width, world.height);

      // 1. Expanding shockwave rings
      for (let i = world.rings.length - 1; i >= 0; i--) {
        const r = world.rings[i];
        r.age += dt;
        if (r.age >= r.delay + r.life) {
          world.rings.splice(i, 1);
          continue;
        }
        drawRing(ctx, r);
      }

      // 2. Custom-drawn vector particles
      for (let i = world.particles.length - 1; i >= 0; i--) {
        const p = world.particles[i];
        p.age += dt;
        if (p.age >= p.life) {
          world.particles.splice(i, 1);
          continue;
        }

        if (p.swirl !== 0) {
          const ang = p.swirl * dt;
          const cos = Math.cos(ang);
          const sin = Math.sin(ang);
          const nvx = p.vx * cos - p.vy * sin;
          const nvy = p.vx * sin + p.vy * cos;
          p.vx = nvx;
          p.vy = nvy;
        }

        const damp = Math.pow(p.drag, dt * 60);
        p.vx *= damp;
        p.vy = p.vy * damp + p.gravity * dt;

        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.swayAmp > 0) {
          p.x += Math.sin(p.age * p.swayFreq + p.swayPhase) * p.swayAmp * dt;
        }

        p.rotation += p.vRot * dt;
        p.tumblePhase += p.tumbleSpeed * dt;

        const t = p.age / p.life;
        const scale = 1 + (p.endScale - 1) * t;
        const fade = t < 0.62 ? 1 : 1 - (t - 0.62) / 0.38;
        const drawSize = Math.max(0.5, p.size * scale);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.globalAlpha = Math.max(0, Math.min(1, fade * p.alpha));
        const angle = p.alignToVelocity ? Math.atan2(p.vy, p.vx) : p.rotation;
        ctx.rotate(angle);

        switch (p.shape) {
          case 'star':
            drawFourPointStar(ctx, drawSize, p.color);
            break;
          case 'cheese':
            drawCheeseWedge(ctx, drawSize);
            break;
          case 'heart':
            drawHeart(ctx, drawSize, p.color);
            break;
          case 'ribbon':
            drawRibbon(ctx, drawSize, p.color, p.secondaryColor, p.tumblePhase);
            break;
          case 'dust':
            drawDustPuff(ctx, drawSize, p.color);
            break;
          case 'spark':
            drawSparkNeedle(ctx, drawSize, p.color);
            break;
          case 'xspark':
            drawXSpark(ctx, drawSize, p.color);
            break;
          case 'orb':
            drawGlowingOrb(ctx, drawSize, p.color);
            break;
          case 'teardrop':
            drawTeardrop(ctx, drawSize, p.color);
            break;
        }
        ctx.restore();
      }

      // 3. Curved glowing Bezier comet trails
      for (let i = activeTrails.length - 1; i >= 0; i--) {
        const item = activeTrails[i];
        drawTrail(ctx, item.trail, item.u, item.x, item.y, item.tx, item.ty);
      }

      // 4. Crisp bold comic floating text labels
      for (let i = world.labels.length - 1; i >= 0; i--) {
        const l = world.labels[i];
        l.age += dt;
        if (l.age >= l.life) {
          world.labels.splice(i, 1);
          continue;
        }
        if (!l.staticFade) {
          const damp = Math.pow(0.94, dt * 60);
          l.vy *= damp;
          l.y += l.vy * dt;
        }
        drawLabel(ctx, l);
      }

      // Pause RAF completely whenever there are 0 active elements (zero idle CPU)
      const hasWork =
        world.particles.length > 0 ||
        world.rings.length > 0 ||
        world.labels.length > 0 ||
        world.trails.length > 0 ||
        world.pending.length > 0;

      if (hasWork) {
        world.rafId = requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, world.width, world.height);
        world.rafId = null;
        world.lastTime = 0;
      }
    };

    const ensureLoop = (): void => {
      if (world.rafId === null) {
        world.lastTime = 0;
        world.rafId = requestAnimationFrame(step);
      }
    };

    const unsubscribe = subscribeFx((event: FxEvent) => {
      const reduced = prefersReducedMotion();
      if (event.type === 'confetti-cannon') {
        spawnConfettiCannon(world, reduced);
      } else if (event.type === 'trail') {
        spawnTrail(world, event, reduced);
      } else {
        spawnBurst(world, event, reduced);
      }
      ensureLoop();
    });

    window.addEventListener('resize', syncCanvasSize);

    return () => {
      unsubscribe();
      window.removeEventListener('resize', syncCanvasSize);
      if (world.rafId !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(world.rafId);
        world.rafId = null;
      }
      world.particles.length = 0;
      world.rings.length = 0;
      world.labels.length = 0;
      world.trails.length = 0;
      world.pending.length = 0;
      world.lastTime = 0;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 88,
      }}
    />
  );
}
