import { useEffect, useRef, useState } from 'react';
import {
  ConservatoryRenderer,
  ParticlePool,
  computeConservatoryLayout,
  type ConservatoryLayout,
} from '../game/renderer';
import { PLANT_SPECIES } from '../game/simulation';
import type { ActionFeedback, GameSnapshot } from '../game/types';

interface ConservatoryCanvasProps {
  gameStateRef: React.MutableRefObject<GameSnapshot>;
  particlePoolRef: React.MutableRefObject<ParticlePool>;
  onStepSimulation: (dt: number) => void;
  onSlotClick: (slotIndex: number) => ActionFeedback;
  onCatClick: () => ActionFeedback;
  onTeaClick: () => ActionFeedback;
  uiSnapshot: GameSnapshot;
}

export function ConservatoryCanvas({
  gameStateRef,
  particlePoolRef,
  onStepSimulation,
  onSlotClick,
  onCatClick,
  onTeaClick,
  uiSnapshot,
}: ConservatoryCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<ConservatoryRenderer | null>(null);
  const hoveredSlotRef = useRef<number | null>(null);
  const hoveredPropRef = useRef<'cat' | 'tea' | null>(null);

  const stepRef = useRef(onStepSimulation);
  stepRef.current = onStepSimulation;

  const [layout, setLayout] = useState<ConservatoryLayout>(() =>
    computeConservatoryLayout(
      typeof window !== 'undefined' ? window.innerWidth : 1440,
      typeof window !== 'undefined' ? window.innerHeight : 900
    )
  );
  const layoutRef = useRef<ConservatoryLayout>(layout);
  layoutRef.current = layout;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    if (!rendererRef.current) {
      rendererRef.current = new ConservatoryRenderer();
    }

    const isHeadless = navigator.webdriver === true;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(320, Math.round(rect.width));
      const h = Math.max(320, Math.round(rect.height));
      const dpr = isHeadless ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      const nextLayout = computeConservatoryLayout(w, h);
      layoutRef.current = nextLayout;
      setLayout(nextLayout);
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    let rafId = 0;
    let timerId = 0;
    let disposed = false;
    let lastTime = performance.now();
    let worldClock = 0;

    const scheduleNext = () => {
      if (disposed) return;
      if (isHeadless) {
        timerId = window.setTimeout(() => {
          if (!disposed) rafId = requestAnimationFrame(frame);
        }, 120);
      } else {
        rafId = requestAnimationFrame(frame);
      }
    };

    const frame = (now: number) => {
      if (disposed) return;
      if (document.hidden) {
        lastTime = now;
        scheduleNext();
        return;
      }

      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.max(0, Math.min(rawDt, 0.05));
      worldClock += dt;

      const state = gameStateRef.current;
      if (state.phase === 'playing') {
        stepRef.current(dt);
      }

      const currentLayout = layoutRef.current;
      const pool = particlePoolRef.current;
      rendererRef.current!.updateAmbience(
        state.phase === 'paused' ? 0 : dt,
        state.weather,
        currentLayout,
        pool
      );
      if (state.phase !== 'paused') {
        pool.update(dt);
      }

      const ctx = canvas.getContext('2d');
      if (ctx) {
        const dpr = canvas.width / Math.max(1, currentLayout.width);
        ctx.save();
        ctx.scale(dpr, dpr);
        rendererRef.current!.render(
          ctx,
          currentLayout,
          gameStateRef.current,
          worldClock,
          hoveredSlotRef.current,
          hoveredPropRef.current,
          pool
        );
        ctx.restore();
      }

      scheduleNext();
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      ro.disconnect();
    };
  }, [gameStateRef, particlePoolRef]);

  const spawnBurstForAction = (
    feedback: ActionFeedback,
    rect: { x: number; y: number; w: number; h: number }
  ) => {
    const pool = particlePoolRef.current;
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h * 0.62;

    if (feedback.kind === 'water') {
      for (let i = 0; i < 16; i++) {
        pool.spawn(
          cx + (Math.random() - 0.5) * 26,
          cy - 28 + (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 70,
          -40 - Math.random() * 60,
          0.65 + Math.random() * 0.35,
          2.4 + Math.random() * 1.8,
          '#9AD1E5',
          'water'
        );
      }
    } else if (feedback.kind === 'plant') {
      for (let i = 0; i < 10; i++) {
        pool.spawn(
          cx + (Math.random() - 0.5) * 18,
          cy,
          (Math.random() - 0.5) * 50,
          -35 - Math.random() * 45,
          0.7 + Math.random() * 0.3,
          2.2,
          '#88C496',
          'pollen'
        );
      }
    } else if (
      feedback.kind === 'harvest' ||
      feedback.kind === 'order_complete' ||
      feedback.kind === 'season_complete'
    ) {
      const count = feedback.kind === 'harvest' ? 18 : 28;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const speed = 35 + Math.random() * 65;
        pool.spawn(
          cx,
          cy - 18,
          Math.cos(angle) * speed,
          Math.sin(angle) * speed - 25,
          0.9 + Math.random() * 0.5,
          2.8 + Math.random() * 1.5,
          i % 2 === 0 ? '#E5A94C' : '#F6F0DF',
          'pollen'
        );
      }
    } else if (feedback.kind === 'pet_cat') {
      for (let i = 0; i < 5; i++) {
        pool.spawn(
          cx + (Math.random() - 0.5) * 24,
          rect.y + 8,
          (Math.random() - 0.5) * 18,
          -28 - Math.random() * 20,
          1.2 + Math.random() * 0.4,
          14,
          '#E5A94C',
          'heart'
        );
      }
    } else if (feedback.kind === 'sip_tea') {
      for (let i = 0; i < 8; i++) {
        pool.spawn(
          cx + (Math.random() - 0.5) * 12,
          rect.y + 10,
          (Math.random() - 0.5) * 14,
          -24 - Math.random() * 18,
          1.4 + Math.random() * 0.5,
          4.5,
          'rgba(239, 236, 228, 0.65)',
          'steam'
        );
      }
    }
  };

  const isPlaying = uiSnapshot.phase === 'playing';

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 overflow-hidden select-none"
      data-testid="conservatory-stage"
    >
      <canvas
        ref={canvasRef}
        data-testid="conservatory-canvas"
        className="block w-full h-full"
      />

      {/* Accessible, screen-reader & Playwright-friendly interactive targets aligned to canvas props */}
      {isPlaying && (
        <div className="fixed inset-0 pointer-events-none z-10">
          {uiSnapshot.pots.map((pot, idx) => {
            const rect = layout.potSlots[idx];
            if (!rect) return null;
            const zoneLabel = pot.lightZone === 'sun' ? 'Sunlit Sill' : 'Shaded Shelf';
            const plantDesc = pot.plant
              ? `${PLANT_SPECIES[pot.plant.speciesId].name}, ${Math.round(
                  pot.plant.progress * 100
                )}% grown, ${Math.round(pot.plant.moisture * 100)}% moisture${
                  pot.plant.progress >= 1 ? ', ready to harvest' : ''
                }`
              : 'Empty pot';

            return (
              <button
                key={pot.slotIndex}
                type="button"
                data-testid={`pot-slot-${pot.slotIndex}`}
                aria-label={`Pot ${pot.slotIndex + 1} (${zoneLabel}): ${plantDesc}`}
                style={{
                  left: `${rect.x}px`,
                  top: `${rect.y}px`,
                  width: `${rect.w}px`,
                  height: `${rect.h}px`,
                }}
                onMouseEnter={() => {
                  hoveredSlotRef.current = pot.slotIndex;
                }}
                onMouseLeave={() => {
                  if (hoveredSlotRef.current === pot.slotIndex) {
                    hoveredSlotRef.current = null;
                  }
                }}
                onClick={(e) => {
                  e.currentTarget.blur();
                  const fb = onSlotClick(pot.slotIndex);
                  spawnBurstForAction(fb, rect);
                }}
                className="pointer-events-auto absolute rounded-xl bg-transparent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A94C]/80"
              />
            );
          })}

          <button
            type="button"
            data-testid="prop-cat"
            aria-label="Pet Miso the sleeping cat"
            style={{
              left: `${layout.catRect.x}px`,
              top: `${layout.catRect.y}px`,
              width: `${layout.catRect.w}px`,
              height: `${layout.catRect.h}px`,
            }}
            onMouseEnter={() => {
              hoveredPropRef.current = 'cat';
            }}
            onMouseLeave={() => {
              if (hoveredPropRef.current === 'cat') hoveredPropRef.current = null;
            }}
            onClick={(e) => {
              e.currentTarget.blur();
              const fb = onCatClick();
              spawnBurstForAction(fb, layout.catRect);
            }}
            className="pointer-events-auto absolute rounded-xl bg-transparent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A94C]/80"
          />

          <button
            type="button"
            data-testid="prop-tea"
            aria-label="Sip warm chamomile tea"
            style={{
              left: `${layout.teaRect.x}px`,
              top: `${layout.teaRect.y}px`,
              width: `${layout.teaRect.w}px`,
              height: `${layout.teaRect.h}px`,
            }}
            onMouseEnter={() => {
              hoveredPropRef.current = 'tea';
            }}
            onMouseLeave={() => {
              if (hoveredPropRef.current === 'tea') hoveredPropRef.current = null;
            }}
            onClick={(e) => {
              e.currentTarget.blur();
              const fb = onTeaClick();
              spawnBurstForAction(fb, layout.teaRect);
            }}
            className="pointer-events-auto absolute rounded-xl bg-transparent cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A94C]/80"
          />
        </div>
      )}
    </div>
  );
}
