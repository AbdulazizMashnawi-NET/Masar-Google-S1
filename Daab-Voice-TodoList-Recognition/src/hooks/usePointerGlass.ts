import { useEffect } from 'react';

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const smoothstep = (t: number) => t * t * (3 - 2 * t);

function resetButtonVars(el: HTMLElement | null) {
  if (!el) return;
  el.style.removeProperty('--btn-tx');
  el.style.removeProperty('--btn-ty');
  el.removeAttribute('data-pointer-active');
}

function resetGlassVars(el: HTMLElement | null) {
  if (!el) return;
  el.removeAttribute('data-glass-active');
}

function clearHeadlineWordVars(el: HTMLElement | null) {
  if (!el) return;
  const words = el.querySelectorAll<HTMLElement>('.interactive-word');
  words.forEach((word) => {
    word.style.removeProperty('--word-prox');
    word.style.removeProperty('--word-tx');
    word.style.removeProperty('--word-ty');
    word.style.removeProperty('--word-scale');
  });
}

export function usePointerGlass() {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let activeButton: HTMLElement | null = null;
    let activeGlass: HTMLElement | null = null;
    let rafId: number | null = null;
    let latestEvent: PointerEvent | null = null;

    // Smooth headline orb state (slow natural bloom on enter & slow in-place fade on exit)
    let headlineEl: HTMLElement | null = null;
    let headlineActive = false;
    let hlX = 0;
    let hlY = 0;
    let hlTargetX = 0;
    let hlTargetY = 0;
    let hlOpacity = 0;
    let hlScale = 0.72;
    let hlRafId: number | null = null;
    let hlLastTime = 0;

    const applyHeadlineOrb = (el: HTMLElement) => {
      el.style.setProperty('--hl-px', `${hlX.toFixed(1)}px`);
      el.style.setProperty('--hl-py', `${hlY.toFixed(1)}px`);
      el.style.setProperty('--hl-opacity', hlOpacity.toFixed(3));
      el.style.setProperty('--hl-scale', hlScale.toFixed(4));
    };

    const tickHeadline = (now: number) => {
      if (!headlineEl || !headlineEl.isConnected || motionQuery.matches) {
        hlRafId = null;
        return;
      }

      const step = Math.min((now - hlLastTime) / 16.667, 3);
      hlLastTime = now;

      if (headlineActive) {
        // Silky cursor inertia + slow organic bloom-in (~550ms)
        const posAlpha = 1 - Math.pow(1 - 0.14, step);
        const inAlpha = 1 - Math.pow(1 - 0.055, step);
        hlX += (hlTargetX - hlX) * posAlpha;
        hlY += (hlTargetY - hlY) * posAlpha;
        hlOpacity += (1 - hlOpacity) * inAlpha;
        hlScale += (1 - hlScale) * inAlpha;

        applyHeadlineOrb(headlineEl);
        hlRafId = window.requestAnimationFrame(tickHeadline);
      } else {
        // Slow natural fade-out right where the cursor exited (~800ms, never snaps to center)
        const outAlpha = 1 - Math.pow(1 - 0.038, step);
        hlOpacity += (0 - hlOpacity) * outAlpha;
        hlScale += (0.84 - hlScale) * outAlpha;

        if (hlOpacity <= 0.004) {
          hlOpacity = 0;
          hlScale = 0.72;
          headlineEl.style.removeProperty('--hl-opacity');
          headlineEl.style.removeProperty('--hl-scale');
          headlineEl = null;
          hlRafId = null;
          return;
        }

        applyHeadlineOrb(headlineEl);
        hlRafId = window.requestAnimationFrame(tickHeadline);
      }
    };

    const ensureHeadlineLoop = () => {
      if (hlRafId === null) {
        hlLastTime = performance.now();
        hlRafId = window.requestAnimationFrame(tickHeadline);
      }
    };

    const applyUpdate = () => {
      rafId = null;
      const e = latestEvent;
      if (!e || motionQuery.matches || e.pointerType === 'touch') {
        return;
      }

      const target = e.target instanceof Element ? e.target : null;
      const nextButton = target?.closest('button:not(:disabled)') as HTMLElement | null;
      const nextGlass = target?.closest('.liquid-glass') as HTMLElement | null;

      if (activeButton && activeButton !== nextButton) {
        resetButtonVars(activeButton);
      }
      activeButton = nextButton;

      if (activeGlass && activeGlass !== nextGlass) {
        resetGlassVars(activeGlass);
      }
      activeGlass = nextGlass;

      if (activeButton) {
        const rect = activeButton.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const dx = e.clientX - (rect.left + rect.width / 2);
          const dy = e.clientY - (rect.top + rect.height / 2);
          const nx = clamp(dx / (rect.width / 2), -1, 1);
          const ny = clamp(dy / (rect.height / 2), -1, 1);
          const maxShiftX = rect.width < 64 ? 1.5 : 2.5;
          const maxShiftY = rect.height < 64 ? 1.5 : 2;

          activeButton.style.setProperty('--btn-tx', `${(nx * maxShiftX).toFixed(2)}px`);
          activeButton.style.setProperty('--btn-ty', `${(ny * maxShiftY).toFixed(2)}px`);
          activeButton.style.setProperty('--btn-px', `${dx.toFixed(1)}px`);
          activeButton.style.setProperty('--btn-py', `${dy.toFixed(1)}px`);
          activeButton.setAttribute('data-pointer-active', 'true');
        }
      }

      if (activeGlass) {
        const rect = activeGlass.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const dx = e.clientX - (rect.left + rect.width / 2);
          const dy = e.clientY - (rect.top + rect.height / 2);

          activeGlass.style.setProperty('--glass-px', `${dx.toFixed(1)}px`);
          activeGlass.style.setProperty('--glass-py', `${dy.toFixed(1)}px`);
          activeGlass.setAttribute('data-glass-active', 'true');
        }
      }

      const headline = document.querySelector<HTMLElement>('[data-interactive-headline="true"]');
      if (headline) {
        const hRect = headline.getBoundingClientRect();
        const pad = 16;
        const isNearHeadline =
          e.clientX >= hRect.left - pad &&
          e.clientX <= hRect.right + pad &&
          e.clientY >= hRect.top - pad &&
          e.clientY <= hRect.bottom + pad;

        if (isNearHeadline && hRect.width > 0 && hRect.height > 0) {
          const dx = e.clientX - (hRect.left + hRect.width / 2);
          const dy = e.clientY - (hRect.top + hRect.height / 2);

          if (!headlineActive && hlOpacity < 0.02) {
            hlX = dx;
            hlY = dy;
            hlScale = 0.72;
          }
          headlineEl = headline;
          headlineActive = true;
          hlTargetX = dx;
          hlTargetY = dy;
          ensureHeadlineLoop();

          const words = headline.querySelectorAll<HTMLElement>('.interactive-word');
          const radius = 155;
          words.forEach((word) => {
            const wRect = word.getBoundingClientRect();
            const wcx = wRect.left + wRect.width / 2;
            const wcy = wRect.top + wRect.height / 2;
            const dist = Math.hypot(e.clientX - wcx, e.clientY - wcy);
            const raw = clamp(1 - dist / radius, 0, 1);
            const prox = smoothstep(raw);

            if (prox > 0.005) {
              const pullX = clamp((e.clientX - wcx) * 0.045, -3.5, 3.5) * prox;
              const liftY = -4.5 * prox;
              const scale = 1 + 0.055 * prox;
              word.style.setProperty('--word-prox', prox.toFixed(3));
              word.style.setProperty('--word-tx', `${pullX.toFixed(2)}px`);
              word.style.setProperty('--word-ty', `${liftY.toFixed(2)}px`);
              word.style.setProperty('--word-scale', scale.toFixed(4));
            } else {
              word.style.removeProperty('--word-prox');
              word.style.removeProperty('--word-tx');
              word.style.removeProperty('--word-ty');
              word.style.removeProperty('--word-scale');
            }
          });
        } else if (headlineActive) {
          headlineActive = false;
          hlTargetX = hlX;
          hlTargetY = hlY;
          clearHeadlineWordVars(headline);
          ensureHeadlineLoop();
        }
      } else if (headlineActive) {
        headlineActive = false;
        clearHeadlineWordVars(headlineEl);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || motionQuery.matches) return;
      latestEvent = e;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(applyUpdate);
      }
    };

    const clearAll = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      latestEvent = null;
      resetButtonVars(activeButton);
      resetGlassVars(activeGlass);
      activeButton = null;
      activeGlass = null;

      if (headlineActive && headlineEl) {
        headlineActive = false;
        hlTargetX = hlX;
        hlTargetY = hlY;
        clearHeadlineWordVars(headlineEl);
        ensureHeadlineLoop();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || motionQuery.matches) return;
      const target = e.target instanceof Element ? e.target : null;
      const btn = target?.closest('button:not(:disabled)') as HTMLElement | null;
      if (btn) {
        const rect = btn.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const dx = e.clientX - (rect.left + rect.width / 2);
          const dy = e.clientY - (rect.top + rect.height / 2);
          btn.style.setProperty('--btn-px', `${dx.toFixed(1)}px`);
          btn.style.setProperty('--btn-py', `${dy.toFixed(1)}px`);
          btn.setAttribute('data-pointer-active', 'true');
        }
      }
    };

    const handleMotionChange = () => {
      if (motionQuery.matches) {
        if (hlRafId !== null) {
          window.cancelAnimationFrame(hlRafId);
          hlRafId = null;
        }
        headlineActive = false;
        hlOpacity = 0;
        clearHeadlineWordVars(headlineEl);
        if (headlineEl) {
          headlineEl.style.removeProperty('--hl-opacity');
          headlineEl.style.removeProperty('--hl-scale');
        }
        headlineEl = null;
        clearAll();
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('blur', clearAll);
    document.addEventListener('mouseleave', clearAll);
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      if (hlRafId !== null) {
        window.cancelAnimationFrame(hlRafId);
      }
      clearHeadlineWordVars(headlineEl);
      clearAll();
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('blur', clearAll);
      document.removeEventListener('mouseleave', clearAll);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);
}
