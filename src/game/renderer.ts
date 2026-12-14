import {
  PLANT_SPECIES,
  getGrowthStage,
  isMoistureComfortable,
  isPlantInIdealLight,
} from './simulation';
import type { GameSnapshot, PotState, WeatherMood } from './types';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ConservatoryLayout {
  width: number;
  height: number;
  isCompact: boolean;
  windowRect: Rect;
  sunSillRect: Rect;
  shadeShelfRect: Rect;
  potSlots: Rect[];
  catRect: Rect;
  teaRect: Rect;
}

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: 'water' | 'pollen' | 'steam' | 'dust' | 'heart';
}

export interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
  alpha: number;
}

export interface GlassStreak {
  x: number;
  y: number;
  speed: number;
  radius: number;
  alpha: number;
}

export class ParticlePool {
  public readonly items: Particle[];
  private cursor = 0;

  constructor(capacity = 180) {
    this.items = Array.from({ length: capacity }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 2,
      color: '#ffffff',
      kind: 'dust' as const,
    }));
  }

  public spawn(
    x: number,
    y: number,
    vx: number,
    vy: number,
    maxLife: number,
    size: number,
    color: string,
    kind: Particle['kind']
  ): void {
    const p = this.items[this.cursor];
    this.cursor = (this.cursor + 1) % this.items.length;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.life = 0;
    p.maxLife = maxLife;
    p.size = size;
    p.color = color;
    p.kind = kind;
  }

  public update(dt: number): void {
    for (let i = 0; i < this.items.length; i++) {
      const p = this.items[i];
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }
      if (p.kind === 'water') {
        p.vy += 260 * dt;
      } else if (p.kind === 'pollen' || p.kind === 'steam') {
        p.vx += Math.sin(p.life * 4 + i) * 12 * dt;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
  }
}

export function computeConservatoryLayout(
  width: number,
  height: number
): ConservatoryLayout {
  const isCompact = width < 820;

  // Safe framing between top HUD (~78px) and bottom dock (~124px)
  const topSafe = isCompact ? 116 : 86;
  const bottomSafe = isCompact ? 148 : 132;
  const usableH = Math.max(260, height - topSafe - bottomSafe);
  const usableW = Math.max(300, width - (isCompact ? 24 : 96));
  const centerX = width / 2;

  const windowW = Math.min(1080, usableW);
  const windowH = Math.min(usableH * 0.94, isCompact ? 560 : 610);
  const windowX = centerX - windowW / 2;
  const windowY = topSafe + (usableH - windowH) * 0.45;
  const windowRect = { x: windowX, y: windowY, w: windowW, h: windowH };

  if (isCompact) {
    // Stacked Sunlit Sill (top 3) + Shaded Shelf (bottom 3)
    const shelfW = windowW - 24;
    const shelfX = centerX - shelfW / 2;
    const sunY = windowY + windowH * 0.44;
    const shadeY = windowY + windowH * 0.85;
    const sunSillRect = { x: shelfX, y: sunY, w: shelfW, h: 16 };
    const shadeShelfRect = { x: shelfX, y: shadeY, w: shelfW, h: 16 };

    const slotW = Math.min(88, (shelfW - 24) / 3);
    const slotH = Math.min(116, windowH * 0.34);
    const gap = (shelfW - slotW * 3) / 4;

    const potSlots: Rect[] = [];
    for (let i = 0; i < 3; i++) {
      potSlots.push({
        x: shelfX + gap + i * (slotW + gap),
        y: sunY - slotH + 4,
        w: slotW,
        h: slotH,
      });
    }
    for (let i = 0; i < 3; i++) {
      potSlots.push({
        x: shelfX + gap + i * (slotW + gap),
        y: shadeY - slotH + 4,
        w: slotW,
        h: slotH,
      });
    }

    const catRect = {
      x: shelfX + 10,
      y: sunY + 24,
      w: 64,
      h: 44,
    };
    const teaRect = {
      x: shelfX + shelfW - 56,
      y: sunY + 24,
      w: 46,
      h: 42,
    };

    return {
      width,
      height,
      isCompact,
      windowRect,
      sunSillRect,
      shadeShelfRect,
      potSlots,
      catRect,
      teaRect,
    };
  }

  // Desktop 1440px: Two generous side-by-side timber conservatory tables inside the grand window
  const leftW = windowW * 0.46;
  const rightW = windowW * 0.46;
  const sunSillRect = {
    x: windowX + 26,
    y: windowY + windowH * 0.66,
    w: leftW,
    h: 22,
  };
  const shadeShelfRect = {
    x: windowX + windowW - rightW - 26,
    y: windowY + windowH * 0.74,
    w: rightW,
    h: 22,
  };

  const slotW = Math.min(116, (leftW - 44) / 3);
  const slotH = Math.min(168, windowH * 0.42);
  const sunGap = (leftW - slotW * 3) / 4;
  const shadeGap = (rightW - slotW * 3) / 4;

  const potSlots: Rect[] = [];
  for (let i = 0; i < 3; i++) {
    potSlots.push({
      x: sunSillRect.x + sunGap + i * (slotW + sunGap),
      y: sunSillRect.y - slotH + 4,
      w: slotW,
      h: slotH,
    });
  }
  for (let i = 0; i < 3; i++) {
    potSlots.push({
      x: shadeShelfRect.x + shadeGap + i * (slotW + shadeGap),
      y: shadeShelfRect.y - slotH + 4,
      w: slotW,
      h: slotH,
    });
  }

  // Cozy props tucked cleanly on the lower conservatory bench edges
  const catRect = {
    x: sunSillRect.x + 12,
    y: sunSillRect.y + 32,
    w: 98,
    h: 66,
  };
  const teaRect = {
    x: shadeShelfRect.x + shadeShelfRect.w - 76,
    y: shadeShelfRect.y - 54,
    w: 58,
    h: 52,
  };

  return {
    width,
    height,
    isCompact,
    windowRect,
    sunSillRect,
    shadeShelfRect,
    potSlots,
    catRect,
    teaRect,
  };
}

const POT_PALETTES: Record<
  PotState['potStyle'],
  { body: string; rim: string; shade: string }
> = {
  terracotta: { body: '#A96649', rim: '#BE7A5B', shade: '#7E4730' },
  celadon: { body: '#6D9386', rim: '#84AB9D', shade: '#4D6D62' },
  ochre: { body: '#B5894B', rim: '#CA9F61', shade: '#8A6430' },
  slate: { body: '#586A70', rim: '#6F8289', shade: '#3E4C51' },
  cream: { body: '#CFC6B4', rim: '#E2DAC8', shade: '#A19784' },
  plum: { body: '#7C6270', rim: '#947888', shade: '#594450' },
};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

export class ConservatoryRenderer {
  private rainDrops: RainDrop[] = [];
  private glassStreaks: GlassStreak[] = [];
  private dustSeeded = false;
  private bgCacheCanvas: HTMLCanvasElement | null = null;
  private bgCacheKey = '';

  constructor() {
    for (let i = 0; i < 85; i++) {
      this.rainDrops.push({
        x: Math.random(),
        y: Math.random(),
        len: 12 + Math.random() * 18,
        speed: 0.45 + Math.random() * 0.45,
        alpha: 0.16 + Math.random() * 0.22,
      });
    }
    for (let i = 0; i < 28; i++) {
      this.glassStreaks.push({
        x: Math.random(),
        y: Math.random(),
        speed: 0.012 + Math.random() * 0.025,
        radius: 1.5 + Math.random() * 2.2,
        alpha: 0.22 + Math.random() * 0.25,
      });
    }
  }

  private ensureStaticLayer(
    layout: ConservatoryLayout,
    weather: WeatherMood
  ): HTMLCanvasElement | null {
    if (typeof document === 'undefined') return null;
    const key = `${layout.width}x${layout.height}:${weather}`;
    if (this.bgCacheCanvas && this.bgCacheKey === key) {
      return this.bgCacheCanvas;
    }

    const canvas = this.bgCacheCanvas ?? document.createElement('canvas');
    canvas.width = layout.width;
    canvas.height = layout.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const { width, height, windowRect } = layout;

    // 1. Conservatory Interior Wall (Deep Sage-Pine Timber)
    const wallGrad = ctx.createLinearGradient(0, 0, 0, height);
    wallGrad.addColorStop(0, '#121E1A');
    wallGrad.addColorStop(0.55, '#192923');
    wallGrad.addColorStop(1, '#101A17');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle vertical wainscoting timber lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
    ctx.lineWidth = 1;
    for (let x = 64; x < width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    // 2. Arched Window Sky & Treeline
    const archR = Math.min(48, windowRect.w * 0.08);
    ctx.save();
    drawRoundedRect(ctx, windowRect.x, windowRect.y, windowRect.w, windowRect.h, archR);
    ctx.clip();
    this.drawSkyAndOutside(ctx, windowRect, weather, 0);
    this.drawWindowMullions(ctx, windowRect);
    this.drawLightShafts(ctx, layout, weather, 0);
    ctx.restore();

    // Outer Window Timber Frame
    ctx.strokeStyle = '#2B241E';
    ctx.lineWidth = 10;
    drawRoundedRect(ctx, windowRect.x, windowRect.y, windowRect.w, windowRect.h, archR);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(239, 236, 228, 0.1)';
    ctx.lineWidth = 1.5;
    drawRoundedRect(
      ctx,
      windowRect.x + 5,
      windowRect.y + 5,
      windowRect.w - 10,
      windowRect.h - 10,
      Math.max(4, archR - 5)
    );
    ctx.stroke();

    // Timber Shelves (Sunlit Sill + Shaded Shelf)
    this.drawShelf(ctx, layout.sunSillRect, 'SUNLIT SILL', true);
    this.drawShelf(ctx, layout.shadeShelfRect, 'SHADED SHELF', false);

    this.bgCacheCanvas = canvas;
    this.bgCacheKey = key;
    return canvas;
  }

  public updateAmbience(
    dt: number,
    weather: WeatherMood,
    layout: ConservatoryLayout,
    pool: ParticlePool
  ): void {
    const rainFactor = weather === 'rain' ? 1 : weather === 'mist' ? 0.35 : 0;
    if (rainFactor > 0) {
      for (const drop of this.rainDrops) {
        drop.y += drop.speed * dt;
        drop.x -= drop.speed * 0.16 * dt;
        if (drop.y > 1.05) {
          drop.y = -0.08;
          drop.x = Math.random() * 1.15;
        }
      }
      for (const streak of this.glassStreaks) {
        streak.y += streak.speed * dt;
        if (streak.y > 1.02) {
          streak.y = 0.02;
          streak.x = Math.random();
        }
      }
    }

    if (!this.dustSeeded) {
      this.dustSeeded = true;
      for (let i = 0; i < 16; i++) {
        pool.spawn(
          layout.windowRect.x + Math.random() * layout.windowRect.w,
          layout.windowRect.y + Math.random() * layout.windowRect.h * 0.85,
          (Math.random() - 0.5) * 6,
          -3 - Math.random() * 5,
          4 + Math.random() * 5,
          1.2 + Math.random() * 1.5,
          '#F3DFB4',
          'dust'
        );
      }
    }

    if (Math.random() < dt * 2.4) {
      pool.spawn(
        layout.sunSillRect.x + Math.random() * layout.sunSillRect.w,
        layout.sunSillRect.y - 10 - Math.random() * 140,
        (Math.random() - 0.5) * 8,
        -4 - Math.random() * 6,
        3.5 + Math.random() * 3,
        1.2 + Math.random() * 1.4,
        weather === 'starlight' ? '#CBD8F0' : '#F4DDA8',
        'dust'
      );
    }

    if (Math.random() < dt * 3.5) {
      pool.spawn(
        layout.teaRect.x + layout.teaRect.w * 0.45 + (Math.random() - 0.5) * 8,
        layout.teaRect.y + 8,
        (Math.random() - 0.5) * 6,
        -14 - Math.random() * 10,
        1.8 + Math.random() * 1.1,
        3 + Math.random() * 3,
        'rgba(239, 236, 228, 0.35)',
        'steam'
      );
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    layout: ConservatoryLayout,
    state: GameSnapshot,
    timeSec: number,
    hoveredSlot: number | null,
    hoveredProp: 'cat' | 'tea' | null,
    pool: ParticlePool
  ): void {
    const { width, height, windowRect } = layout;

    const cachedBg = this.ensureStaticLayer(layout, state.weather);
    if (cachedBg) {
      ctx.drawImage(cachedBg, 0, 0, width, height);
    }

    // Dynamic window-clipped rain & swaying lanterns/vines
    ctx.save();
    const archR = Math.min(48, windowRect.w * 0.08);
    drawRoundedRect(ctx, windowRect.x, windowRect.y, windowRect.w, windowRect.h, archR);
    ctx.clip();

    if (state.weather === 'rain' || state.weather === 'mist') {
      this.drawRainAndGlass(ctx, windowRect, state.weather);
    }
    this.drawLanternsAndVines(ctx, layout, state.weather, timeSec);
    ctx.restore();

    // Cozy Ambient Props (Miso the Cat & Steaming Teacup)
    this.drawCat(ctx, layout.catRect, timeSec, hoveredProp === 'cat', state.elapsedSec - state.lastCatPetSec < 2.2);
    this.drawTeacup(ctx, layout.teaRect, hoveredProp === 'tea');

    // 9. Potted Plants in Slots 0..5
    for (let i = 0; i < state.pots.length; i++) {
      const pot = state.pots[i];
      const slotRect = layout.potSlots[i];
      const isHovered = hoveredSlot === i;
      const isMovingSource = state.movingFromSlot === i;
      this.drawPotAndPlant(
        ctx,
        pot,
        slotRect,
        timeSec,
        isHovered,
        isMovingSource,
        state.phase === 'playing'
      );
    }

    // 10. Pooled Particles (Water, Pollen, Steam, Dust, Hearts)
    this.drawParticles(ctx, pool);
  }

  private drawSkyAndOutside(
    ctx: CanvasRenderingContext2D,
    win: Rect,
    weather: WeatherMood,
    timeSec: number
  ): void {
    const sky = ctx.createLinearGradient(0, win.y, 0, win.y + win.h);
    if (weather === 'rain') {
      sky.addColorStop(0, '#1D2C35');
      sky.addColorStop(0.55, '#2B4049');
      sky.addColorStop(1, '#203234');
    } else if (weather === 'golden') {
      sky.addColorStop(0, '#3C4757');
      sky.addColorStop(0.45, '#8A6756');
      sky.addColorStop(0.85, '#C98F5D');
      sky.addColorStop(1, '#4C4A3F');
    } else if (weather === 'mist') {
      sky.addColorStop(0, '#2B3F3D');
      sky.addColorStop(0.6, '#4B6762');
      sky.addColorStop(1, '#2E423E');
    } else {
      // starlight
      sky.addColorStop(0, '#0D1524');
      sky.addColorStop(0.65, '#19263B');
      sky.addColorStop(1, '#142029');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(win.x, win.y, win.w, win.h);

    if (weather === 'starlight') {
      // Twinkling stars & crescent moon
      for (let i = 0; i < 28; i++) {
        const sx = win.x + ((i * 137) % 100) / 100 * win.w;
        const sy = win.y + ((i * 73) % 55) / 100 * win.h;
        const twinkle = 0.35 + 0.55 * Math.abs(Math.sin(timeSec * 1.2 + i * 1.7));
        ctx.fillStyle = `rgba(242, 238, 222, ${twinkle.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (i % 3 === 0 ? 1.8 : 1.1), 0, Math.PI * 2);
        ctx.fill();
      }
      // Crescent moon
      const mx = win.x + win.w * 0.2;
      const my = win.y + win.h * 0.2;
      ctx.fillStyle = '#F2E7C9';
      ctx.beginPath();
      ctx.arc(mx, my, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111A2B';
      ctx.beginPath();
      ctx.arc(mx + 8, my - 4, 18, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Soft drifting clouds
      ctx.fillStyle =
        weather === 'golden'
          ? 'rgba(249, 214, 173, 0.16)'
          : 'rgba(218, 232, 230, 0.08)';
      for (let i = 0; i < 4; i++) {
        const cx =
          win.x +
          (((i * 0.28 + timeSec * 0.008) % 1.2) - 0.1) * win.w;
        const cy = win.y + win.h * (0.16 + (i % 2) * 0.12);
        ctx.beginPath();
        ctx.ellipse(cx, cy, 85, 24, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 42, cy - 8, 55, 20, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Distant garden treeline silhouettes swaying softly outside glass
    const hillColor =
      weather === 'starlight'
        ? '#0E191B'
        : weather === 'golden'
        ? '#2C3730'
        : '#182825';
    ctx.fillStyle = hillColor;
    ctx.beginPath();
    ctx.moveTo(win.x, win.y + win.h);
    const trees = 14;
    for (let i = 0; i <= trees; i++) {
      const tx = win.x + (i / trees) * win.w;
      const sway = Math.sin(timeSec * 0.9 + i) * 3;
      const peak =
        win.y +
        win.h * (0.72 + Math.sin(i * 1.9) * 0.05) +
        (i % 2 === 0 ? -18 : 6);
      ctx.quadraticCurveTo(tx + sway, peak, tx + win.w / trees, win.y + win.h * 0.8);
    }
    ctx.lineTo(win.x + win.w, win.y + win.h);
    ctx.closePath();
    ctx.fill();
  }

  private drawRainAndGlass(
    ctx: CanvasRenderingContext2D,
    win: Rect,
    weather: WeatherMood
  ): void {
    const mult = weather === 'rain' ? 1 : 0.3;
    ctx.strokeStyle = `rgba(214, 234, 240, ${0.32 * mult})`;
    ctx.lineWidth = 1.2;
    for (const d of this.rainDrops) {
      const x = win.x + d.x * win.w;
      const y = win.y + d.y * win.h;
      ctx.globalAlpha = d.alpha * mult;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - d.len * 0.18, y + d.len);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    if (weather === 'rain') {
      for (const s of this.glassStreaks) {
        const x = win.x + s.x * win.w;
        const y = win.y + s.y * win.h;
        ctx.fillStyle = `rgba(235, 246, 250, ${s.alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawWindowMullions(ctx: CanvasRenderingContext2D, win: Rect): void {
    ctx.strokeStyle = 'rgba(34, 29, 25, 0.85)';
    ctx.lineWidth = 5;
    const cols = 4;
    for (let c = 1; c < cols; c++) {
      const x = win.x + (c / cols) * win.w;
      ctx.beginPath();
      ctx.moveTo(x, win.y);
      ctx.lineTo(x, win.y + win.h);
      ctx.stroke();
    }
    const rows = 2;
    for (let r = 1; r <= rows; r++) {
      const y = win.y + (r / (rows + 1)) * win.h;
      ctx.beginPath();
      ctx.moveTo(win.x, y);
      ctx.lineTo(win.x + win.w, y);
      ctx.stroke();
    }
  }

  private drawLightShafts(
    ctx: CanvasRenderingContext2D,
    layout: ConservatoryLayout,
    weather: WeatherMood,
    timeSec: number
  ): void {
    const sill = layout.sunSillRect;
    const pulse = 0.88 + 0.12 * Math.sin(timeSec * 0.6);
    const alpha =
      weather === 'golden'
        ? 0.22 * pulse
        : weather === 'mist'
        ? 0.13 * pulse
        : weather === 'rain'
        ? 0.08 * pulse
        : 0.09 * pulse;

    const beamColor =
      weather === 'starlight'
        ? `rgba(186, 208, 245, ${alpha})`
        : `rgba(247, 217, 152, ${alpha})`;

    ctx.save();
    const grad = ctx.createLinearGradient(
      sill.x,
      layout.windowRect.y,
      sill.x + sill.w * 0.8,
      sill.y
    );
    grad.addColorStop(0, beamColor);
    grad.addColorStop(1, 'rgba(247, 217, 152, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(sill.x + sill.w * 0.1, layout.windowRect.y);
    ctx.lineTo(sill.x + sill.w * 0.95, layout.windowRect.y);
    ctx.lineTo(sill.x + sill.w * 1.05, sill.y + 10);
    ctx.lineTo(sill.x - 10, sill.y + 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private drawLanternsAndVines(
    ctx: CanvasRenderingContext2D,
    layout: ConservatoryLayout,
    weather: WeatherMood,
    timeSec: number
  ): void {
    const win = layout.windowRect;
    const count = layout.isCompact ? 4 : 6;
    const glowStrength = weather === 'starlight' ? 1.15 : weather === 'rain' ? 0.95 : 0.7;

    // Hanging string cord
    ctx.strokeStyle = 'rgba(28, 22, 18, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(win.x, win.y + 22);
    ctx.quadraticCurveTo(
      win.x + win.w * 0.5,
      win.y + 58,
      win.x + win.w,
      win.y + 24
    );
    ctx.stroke();

    for (let i = 1; i <= count; i++) {
      const t = i / (count + 1);
      const lx = win.x + t * win.w;
      const arcY = win.y + 23 + 4 * t * (1 - t) * 35;
      const sway = Math.sin(timeSec * 1.1 + i * 1.4) * 2.5;

      // Soft radial lantern glow (concentric translucent circles — zero gradient allocation)
      ctx.fillStyle = `rgba(244, 187, 92, ${(0.12 * glowStrength).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(lx + sway, arcY + 11, 32 * glowStrength, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(244, 187, 92, ${(0.24 * glowStrength).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(lx + sway, arcY + 11, 16 * glowStrength, 0, Math.PI * 2);
      ctx.fill();

      // Lantern cap & bulb
      ctx.fillStyle = '#332922';
      ctx.fillRect(lx + sway - 4, arcY, 8, 4);
      ctx.fillStyle = '#F6C873';
      ctx.beginPath();
      ctx.ellipse(lx + sway, arcY + 10, 6, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cascading ivy leaves over the shaded shelf side
    const shadeRight = layout.shadeShelfRect.x + layout.shadeShelfRect.w;
    const vineBaseX = layout.isCompact ? win.x + win.w * 0.72 : shadeRight - 36;
    for (let v = 0; v < 5; v++) {
      const vx = vineBaseX - v * 28;
      const len = 46 + (v % 3) * 22;
      ctx.strokeStyle = '#385C45';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(vx, win.y + 4);
      const swayEnd = Math.sin(timeSec * 0.8 + v) * 5;
      ctx.quadraticCurveTo(vx + 6, win.y + len * 0.5, vx + swayEnd, win.y + len);
      ctx.stroke();

      for (let l = 1; l <= 4; l++) {
        const lt = l / 4;
        const ly = win.y + lt * len;
        const lx = vx + swayEnd * lt + (l % 2 === 0 ? 5 : -5);
        ctx.fillStyle = l % 2 === 0 ? '#558462' : '#457152';
        ctx.beginPath();
        ctx.ellipse(lx, ly, 5.5, 3.2, l % 2 === 0 ? 0.5 : -0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawShelf(
    ctx: CanvasRenderingContext2D,
    rect: Rect,
    label: string,
    isSunlit: boolean
  ): void {
    // Drop shadow
    ctx.fillStyle = 'rgba(8, 12, 10, 0.45)';
    drawRoundedRect(ctx, rect.x + 4, rect.y + 6, rect.w, rect.h + 4, 6);
    ctx.fill();

    // Warm oiled cedar plank
    const wood = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
    if (isSunlit) {
      wood.addColorStop(0, '#8C5E3C');
      wood.addColorStop(1, '#5D3D26');
    } else {
      wood.addColorStop(0, '#6B4933');
      wood.addColorStop(1, '#483021');
    }
    ctx.fillStyle = wood;
    drawRoundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 5);
    ctx.fill();

    // Top bevel highlight
    ctx.fillStyle = isSunlit
      ? 'rgba(248, 217, 165, 0.28)'
      : 'rgba(200, 218, 210, 0.14)';
    ctx.fillRect(rect.x + 4, rect.y + 1, rect.w - 8, 2);

    // Subtle brass plaque engraved on shelf edge
    ctx.font = '600 9.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isSunlit
      ? 'rgba(247, 226, 186, 0.85)'
      : 'rgba(208, 224, 216, 0.78)';
    ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  }

  private drawCat(
    ctx: CanvasRenderingContext2D,
    rect: Rect,
    timeSec: number,
    hovered: boolean,
    justPetted: boolean
  ): void {
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h * 0.68;
    const breathe = Math.sin(timeSec * 1.8) * 1.4;

    ctx.save();
    if (hovered) {
      ctx.fillStyle = 'rgba(229, 169, 76, 0.16)';
      ctx.beginPath();
      ctx.ellipse(cx, cy + 2, rect.w * 0.54, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Knitted moss cushion
    ctx.fillStyle = '#3B5649';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8, rect.w * 0.46, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(239, 236, 228, 0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Curled cat body (warm cream & caramel patches)
    ctx.fillStyle = '#EDE3D2';
    ctx.beginPath();
    ctx.ellipse(cx - 2, cy - 2 + breathe * 0.4, rect.w * 0.34, 15 + breathe * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Calico caramel patch
    ctx.fillStyle = '#C9844E';
    ctx.beginPath();
    ctx.ellipse(cx - 10, cy - 5, 11, 8, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Tail curling gently
    const tailWag = Math.sin(timeSec * 2.1 + (justPetted ? 4 : 0)) * 4;
    ctx.strokeStyle = '#6B584B';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 16, cy + 4);
    ctx.quadraticCurveTo(cx + 34, cy - 4 + tailWag, cx + 26, cy - 12 + tailWag);
    ctx.stroke();

    // Cat head
    const hx = cx + 14;
    const hy = cy - 9;
    ctx.fillStyle = '#F2EAE0';
    ctx.beginPath();
    ctx.arc(hx, hy, 11, 0, Math.PI * 2);
    ctx.fill();

    // Ears
    ctx.fillStyle = '#C9844E';
    ctx.beginPath();
    ctx.moveTo(hx - 9, hy - 5);
    ctx.lineTo(hx - 11, hy - 16);
    ctx.lineTo(hx - 2, hy - 10);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#5B4D45';
    ctx.beginPath();
    ctx.moveTo(hx + 2, hy - 10);
    ctx.lineTo(hx + 9, hy - 16);
    ctx.lineTo(hx + 10, hy - 5);
    ctx.closePath();
    ctx.fill();

    // Happy closed sleeping eyes
    ctx.strokeStyle = '#3B302A';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(hx - 3, hy, 2.5, justPetted ? Math.PI : 0, justPetted ? 0 : Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(hx + 4, hy, 2.5, justPetted ? Math.PI : 0, justPetted ? 0 : Math.PI);
    ctx.stroke();

    ctx.restore();
  }

  private drawTeacup(
    ctx: CanvasRenderingContext2D,
    rect: Rect,
    hovered: boolean
  ): void {
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h * 0.72;

    ctx.save();
    if (hovered) {
      ctx.fillStyle = 'rgba(229, 169, 76, 0.18)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, 24, 18, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cork saucer
    ctx.fillStyle = '#9C734B';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 10, 19, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Handle
    ctx.strokeStyle = '#E6DFD1';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(cx + 12, cy - 1, 6, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();

    // Ceramic cup body
    ctx.fillStyle = '#E6DFD1';
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 11);
    ctx.lineTo(cx + 13, cy - 11);
    ctx.quadraticCurveTo(cx + 12, cy + 9, cx, cy + 9);
    ctx.quadraticCurveTo(cx - 12, cy + 9, cx - 13, cy - 11);
    ctx.closePath();
    ctx.fill();

    // Amber tea liquid inside
    ctx.fillStyle = '#B87836';
    ctx.beginPath();
    ctx.ellipse(cx, cy - 11, 12, 3.6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawPotAndPlant(
    ctx: CanvasRenderingContext2D,
    pot: PotState,
    rect: Rect,
    timeSec: number,
    isHovered: boolean,
    isMovingSource: boolean,
    isPlaying: boolean
  ): void {
    const cx = rect.x + rect.w / 2;
    const baseY = rect.y + rect.h;
    const potH = Math.min(48, rect.h * 0.34);
    const potTopW = Math.min(62, rect.w * 0.64);
    const potBotW = potTopW * 0.72;
    const potTopY = baseY - potH;
    const liftY = isMovingSource ? -12 : isHovered && isPlaying ? -3 : 0;

    ctx.save();
    ctx.translate(0, liftY);

    // Subtle selection / hover aura
    if (isMovingSource || (isHovered && isPlaying)) {
      ctx.strokeStyle = isMovingSource
        ? '#E5A94C'
        : 'rgba(239, 236, 228, 0.55)';
      ctx.lineWidth = isMovingSource ? 2.5 : 1.5;
      drawRoundedRect(
        ctx,
        cx - potTopW * 0.64,
        potTopY - 8,
        potTopW * 1.28,
        potH + 12,
        10
      );
      ctx.stroke();
    }

    // Pot shadow on shelf
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(cx, baseY + 1, potBotW * 0.62, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draw plant BEFORE rim front if needed, or emerging from soil inside rim
    const palette = POT_PALETTES[pot.potStyle];

    // Soil oval
    const moisture = pot.plant ? pot.plant.moisture : 0.45;
    const soilDarkness = Math.round(78 - moisture * 34);
    ctx.fillStyle = `rgb(${soilDarkness + 12}, ${soilDarkness}, ${soilDarkness - 10})`;
    ctx.beginPath();
    ctx.ellipse(cx, potTopY + 3, potTopW * 0.44, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draw botanical plant if present
    if (pot.plant) {
      this.drawBotanicalPlant(ctx, pot, cx, potTopY + 2, rect.h * 0.66, timeSec);
    } else if (isHovered && isPlaying) {
      // Subtle empty-pot seed invitation dot
      ctx.strokeStyle = 'rgba(239, 236, 228, 0.4)';
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.arc(cx, potTopY - 12, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Ceramic Pot Body
    const bodyGrad = ctx.createLinearGradient(cx - potTopW / 2, 0, cx + potTopW / 2, 0);
    bodyGrad.addColorStop(0, palette.rim);
    bodyGrad.addColorStop(0.6, palette.body);
    bodyGrad.addColorStop(1, palette.shade);
    ctx.fillStyle = bodyGrad;

    ctx.beginPath();
    ctx.moveTo(cx - potTopW * 0.48, potTopY + 4);
    ctx.lineTo(cx + potTopW * 0.48, potTopY + 4);
    ctx.lineTo(cx + potBotW * 0.5, baseY);
    ctx.lineTo(cx - potBotW * 0.5, baseY);
    ctx.closePath();
    ctx.fill();

    // Ceramic Pot Rim
    ctx.fillStyle = palette.rim;
    drawRoundedRect(ctx, cx - potTopW * 0.54, potTopY - 2, potTopW * 1.08, 9, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(cx - potTopW * 0.48, potTopY - 1, potTopW * 0.96, 2);

    ctx.restore();

    // Embedded Shelf Indicators (Moisture groove + Bloom Ready halo) — crisp, readable, non-pill
    if (pot.plant) {
      const spec = PLANT_SPECIES[pot.plant.speciesId];
      const barW = potBotW * 0.96;
      const barX = cx - barW / 2;
      const barY = baseY + 6;

      // Groove background
      ctx.fillStyle = 'rgba(15, 22, 19, 0.72)';
      drawRoundedRect(ctx, barX, barY, barW, 4.5, 2);
      ctx.fill();

      const comfortable = isMoistureComfortable(
        pot.plant.speciesId,
        pot.plant.moisture
      );
      ctx.fillStyle = comfortable ? '#7FB685' : '#E5A94C';
      drawRoundedRect(
        ctx,
        barX,
        barY,
        Math.max(4, barW * pot.plant.moisture),
        4.5,
        2
      );
      ctx.fill();

      // Growth / Bloom readiness ring
      if (pot.plant.progress >= 1) {
        const glowAlpha = 0.45 + 0.35 * Math.sin(timeSec * 3.5 + pot.slotIndex);
        ctx.strokeStyle = `rgba(229, 169, 76, ${glowAlpha.toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(cx, potTopY + 2, potTopW * 0.58, 9, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Small crisp "Ready" diamond marker above bloom
        ctx.fillStyle = '#E5A94C';
        const dy = potTopY - rect.h * 0.62 - 6 + Math.sin(timeSec * 3 + pot.slotIndex) * 3;
        ctx.beginPath();
        ctx.moveTo(cx, dy - 5);
        ctx.lineTo(cx + 4.5, dy);
        ctx.lineTo(cx, dy + 5);
        ctx.lineTo(cx - 4.5, dy);
        ctx.closePath();
        ctx.fill();
      } else {
        // Subtle ideal-light indicator dot next to moisture bar
        const ideal = isPlantInIdealLight(pot.plant.speciesId, pot.lightZone);
        ctx.fillStyle = ideal ? spec.accentColor : 'rgba(239,236,228,0.28)';
        ctx.beginPath();
        ctx.arc(barX + barW + 6, barY + 2.2, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  private drawBotanicalPlant(
    ctx: CanvasRenderingContext2D,
    pot: PotState,
    cx: number,
    soilY: number,
    maxHeight: number,
    timeSec: number
  ): void {
    const plant = pot.plant!;
    const spec = PLANT_SPECIES[plant.speciesId];
    const stage = getGrowthStage(plant.progress);
    const sway = Math.sin(timeSec * 1.4 + pot.slotIndex * 1.3) * (2 + plant.progress * 4);

    ctx.save();

    if (stage === 0) {
      // Seed & tiny emerging shoot
      ctx.fillStyle = '#D7C49E';
      ctx.beginPath();
      ctx.ellipse(cx, soilY - 2, 4, 3, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = spec.foliageColor;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, soilY - 2);
      ctx.quadraticCurveTo(cx + sway * 0.4, soilY - 12, cx + 2, soilY - 16);
      ctx.stroke();
      ctx.restore();
      return;
    }

    const stemH = maxHeight * (0.28 + plant.progress * 0.66);

    if (plant.speciesId === 'fern') {
      // Arching fern fronds
      const fronds = stage === 1 ? 3 : stage === 2 ? 5 : 7;
      for (let f = 0; f < fronds; f++) {
        const angle = ((f / (fronds - 1 || 1)) - 0.5) * 1.4;
        const fLen = stemH * (0.75 + (f % 2) * 0.25);
        const tipX = cx + Math.sin(angle) * fLen * 0.72 + sway;
        const tipY = soilY - Math.cos(angle * 0.65) * fLen;

        ctx.strokeStyle = spec.foliageColor;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(cx, soilY);
        ctx.quadraticCurveTo(
          cx + Math.sin(angle) * fLen * 0.35,
          soilY - fLen * 0.65,
          tipX,
          tipY
        );
        ctx.stroke();

        // Pinnae leaflets along frond
        const pairs = stage === 1 ? 3 : 6;
        for (let p = 1; p <= pairs; p++) {
          const t = p / (pairs + 1);
          const lx = cx + (tipX - cx) * t;
          const ly = soilY + (tipY - soilY) * t;
          const leafSize = (1 - t * 0.45) * (stage >= 3 ? 6.5 : 4.5);
          ctx.fillStyle = stage === 3 && p % 2 === 0 ? spec.petalColor : spec.foliageColor;
          ctx.beginPath();
          ctx.ellipse(lx - 4, ly, leafSize, 2.2, -0.4, 0, Math.PI * 2);
          ctx.ellipse(lx + 4, ly, leafSize, 2.2, 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      return;
    }

    if (plant.speciesId === 'succulent') {
      // Sculptural jade rosette
      const layers = stage === 1 ? 5 : stage === 2 ? 9 : 13;
      for (let i = 0; i < layers; i++) {
        const angle = (i / layers) * Math.PI * 2 + 0.3;
        const radius = (i < 5 ? 12 : 20) * (0.65 + plant.progress * 0.45);
        const lx = cx + Math.cos(angle) * radius * 0.7 + sway * 0.2;
        const ly = soilY - 12 - Math.sin(angle) * radius * 0.35;
        ctx.fillStyle = i % 2 === 0 ? spec.petalColor : spec.foliageColor;
        ctx.beginPath();
        ctx.ellipse(lx, ly, 9, 5.5, angle, 0, Math.PI * 2);
        ctx.fill();
        if (stage === 3) {
          ctx.fillStyle = spec.accentColor;
          ctx.beginPath();
          ctx.arc(lx + Math.cos(angle) * 5, ly + Math.sin(angle) * 3, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
      return;
    }

    // Stemmed flowering botanicals (Chamomile, Lavender, Poppy, Moonflower)
    const stems = stage === 1 ? 1 : stage === 2 ? 2 : 3;
    for (let s = 0; s < stems; s++) {
      const offset = stems === 1 ? 0 : (s - (stems - 1) / 2) * 14;
      const h = stemH * (s === 1 ? 1 : 0.84);
      const topX = cx + offset + sway * (0.8 + s * 0.15);
      const topY = soilY - h;

      ctx.strokeStyle = spec.foliageColor;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, soilY);
      ctx.quadraticCurveTo(cx + offset * 0.5, soilY - h * 0.5, topX, topY);
      ctx.stroke();

      // Side leaves
      ctx.fillStyle = spec.foliageColor;
      ctx.beginPath();
      ctx.ellipse(cx + offset * 0.4 - 6, soilY - h * 0.38, 7, 3, -0.5, 0, Math.PI * 2);
      ctx.ellipse(cx + offset * 0.6 + 6, soilY - h * 0.55, 7, 3, 0.5, 0, Math.PI * 2);
      ctx.fill();

      if (stage === 1) {
        // Sprout cotyledon pair
        ctx.beginPath();
        ctx.ellipse(topX - 5, topY, 6, 3.2, -0.4, 0, Math.PI * 2);
        ctx.ellipse(topX + 5, topY, 6, 3.2, 0.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (stage === 2) {
        // Closed bud
        ctx.fillStyle = spec.petalColor;
        ctx.beginPath();
        ctx.ellipse(topX, topY - 3, 5, 7, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Stage 3: Full Species-Specific Bloom!
        if (plant.speciesId === 'chamomile') {
          for (let p = 0; p < 8; p++) {
            const a = (p / 8) * Math.PI * 2 + timeSec * 0.15;
            ctx.fillStyle = spec.petalColor;
            ctx.beginPath();
            ctx.ellipse(
              topX + Math.cos(a) * 8,
              topY + Math.sin(a) * 8,
              5.5,
              3,
              a,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
          ctx.fillStyle = spec.accentColor;
          ctx.beginPath();
          ctx.arc(topX, topY, 4.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (plant.speciesId === 'lavender') {
          for (let b = 0; b < 6; b++) {
            const by = topY - 12 + b * 4.2;
            ctx.fillStyle = b % 2 === 0 ? spec.petalColor : spec.accentColor;
            ctx.beginPath();
            ctx.ellipse(topX - 3, by, 3.5, 2.5, -0.3, 0, Math.PI * 2);
            ctx.ellipse(topX + 3, by, 3.5, 2.5, 0.3, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (plant.speciesId === 'poppy') {
          for (let p = 0; p < 5; p++) {
            const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
            ctx.fillStyle = spec.petalColor;
            ctx.beginPath();
            ctx.arc(topX + Math.cos(a) * 6, topY + Math.sin(a) * 6, 6.5, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#33241F';
          ctx.beginPath();
          ctx.arc(topX, topY, 4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Moonflower: luminous star blossom
          ctx.fillStyle = 'rgba(195, 212, 245, 0.18)';
          ctx.beginPath();
          ctx.arc(topX, topY, 18, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = 'rgba(195, 212, 245, 0.25)';
          ctx.beginPath();
          ctx.arc(topX, topY, 10, 0, Math.PI * 2);
          ctx.fill();

          for (let p = 0; p < 5; p++) {
            const a = (p / 5) * Math.PI * 2;
            ctx.fillStyle = spec.petalColor;
            ctx.beginPath();
            ctx.ellipse(
              topX + Math.cos(a) * 8,
              topY + Math.sin(a) * 8,
              7,
              3.5,
              a,
              0,
              Math.PI * 2
            );
            ctx.fill();
          }
          ctx.fillStyle = spec.accentColor;
          ctx.beginPath();
          ctx.arc(topX, topY, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D, pool: ParticlePool): void {
    for (let i = 0; i < pool.items.length; i++) {
      const p = pool.items[i];
      if (!p.active) continue;
      const t = p.life / p.maxLife;
      const alpha = p.kind === 'dust' || p.kind === 'steam'
        ? Math.sin(t * Math.PI) * 0.65
        : 1 - t;

      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = p.color;

      if (p.kind === 'heart') {
        ctx.font = `${Math.round(p.size)}px "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('♪', p.x, p.y);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (p.kind === 'steam' ? 1 + t : 1), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
