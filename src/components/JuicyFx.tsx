import { useEffect, useRef } from 'react';
import {
  subscribeFx,
  type FxBurstKind,
  type FxBurstOptions,
  type FxEvent,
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

interface PendingAction {
  delay: number;
  run: () => void;
}

interface FxWorld {
  particles: Particle[];
  rings: ShockRing[];
  labels: FloatingLabel[];
  pending: PendingAction[];
  rafId: number | null;
  lastTime: number;
  width: number;
  height: number;
  dpr: number;
}

const MAX_PARTICLES = 360;
const MAX_RINGS = 28;
const MAX_LABELS = 12;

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

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = Math.min(1, Math.max(0, t)) - 1;
  return 1 + c3 * x * x * x + c1 * x * x;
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
        endRadius: 62,
        lineWidth: 4,
        color: accent,
        glowColor: 'rgba(244, 150, 28, 0.36)',
        age: 0,
        life: 0.44,
        delay: 0,
        alpha: 0.92,
      });
      pushRing(world, {
        x,
        y,
        startRadius: 7,
        endRadius: 46,
        lineWidth: 2.6,
        color: '#fff5cc',
        age: 0,
        life: 0.36,
        delay: 0.055,
        alpha: 0.85,
      });

      const stars = scaleCount(9, count, 0.45);
      for (let i = 0; i < stars; i++) {
        const angle = (Math.PI * 2 * i) / stars + rand(-0.22, 0.22);
        const speed = rand(105, 235);
        pushParticle(
          world,
          makeParticle({
            shape: 'star',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 65,
            gravity: 340,
            drag: 0.955,
            size: rand(8, 13.5),
            endScale: 0.15,
            vRot: rand(-6, 6),
            color: i % 3 === 0 ? accent : pick(GOLD_PALETTE),
            life: rand(0.54, 0.86),
          }),
        );
      }

      const cheeses = scaleCount(4, count, 0.2);
      for (let i = 0; i < cheeses; i++) {
        const angle = rand(-Math.PI * 0.88, -Math.PI * 0.12);
        const speed = rand(145, 250);
        pushParticle(
          world,
          makeParticle({
            shape: 'cheese',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 40,
            gravity: 520,
            drag: 0.97,
            size: rand(9, 12.5),
            endScale: 0.65,
            vRot: rand(-9, 9),
            color: '#ffd447',
            life: rand(0.68, 0.98),
          }),
        );
      }

      const fountainSparks = scaleCount(9, count, 0.45);
      for (let i = 0; i < fountainSparks; i++) {
        const angle = rand(-Math.PI * 0.85, -Math.PI * 0.15);
        const speed = rand(165, 330);
        pushParticle(
          world,
          makeParticle({
            shape: 'spark',
            x: x + rand(-8, 8),
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            gravity: 420,
            drag: 0.95,
            size: rand(6.5, 11),
            endScale: 0.2,
            color: i % 2 === 0 ? '#fff6cc' : '#ffcb38',
            life: rand(0.42, 0.68),
            alignToVelocity: true,
          }),
        );
      }

      if (label) {
        pushLabel(world, {
          x,
          y: y - 22,
          vy: -68,
          text: label,
          color: '#ffe478',
          strokeColor: '#533122',
          fontSize: 19,
          tilt: rand(-0.07, 0.07),
          age: 0,
          life: 0.9,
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
        endRadius: 94,
        lineWidth: 5,
        color: accent,
        glowColor: 'rgba(255, 195, 45, 0.44)',
        age: 0,
        life: 0.54,
        delay: 0,
        alpha: 0.95,
      });
      pushRing(world, {
        x,
        y,
        startRadius: 8,
        endRadius: 72,
        lineWidth: 3.4,
        color: '#ff7a90',
        glowColor: 'rgba(255, 122, 144, 0.3)',
        age: 0,
        life: 0.46,
        delay: 0.055,
        alpha: 0.9,
      });
      pushRing(world, {
        x,
        y,
        startRadius: 6,
        endRadius: 54,
        lineWidth: 2.5,
        color: '#fff8d6',
        age: 0,
        life: 0.38,
        delay: 0.11,
        alpha: 0.88,
      });

      const stars = scaleCount(15, count, 0.45);
      for (let i = 0; i < stars; i++) {
        const angle = (Math.PI * 2 * i) / stars + rand(-0.18, 0.18);
        const speed = rand(140, 320);
        pushParticle(
          world,
          makeParticle({
            shape: 'star',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 85,
            gravity: 340,
            drag: 0.958,
            size: rand(9, 15.5),
            endScale: 0.15,
            vRot: rand(-7, 7),
            color: i % 2 === 0 ? pick(GOLD_PALETTE) : pick(COMBO_PASTEL_PALETTE),
            life: rand(0.65, 1.05),
          }),
        );
      }

      const cheeses = scaleCount(7, count, 0.22);
      for (let i = 0; i < cheeses; i++) {
        const angle = rand(-Math.PI * 0.92, -Math.PI * 0.08);
        const speed = rand(175, 330);
        pushParticle(
          world,
          makeParticle({
            shape: 'cheese',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 55,
            gravity: 540,
            drag: 0.97,
            size: rand(10, 14.5),
            endScale: 0.65,
            vRot: rand(-10, 10),
            color: '#ffd447',
            life: rand(0.8, 1.18),
          }),
        );
      }

      const sparks = scaleCount(16, count, 0.45);
      for (let i = 0; i < sparks; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(180, 390);
        pushParticle(
          world,
          makeParticle({
            shape: 'spark',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 40,
            gravity: 320,
            drag: 0.94,
            size: rand(7.5, 13),
            endScale: 0.18,
            color: pick(COMBO_PASTEL_PALETTE),
            life: rand(0.45, 0.78),
            alignToVelocity: true,
          }),
        );
      }

      pushLabel(world, {
        x,
        y: y - 26,
        vy: -82,
        text: label ?? 'COMBO!',
        color: '#ffe875',
        strokeColor: '#533122',
        fontSize: 25,
        tilt: rand(-0.08, 0.08),
        age: 0,
        life: 1.05,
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
        endRadius: 68,
        lineWidth: 4.4,
        color: crimson,
        glowColor: 'rgba(228, 74, 69, 0.38)',
        age: 0,
        life: 0.42,
        delay: 0,
        alpha: 0.92,
      });
      pushRing(world, {
        x,
        y,
        startRadius: 6,
        endRadius: 42,
        lineWidth: 2.5,
        color: '#533122',
        age: 0,
        life: 0.3,
        delay: 0.04,
        alpha: 0.55,
      });

      const xSparks = scaleCount(8, count, 0.45);
      for (let i = 0; i < xSparks; i++) {
        const angle = (Math.PI * 2 * i) / xSparks + rand(-0.24, 0.24);
        const speed = rand(110, 235);
        pushParticle(
          world,
          makeParticle({
            shape: 'xspark',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 35,
            gravity: 360,
            drag: 0.945,
            size: rand(6, 10),
            endScale: 0.3,
            vRot: rand(-9, 9),
            color: i % 2 === 0 ? crimson : '#ff7b6b',
            life: rand(0.44, 0.72),
          }),
        );
      }

      const puffs = scaleCount(6, count, 0.35);
      for (let i = 0; i < puffs; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(40, 105);
        pushParticle(
          world,
          makeParticle({
            shape: 'dust',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 18,
            gravity: 40,
            drag: 0.9,
            size: rand(8, 13),
            endScale: 1.65,
            color: i % 2 === 0 ? '#5c382c' : '#8c5a4f',
            life: rand(0.36, 0.56),
            alpha: 0.62,
          }),
        );
      }

      const redSparks = scaleCount(6, count, 0.3);
      for (let i = 0; i < redSparks; i++) {
        const angle = rand(0, Math.PI * 2);
        const speed = rand(140, 270);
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
            size: rand(6, 10),
            endScale: 0.2,
            color: '#ff8a65',
            life: rand(0.28, 0.46),
            alignToVelocity: true,
          }),
        );
      }

      if (label) {
        pushLabel(world, {
          x,
          y: y - 20,
          vy: -58,
          text: label,
          color: '#ffd4d1',
          strokeColor: '#7a1c19',
          fontSize: 19,
          tilt: rand(-0.09, 0.09),
          age: 0,
          life: 0.9,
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
        endRadius: 68,
        lineWidth: 3.4,
        color: gold,
        glowColor: 'rgba(255, 217, 90, 0.42)',
        age: 0,
        life: 0.62,
        delay: 0,
        alpha: 0.88,
      });
      pushRing(world, {
        x,
        y,
        startRadius: 8,
        endRadius: 48,
        lineWidth: 2,
        color: '#fff9db',
        age: 0,
        life: 0.52,
        delay: 0.1,
        alpha: 0.78,
      });

      const orbs = scaleCount(10, count, 0.65);
      for (let i = 0; i < orbs; i++) {
        pushParticle(
          world,
          makeParticle({
            shape: 'orb',
            x: x + rand(-22, 22),
            y: y + rand(-10, 14),
            vx: rand(-26, 26),
            vy: rand(-120, -48),
            gravity: -22,
            drag: 0.975,
            size: rand(6, 11.5),
            endScale: 0.25,
            swayAmp: rand(18, 42),
            swayFreq: rand(4, 7),
            color: i % 2 === 0 ? gold : '#fff7c2',
            life: rand(0.75, 1.18),
            alpha: 0.94,
          }),
        );
      }

      const stars = scaleCount(6, count, 0.4);
      for (let i = 0; i < stars; i++) {
        const angle = rand(-Math.PI * 0.9, -Math.PI * 0.1);
        const speed = rand(65, 140);
        pushParticle(
          world,
          makeParticle({
            shape: 'star',
            x: x + rand(-12, 12),
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            gravity: 40,
            drag: 0.96,
            size: rand(6, 10),
            endScale: 0.15,
            vRot: rand(-4, 4),
            color: '#fff3b8',
            life: rand(0.65, 0.96),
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
        endRadius: 108,
        lineWidth: 6,
        color: '#fff6cc',
        glowColor: 'rgba(255, 212, 71, 0.5)',
        age: 0,
        life: 0.58,
        delay: 0,
        alpha: 0.95,
      });
      pushRing(world, {
        x,
        y,
        startRadius: 10,
        endRadius: 82,
        lineWidth: 3.6,
        color: gold,
        glowColor: 'rgba(244, 150, 28, 0.36)',
        age: 0,
        life: 0.5,
        delay: 0.06,
        alpha: 0.9,
      });
      pushRing(world, {
        x,
        y,
        startRadius: 6,
        endRadius: 56,
        lineWidth: 2.4,
        color: '#ffffff',
        age: 0,
        life: 0.38,
        delay: 0.12,
        alpha: 0.85,
      });

      const stars = scaleCount(14, count, 0.5);
      for (let i = 0; i < stars; i++) {
        const angle = rand(-Math.PI * 0.92, -Math.PI * 0.08);
        const speed = rand(165, 360);
        pushParticle(
          world,
          makeParticle({
            shape: 'star',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 40,
            gravity: 380,
            drag: 0.96,
            size: rand(8.5, 14.5),
            endScale: 0.15,
            vRot: rand(-7, 7),
            color: pick(GOLD_PALETTE),
            life: rand(0.68, 1.08),
          }),
        );
      }

      const rays = scaleCount(12, count, 0.45);
      for (let i = 0; i < rays; i++) {
        const angle = (Math.PI * 2 * i) / rays + rand(-0.1, 0.1);
        const speed = rand(180, 320);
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
            size: rand(8, 13.5),
            endScale: 0.15,
            color: i % 2 === 0 ? '#ffffff' : '#ffcb38',
            life: rand(0.42, 0.68),
            alignToVelocity: true,
          }),
        );
      }

      for (let i = 0; i < 4; i++) {
        const angle = rand(-Math.PI * 0.82, -Math.PI * 0.18);
        const speed = rand(170, 290);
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
            size: rand(9.5, 13),
            endScale: 0.65,
            vRot: rand(-8, 8),
            color: '#ffd447',
            life: rand(0.76, 1.12),
          }),
        );
      }

      if (label) {
        pushLabel(world, {
          x,
          y: y - 24,
          vy: -76,
          text: label,
          color: '#fff4b8',
          strokeColor: '#533122',
          fontSize: 21,
          tilt: 0,
          age: 0,
          life: 0.98,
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
        endRadius: 62,
        lineWidth: 3.4,
        color: coral,
        glowColor: 'rgba(255, 107, 129, 0.34)',
        age: 0,
        life: 0.46,
        delay: 0,
        alpha: 0.85,
      });

      const hearts = scaleCount(9, count, 0.5);
      for (let i = 0; i < hearts; i++) {
        const angle = rand(-Math.PI * 0.86, -Math.PI * 0.14);
        const speed = rand(120, 265);
        pushParticle(
          world,
          makeParticle({
            shape: 'heart',
            x: x + rand(-14, 14),
            y: y + rand(-8, 6),
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 35,
            gravity: 210,
            drag: 0.965,
            size: rand(8.5, 13.5),
            endScale: 0.45,
            vRot: rand(-2.5, 2.5),
            swayAmp: rand(20, 48),
            swayFreq: rand(4.5, 7.5),
            color: i === 0 && color ? color : pick(HEART_PALETTE),
            life: rand(0.75, 1.18),
          }),
        );
      }

      const stars = scaleCount(6, count, 0.35);
      for (let i = 0; i < stars; i++) {
        const angle = rand(-Math.PI * 0.92, -Math.PI * 0.08);
        const speed = rand(110, 235);
        pushParticle(
          world,
          makeParticle({
            shape: 'star',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 30,
            gravity: 250,
            drag: 0.958,
            size: rand(7, 11.5),
            endScale: 0.15,
            vRot: rand(-6, 6),
            color: pick(GOLD_PALETTE),
            life: rand(0.62, 0.96),
          }),
        );
      }

      const cheeses = scaleCount(4, count, 0.25);
      for (let i = 0; i < cheeses; i++) {
        const angle = rand(-Math.PI * 0.82, -Math.PI * 0.18);
        const speed = rand(140, 240);
        pushParticle(
          world,
          makeParticle({
            shape: 'cheese',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 25,
            gravity: 430,
            drag: 0.97,
            size: rand(9, 12),
            endScale: 0.7,
            vRot: rand(-8, 8),
            color: '#ffd447',
            life: rand(0.76, 1.08),
          }),
        );
      }

      if (label) {
        pushLabel(world, {
          x,
          y: y - 24,
          vy: -65,
          text: label,
          color: '#ffe0e6',
          strokeColor: '#6e2336',
          fontSize: 19,
          tilt: rand(-0.07, 0.07),
          age: 0,
          life: 0.95,
        });
      }
      break;
    }

    case 'win': {
      // Celebratory star, cheese & confetti firework bloom at the winning cell/point
      // (Full dual-corner cannons are launched via `emitFxConfettiCannon()`)
      spawnFireworkBloom(world, x, y, 0.88, color);
      const ribbons = scaleCount(6, count, 0.35);
      for (let i = 0; i < ribbons; i++) {
        const angle = rand(-Math.PI * 0.92, -Math.PI * 0.08);
        const speed = rand(140, 290);
        pushParticle(
          world,
          makeParticle({
            shape: 'ribbon',
            x,
            y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 40,
            gravity: 420,
            drag: 0.968,
            size: rand(6.5, 10.5),
            endScale: 0.8,
            vRot: rand(-8, 8),
            tumbleSpeed: rand(9, 15),
            swayAmp: rand(18, 42),
            swayFreq: rand(5, 8),
            color: i % 2 === 0 && color ? color : pick(CONFETTI_PALETTE),
            secondaryColor: '#fff6d6',
            life: rand(0.95, 1.45),
          }),
        );
      }
      if (label) {
        pushLabel(world, {
          x,
          y: y - 28,
          vy: -62,
          text: label,
          color: '#ffe678',
          strokeColor: '#533122',
          fontSize: 26,
          tilt: 0,
          age: 0,
          life: 1.2,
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

  // Warm gleam core
  const core = r * 0.42;
  ctx.beginPath();
  ctx.moveTo(0, -core);
  ctx.lineTo(core * 0.55, 0);
  ctx.lineTo(0, core);
  ctx.lineTo(-core * 0.55, 0);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.fill();
}

function drawCheeseWedge(ctx: CanvasRenderingContext2D, r: number): void {
  // Mini Swiss cheese wedge with crust edge & holes
  ctx.beginPath();
  ctx.moveTo(-r, r * 0.62);
  ctx.lineTo(r * 1.05, r * 0.62);
  ctx.lineTo(r * 0.25, -r * 0.85);
  ctx.closePath();
  ctx.fillStyle = '#ffd447';
  ctx.fill();

  // Warm crust shadow along right/bottom edge
  ctx.beginPath();
  ctx.moveTo(-r * 0.92, r * 0.62);
  ctx.lineTo(r * 1.02, r * 0.62);
  ctx.lineTo(r * 0.86, r * 0.32);
  ctx.lineTo(-r * 0.76, r * 0.32);
  ctx.closePath();
  ctx.fillStyle = '#f4a31c';
  ctx.fill();

  ctx.lineWidth = Math.max(1.2, r * 0.14);
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#9e5908';
  ctx.beginPath();
  ctx.moveTo(-r, r * 0.62);
  ctx.lineTo(r * 1.05, r * 0.62);
  ctx.lineTo(r * 0.25, -r * 0.85);
  ctx.closePath();
  ctx.stroke();

  // Swiss holes
  ctx.fillStyle = '#c9780a';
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
  const arm = r * 0.72;
  ctx.lineCap = 'round';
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
  grad.addColorStop(1, 'rgba(255, 217, 90, 0)');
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

function drawLabel(ctx: CanvasRenderingContext2D, l: FloatingLabel): void {
  const t = Math.min(1, l.age / l.life);
  let scale = 1;
  if (!l.staticFade) {
    scale = t < 0.2 ? 0.42 + 0.58 * easeOutBack(t / 0.2) : 1 + Math.sin(t * Math.PI) * 0.04;
  }
  const alpha = t < 0.12 ? t / 0.12 : t > 0.65 ? 1 - (t - 0.65) / 0.35 : 1;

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

  // Soft warm drop shadow
  ctx.lineWidth = Math.max(4, l.fontSize * 0.26);
  ctx.strokeStyle = 'rgba(42, 22, 14, 0.28)';
  ctx.strokeText(l.text, 0, 2.5);

  // Crisp comic outline
  ctx.lineWidth = Math.max(3.8, l.fontSize * 0.24);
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

      // 3. Crisp bold comic floating text labels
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
