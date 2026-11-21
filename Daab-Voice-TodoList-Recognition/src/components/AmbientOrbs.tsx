import { useEffect, useRef } from 'react';

interface OrbState {
  x: number;
  y: number;
  angle: number;
  angularVel: number;
  targetAngularVel: number;
  turnTimer: number;
  speed: number;
  targetSpeed: number;
  speedTimer: number;
  rot: number;
  rotSpeed: number;
  phaseX: number;
  phaseY: number;
  phaseScaleX: number;
  phaseScaleY: number;
  freqScaleX: number;
  freqScaleY: number;
}

const randomRange = (min: number, max: number) => min + Math.random() * (max - min);

function wrapAngle(a: number): number {
  let angle = a;
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

function applyOrbTransform(
  el: HTMLDivElement | null,
  x: number,
  y: number,
  rot: number,
  sx: number,
  sy: number,
) {
  if (!el) return;
  el.style.transform = `translate3d(calc(${x.toFixed(1)}px - 50%), calc(${y.toFixed(1)}px - 50%), 0) rotate(${rot.toFixed(2)}deg) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
}

export function AmbientOrbs() {
  const blueRef = useRef<HTMLDivElement | null>(null);
  const purpleRef = useRef<HTMLDivElement | null>(null);
  const cyanRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const orbEls = [blueRef.current, purpleRef.current, cyanRef.current];

    const createInitialOrbs = (width: number, height: number): OrbState[] => {
      // Spread initial zones loosely so all three colors start balanced, with randomness
      const zones = [
        { x: randomRange(0.12, 0.38), y: randomRange(0.12, 0.36) },
        { x: randomRange(0.62, 0.88), y: randomRange(0.18, 0.56) },
        { x: randomRange(0.25, 0.72), y: randomRange(0.64, 0.88) },
      ];

      return zones.map((zone) => ({
        x: zone.x * width,
        y: zone.y * height,
        angle: randomRange(-Math.PI, Math.PI),
        angularVel: randomRange(-0.45, 0.45),
        targetAngularVel: randomRange(-0.8, 0.8),
        turnTimer: randomRange(0.4, 1.8),
        speed: randomRange(42, 68),
        targetSpeed: randomRange(38, 78),
        speedTimer: randomRange(1.5, 4.0),
        rot: randomRange(0, 360),
        rotSpeed: randomRange(-8, 8),
        phaseX: randomRange(0, Math.PI * 2),
        phaseY: randomRange(0, Math.PI * 2),
        phaseScaleX: randomRange(0, Math.PI * 2),
        phaseScaleY: randomRange(0, Math.PI * 2),
        freqScaleX: randomRange(0.27, 0.49),
        freqScaleY: randomRange(0.23, 0.44),
      }));
    };

    let width = window.innerWidth;
    let height = window.innerHeight;
    let orbs = createInitialOrbs(width, height);

    orbs.forEach((orb, idx) => applyOrbTransform(orbEls[idx], orb.x, orb.y, orb.rot, 1, 1));

    let rafId: number | null = null;
    let lastTime = performance.now();

    const tick = (now: number) => {
      if (motionQuery.matches) {
        rafId = null;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now / 1000;

      // Update random angular walks, speeds, and boundary steering
      for (let i = 0; i < orbs.length; i += 1) {
        const orb = orbs[i];

        orb.turnTimer -= dt;
        if (orb.turnTimer <= 0) {
          orb.targetAngularVel = randomRange(-0.95, 0.95);
          orb.turnTimer = randomRange(0.5, 2.1);
        }

        orb.speedTimer -= dt;
        if (orb.speedTimer <= 0) {
          orb.targetSpeed = randomRange(36, 82);
          orb.speedTimer = randomRange(1.8, 4.8);
        }

        orb.angularVel += (orb.targetAngularVel - orb.angularVel) * Math.min(1, dt * 1.4);
        orb.speed += (orb.targetSpeed - orb.speed) * Math.min(1, dt * 0.9);
        orb.angle = wrapAngle(orb.angle + orb.angularVel * dt);

        // Softly bend trajectory back toward interior when approaching edges
        const marginX = width * 0.1;
        const marginY = height * 0.1;
        let steerX = 0;
        let steerY = 0;
        if (orb.x < marginX) steerX += (marginX - orb.x) / Math.max(marginX, 1);
        if (orb.x > width - marginX) steerX -= (orb.x - (width - marginX)) / Math.max(marginX, 1);
        if (orb.y < marginY) steerY += (marginY - orb.y) / Math.max(marginY, 1);
        if (orb.y > height - marginY) steerY -= (orb.y - (height - marginY)) / Math.max(marginY, 1);

        if (steerX !== 0 || steerY !== 0) {
          const desiredAngle = Math.atan2(
            steerY + randomRange(-0.25, 0.25),
            steerX + randomRange(-0.25, 0.25),
          );
          const diff = wrapAngle(desiredAngle - orb.angle);
          const strength = Math.min(2.2, Math.hypot(steerX, steerY) * 1.8);
          orb.angle = wrapAngle(orb.angle + diff * Math.min(1, dt * strength));
        }

        // Gentle orb-to-orb tangential swirl so they curve organically around each other
        for (let j = 0; j < orbs.length; j += 1) {
          if (i === j) continue;
          const other = orbs[j];
          const dx = orb.x - other.x;
          const dy = orb.y - other.y;
          const dist = Math.hypot(dx, dy);
          const comfort = Math.min(width, height) * 0.26;
          if (dist > 1 && dist < comfort) {
            const push = (1 - dist / comfort) * 0.9;
            // Combine outward separation + slight orbital swirl
            const awayAngle = Math.atan2(dy, dx) + 0.55;
            const diff = wrapAngle(awayAngle - orb.angle);
            orb.angle = wrapAngle(orb.angle + diff * Math.min(1, dt * push));
          }
        }

        // Multi-octave irrational-ratio harmonic curl for non-repeating micro-motion
        const curlX =
          Math.sin(t * 0.43 + orb.phaseX) * 14 +
          Math.cos(t * 0.79 + orb.phaseY) * 8;
        const curlY =
          Math.cos(t * 0.39 + orb.phaseY) * 14 +
          Math.sin(t * 0.71 + orb.phaseX) * 8;

        const vx = Math.cos(orb.angle) * orb.speed + curlX;
        const vy = Math.sin(orb.angle) * orb.speed + curlY;

        orb.x += vx * dt;
        orb.y += vy * dt;

        // Hard safety clamp well outside viewport only if window resizes sharply
        orb.x = Math.max(-width * 0.15, Math.min(width * 1.15, orb.x));
        orb.y = Math.max(-height * 0.15, Math.min(height * 1.15, orb.y));

        // Subtle organic shape breathing (non-uniform scaleX/scaleY + slow drift rotation)
        orb.rot = (orb.rot + orb.rotSpeed * dt) % 360;
        const sx =
          1 +
          0.12 * Math.sin(t * orb.freqScaleX + orb.phaseScaleX) +
          0.05 * Math.cos(t * 0.67 + orb.phaseX);
        const sy =
          1 +
          0.12 * Math.cos(t * orb.freqScaleY + orb.phaseScaleY) +
          0.05 * Math.sin(t * 0.59 + orb.phaseY);

        applyOrbTransform(orbEls[i], orb.x, orb.y, orb.rot, sx, sy);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startIfAllowed = () => {
      if (!motionQuery.matches && rafId === null) {
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleResize = () => {
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      if (width > 0 && height > 0) {
        const sx = nextWidth / width;
        const sy = nextHeight / height;
        orbs.forEach((orb, idx) => {
          orb.x *= sx;
          orb.y *= sy;
          applyOrbTransform(orbEls[idx], orb.x, orb.y, orb.rot, 1, 1);
        });
      }
      width = nextWidth;
      height = nextHeight;
    };

    const handleMotionChange = () => {
      if (motionQuery.matches) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        orbs = createInitialOrbs(width, height);
        orbs.forEach((orb, idx) => applyOrbTransform(orbEls[idx], orb.x, orb.y, 0, 1, 1));
      } else {
        startIfAllowed();
      }
    };

    startIfAllowed();
    window.addEventListener('resize', handleResize, { passive: true });
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('resize', handleResize);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 overflow-hidden pointer-events-none z-0 select-none"
    >
      <div ref={blueRef} className="ambient-orb ambient-orb-blue" />
      <div ref={purpleRef} className="ambient-orb ambient-orb-purple" />
      <div ref={cyanRef} className="ambient-orb ambient-orb-cyan" />
    </div>
  );
}
