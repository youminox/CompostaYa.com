"use client";

import { useEffect, useRef } from "react";

interface Point {
  x: number;
  y: number;
}

const TIME_POINTS: Point[] = [
  { x: 0, y: 0 },
  { x: 0.5, y: 0.9 },
  { x: 1.4, y: 4.75 },
  { x: 2.1, y: 5.2 },
  { x: 2.9, y: 6.95 },
  { x: 3.6, y: 7.9 },
  { x: 4.2, y: 10.7 },
  { x: 4.6, y: 11.25 },
  { x: 5.25, y: 14.2 },
  { x: 6, y: 15 },
];

const ZOOM_POINTS: Point[] = [
  { x: 0, y: 0.62 },
  { x: 8.6, y: 0.62 },
  { x: 10.2, y: 0.34 },
  { x: 11.4, y: 0.34 },
  { x: 13.6, y: 0.72 },
  { x: 15, y: 0.72 },
];

const PAN_POINTS: Point[] = [
  { x: 0, y: 0.58 },
  { x: 2, y: 0.56 },
  { x: 4.2, y: 0.42 },
  { x: 5.6, y: 0.38 },
  { x: 7, y: 0.64 },
  { x: 8.6, y: 0.66 },
  { x: 10.2, y: 0.54 },
  { x: 11.4, y: 0.54 },
  { x: 13.6, y: 0.5 },
  { x: 15, y: 0.5 },
];

const OVERLAY_TIMINGS: Record<string, [number, number, number, number]> = {
  s0: [-1, -0.5, 0.3, 0.55],
  s1: [1.4, 1.65, 2.05, 2.25],
  s2: [2.85, 3.1, 3.55, 3.75],
  s3: [4.2, 4.32, 4.55, 4.68],
  s4: [5.15, 5.5, 9, 10],
};

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function seg(s: number, a: number, b: number): number {
  if (b === a) return s >= b ? 1 : 0;
  return clamp((s - a) / (b - a), 0, 1);
}

function easeOutCubic(k: number): number {
  const u = 1 - k;
  return 1 - u * u * u;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function buildHermite(pts: Point[]): (x: number) => number {
  const n = pts.length;
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    d.push((pts[i + 1].y - pts[i].y) / (pts[i + 1].x - pts[i].x));
  }
  const m: number[] = new Array(n).fill(0);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) {
      m[i] = 0;
    } else {
      m[i] = (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
    }
  }

  return (x: number) => {
    if (x <= pts[0].x) return pts[0].y;
    if (x >= pts[n - 1].x) return pts[n - 1].y;
    let i = 0;
    while (i < n - 2 && x > pts[i + 1].x) i++;
    const h = pts[i + 1].x - pts[i].x;
    const t = (x - pts[i].x) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * pts[i].y +
      (t3 - 2 * t2 + t) * h * m[i] +
      (-2 * t3 + 3 * t2) * pts[i + 1].y +
      (t3 - t2) * h * m[i + 1]
    );
  };
}

const evalFilmTime = buildHermite(TIME_POINTS);
const evalZoom = buildHermite(ZOOM_POINTS);
const evalPan = buildHermite(PAN_POINTS);

function rgbStr(c: [number, number, number], alpha = 1): string {
  const r = Math.round(c[0]);
  const g = Math.round(c[1]);
  const b = Math.round(c[2]);
  return alpha < 1 ? `rgba(${r},${g},${b},${alpha})` : `rgb(${r},${g},${b})`;
}

/**
 * Renders a 60fps tactile procedural Composting Cycle Scroll Film (0..15s):
 * - 0..4s: Warm organic hills & rolling red seed-sphere trailing a living thread
 * - 4..6.5s: Chlorophyll Green nitrogen wave with oxygen bubbles & leaf silhouettes
 * - 6.5..9.5s: Ochre dry leaves & shredded carbon dunes radiating 60°C thermophilic warmth
 * - 9.5..12s: Deep rich dark-humus macro close-up with healthy mycelium & red wigglers
 * - 12..15s: Pull-back reveal showing flourishing terrace planters & kitchen garden fed by humus
 */
function drawCompostFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  isPortrait: boolean
) {
  const pGreen = smoothstep(1.2, 4.5, t) * (1 - smoothstep(5.4, 7.0, t));
  const pOchre = smoothstep(5.3, 7.2, t) * (1 - smoothstep(8.2, 10.6, t));
  const pMacro = smoothstep(8.4, 10.7, t) * (1 - smoothstep(11.3, 13.6, t));
  const pReveal = smoothstep(11.4, 14.3, t);

  let skyTop: [number, number, number] = [232, 221, 214];
  let skyBot: [number, number, number] = [220, 206, 196];

  if (pGreen > 0.01) {
    skyTop = [lerp(skyTop[0], 216, pGreen), lerp(skyTop[1], 232, pGreen), lerp(skyTop[2], 220, pGreen)];
    skyBot = [lerp(skyBot[0], 188, pGreen), lerp(skyBot[1], 218, pGreen), lerp(skyBot[2], 196, pGreen)];
  }
  if (pOchre > 0.01) {
    skyTop = [lerp(skyTop[0], 240, pOchre), lerp(skyTop[1], 224, pOchre), lerp(skyTop[2], 198, pOchre)];
    skyBot = [lerp(skyBot[0], 224, pOchre), lerp(skyBot[1], 193, pOchre), lerp(skyBot[2], 145, pOchre)];
  }
  if (pMacro > 0.01) {
    skyTop = [lerp(skyTop[0], 34, pMacro), lerp(skyTop[1], 26, pMacro), lerp(skyTop[2], 22, pMacro)];
    skyBot = [lerp(skyBot[0], 20, pMacro), lerp(skyBot[1], 15, pMacro), lerp(skyBot[2], 12, pMacro)];
  }
  if (pReveal > 0.01) {
    skyTop = [lerp(skyTop[0], 234, pReveal), lerp(skyTop[1], 222, pReveal), lerp(skyTop[2], 213, pReveal)];
    skyBot = [lerp(skyBot[0], 224, pReveal), lerp(skyBot[1], 210, pReveal), lerp(skyBot[2], 199, pReveal)];
  }

  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  skyGrad.addColorStop(0, rgbStr(skyTop));
  skyGrad.addColorStop(1, rgbStr(skyBot));
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // Mobile framing follows Ravel zoom/pan curve anchored to bottom with soft sky blend
  ctx.save();
  let sceneW = w;
  let sceneH = h;
  let offsetX = 0;
  let offsetY = 0;

  if (isPortrait) {
    const z = evalZoom(t);
    const pan = evalPan(t);
    sceneW = w / z;
    sceneH = Math.min(h * 0.74, sceneW * 0.62);
    offsetX = clamp(w / 2 - pan * sceneW, w - sceneW, 0);
    offsetY = h - sceneH;
    ctx.translate(offsetX, offsetY);
  }

  const W = sceneW;
  const H = sceneH;

  // 1. Opening Organic Cream-Clay Hills (0..5.5s)
  const hillAlpha = 1 - smoothstep(4.2, 6.4, t);
  if (hillAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = hillAlpha;
    const shift = t * W * 0.06;

    // Back hill
    ctx.fillStyle = "#d5c4b7";
    ctx.beginPath();
    ctx.moveTo(-40, H);
    for (let x = -40; x <= W + 40; x += 28) {
      const y = H * 0.56 + Math.sin((x + shift * 0.5) * 0.0045) * H * 0.08 + Math.cos(x * 0.002) * H * 0.04;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W + 40, H);
    ctx.closePath();
    ctx.fill();

    // Front textured organic compost mound
    const moundGrad = ctx.createLinearGradient(0, H * 0.5, 0, H);
    moundGrad.addColorStop(0, "#c8b3a2");
    moundGrad.addColorStop(1, "#9c7e67");
    ctx.fillStyle = moundGrad;
    ctx.beginPath();
    ctx.moveTo(-40, H);
    for (let x = -40; x <= W + 40; x += 24) {
      const y = H * 0.67 + Math.sin((x + shift) * 0.006 + 0.8) * H * 0.065;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W + 40, H);
    ctx.closePath();
    ctx.fill();

    // Organic knitted contour ribs
    ctx.strokeStyle = "rgba(122, 74, 0, 0.16)";
    ctx.lineWidth = 2;
    for (let row = 0; row < 5; row++) {
      ctx.beginPath();
      for (let x = -20; x <= W + 20; x += 28) {
        const y = H * (0.71 + row * 0.06) + Math.sin((x + shift) * 0.006 + row * 0.5) * H * 0.04;
        if (x === -20) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Green Nitrogen Wave (1.4..7.2s)
  if (pGreen > 0.01) {
    ctx.save();
    ctx.globalAlpha = pGreen;
    const waveShift = (t - 1.5) * W * 0.11;

    // Deep forest wave
    const g1 = ctx.createLinearGradient(0, H * 0.35, 0, H);
    g1.addColorStop(0, "#14532d");
    g1.addColorStop(0.55, "#1f6f43");
    g1.addColorStop(1, "#0f3d21");
    ctx.fillStyle = g1;
    ctx.beginPath();
    ctx.moveTo(-40, H);
    for (let x = -40; x <= W + 40; x += 22) {
      const crest = Math.sin((x - waveShift) * 0.0052) * H * 0.14 + Math.cos((x + waveShift * 0.4) * 0.009) * H * 0.04;
      ctx.lineTo(x, H * 0.57 + crest);
    }
    ctx.lineTo(W + 40, H);
    ctx.closePath();
    ctx.fill();

    // Lighter chlorophyll foam wave
    ctx.fillStyle = "rgba(134, 197, 136, 0.32)";
    ctx.beginPath();
    ctx.moveTo(-40, H);
    for (let x = -40; x <= W + 40; x += 22) {
      const crest = Math.sin((x - waveShift * 1.25 + 120) * 0.006) * H * 0.09;
      ctx.lineTo(x, H * 0.72 + crest);
    }
    ctx.lineTo(W + 40, H);
    ctx.closePath();
    ctx.fill();

    // Floating oxygen & fresh leaf flecks
    for (let i = 0; i < 18; i++) {
      const px = ((i * 137 + waveShift * 0.65) % (W + 80)) - 40;
      const py = H * 0.32 + Math.sin(i * 1.9 + t * 1.5) * H * 0.18 + (i % 4) * 24;
      const r = 5 + (i % 5) * 2.5;
      ctx.fillStyle = i % 2 === 0 ? "rgba(236, 224, 216, 0.55)" : "rgba(74, 158, 99, 0.65)";
      ctx.beginPath();
      ctx.ellipse(px, py, r * 1.4, r * 0.85, (i * 0.7 + t) * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 3. Ochre Carbon Dunes & Thermophilic Heat Waves (5.2..10.6s)
  if (pOchre > 0.01) {
    ctx.save();
    ctx.globalAlpha = pOchre;
    const duneShift = (t - 5.2) * W * 0.09;

    const d1 = ctx.createLinearGradient(0, H * 0.4, 0, H);
    d1.addColorStop(0, "#c89643");
    d1.addColorStop(0.5, "#9c6216");
    d1.addColorStop(1, "#5c3608");
    ctx.fillStyle = d1;
    ctx.beginPath();
    ctx.moveTo(-40, H);
    for (let x = -40; x <= W + 40; x += 24) {
      const y = H * 0.54 + Math.sin((x + duneShift) * 0.0042) * H * 0.12;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W + 40, H);
    ctx.closePath();
    ctx.fill();

    // Foreground warm carbon ridge
    ctx.fillStyle = "#7a4a00";
    ctx.beginPath();
    ctx.moveTo(-40, H);
    for (let x = -40; x <= W + 40; x += 24) {
      const y = H * 0.71 + Math.cos((x + duneShift * 1.3) * 0.0055) * H * 0.08;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W + 40, H);
    ctx.closePath();
    ctx.fill();

    // Thermophilic rising heat wisps (60°C)
    ctx.strokeStyle = "rgba(236, 224, 216, 0.35)";
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 7; i++) {
      const bx = W * (0.18 + i * 0.11);
      ctx.beginPath();
      for (let step = 0; step <= 12; step++) {
        const yy = H * 0.68 - step * H * 0.032;
        const xx = bx + Math.sin(step * 0.7 + t * 2.5 + i) * 14;
        if (step === 0) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4. Deep Humus Macro Texture ("Espera." beat: 8.5..13.5s)
  if (pMacro > 0.01) {
    ctx.save();
    ctx.globalAlpha = pMacro;

    // Rich dark humus soil granules
    for (let i = 0; i < 90; i++) {
      const gx = ((i * 193.7) % W);
      const gy = ((i * 97.3) % H);
      const gr = 12 + (i % 7) * 9;
      ctx.fillStyle =
        i % 3 === 0
          ? "rgba(62, 42, 28, 0.85)"
          : i % 3 === 1
          ? "rgba(42, 29, 20, 0.9)"
          : "rgba(92, 64, 40, 0.55)";
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Golden-white actinomycete / mycelium threads
    ctx.strokeStyle = "rgba(236, 224, 216, 0.28)";
    ctx.lineWidth = 1.6;
    for (let k = 0; k < 14; k++) {
      const sx = (k / 14) * W;
      const sy = H * (0.25 + (k % 5) * 0.14);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.bezierCurveTo(
        sx + 60,
        sy - 40,
        sx + 110,
        sy + 50,
        sx + 170,
        sy - 12
      );
      ctx.stroke();
    }

    // Vibrant green sprout emerging from dark humus center-left
    const sproutScale = smoothstep(9.2, 11.2, t);
    if (sproutScale > 0.01) {
      ctx.save();
      ctx.translate(W * 0.34, H * 0.62);
      ctx.scale(sproutScale, sproutScale);
      ctx.strokeStyle = "#52b788";
      ctx.lineWidth = 5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0, 70);
      ctx.quadraticCurveTo(-8, 10, 0, -48);
      ctx.stroke();

      ctx.fillStyle = "#40916c";
      ctx.beginPath();
      ctx.ellipse(-30, -34, 34, 16, -0.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#74c69d";
      ctx.beginPath();
      ctx.ellipse(28, -46, 32, 15, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // 5. Final Reveal: Stacked Organic Layers Inside a Modern Home Planter / Urban Garden (11.5..15s)
  if (pReveal > 0.01) {
    ctx.save();
    ctx.globalAlpha = pReveal;

    const cardW = Math.min(W * 0.44, 520);
    const cardH = Math.min(H * 0.56, 400);
    const cx = W * 0.5;
    const cy = H * 0.57;
    const left = cx - cardW / 2;
    const top = cy - cardH / 2;

    // Soft studio shadow
    ctx.fillStyle = "rgba(16, 13, 12, 0.12)";
    ctx.beginPath();
    ctx.ellipse(cx, top + cardH + 22, cardW * 0.48, 20, 0, 0, Math.PI * 2);
    ctx.fill();

    // Terracotta / ceramic urban planter housing the 3 layers (Humus -> Carbon -> Green)
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(left, top, cardW, cardH, 34);
    ctx.clip();

    // Layer 1: Dark Humus base
    ctx.fillStyle = "#2b1d14";
    ctx.fillRect(left, top + cardH * 0.62, cardW, cardH * 0.38);

    // Layer 2: Ochre Carbon middle band
    ctx.fillStyle = "#9c6216";
    ctx.fillRect(left, top + cardH * 0.34, cardW, cardH * 0.3);

    // Layer 3: Chlorophyll Green lush canopy top
    ctx.fillStyle = "#14532d";
    ctx.fillRect(left, top, cardW, cardH * 0.36);

    // Wavy organic seam lines between layers
    ctx.fillStyle = "#9c6216";
    ctx.beginPath();
    ctx.moveTo(left, top + cardH * 0.36);
    for (let x = left; x <= left + cardW + 20; x += 20) {
      ctx.lineTo(x, top + cardH * 0.35 + Math.sin(x * 0.03) * 10);
    }
    ctx.lineTo(left + cardW, top + cardH * 0.5);
    ctx.lineTo(left, top + cardH * 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#2b1d14";
    ctx.beginPath();
    ctx.moveTo(left, top + cardH * 0.64);
    for (let x = left; x <= left + cardW + 20; x += 20) {
      ctx.lineTo(x, top + cardH * 0.63 + Math.cos(x * 0.032) * 10);
    }
    ctx.lineTo(left + cardW, top + cardH);
    ctx.lineTo(left, top + cardH);
    ctx.closePath();
    ctx.fill();

    // Lush botanical leaves rising from the top of the strata
    for (let i = 0; i < 9; i++) {
      const lx = left + cardW * (0.14 + i * 0.09);
      const ly = top + cardH * (0.18 + (i % 3) * 0.05);
      ctx.fillStyle = i % 2 === 0 ? "#40916c" : "#74c69d";
      ctx.beginPath();
      ctx.ellipse(lx, ly, 26, 13, (i - 4) * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }

    // Living red thread sweeping across the planter
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(left - 10, top + cardH * 0.28);
    ctx.bezierCurveTo(
      left + cardW * 0.32,
      top + cardH * 0.72,
      left + cardW * 0.68,
      top + cardH * 0.18,
      left + cardW + 10,
      top + cardH * 0.62
    );
    ctx.stroke();

    ctx.restore();

    // Subtle crisp frame around reveal card
    ctx.strokeStyle = "rgba(16, 13, 12, 0.16)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(left, top, cardW, cardH, 34);
    ctx.stroke();
    ctx.restore();
  }

  // 6. The Rolling Red Organic Sphere + Trailing Living Thread across scenes (0..11.2s)
  const ballAlpha = 1 - smoothstep(10.6, 12.2, t);
  if (ballAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = ballAlpha;
    const p = clamp(t / 11.2, 0, 1);
    const bx = W * lerp(0.56, 0.78, Math.sin(p * Math.PI * 0.85)) + Math.sin(t * 0.9) * W * 0.14;
    const by = H * (0.58 - Math.abs(Math.sin(t * 0.85)) * 0.2 + p * 0.06);
    const br = Math.min(W, H) * lerp(0.085, 0.045, p);

    // Trailing crimson thread
    ctx.strokeStyle = "#c8101a";
    ctx.lineWidth = Math.max(4, W * 0.0045);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-20, H * 0.76);
    ctx.bezierCurveTo(W * 0.22, H * 0.85, bx - W * 0.24, by + H * 0.18, bx, by);
    ctx.stroke();

    // Shadow under sphere
    ctx.fillStyle = "rgba(16, 13, 12, 0.16)";
    ctx.beginPath();
    ctx.ellipse(bx, by + br * 1.05, br * 0.85, br * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rotating sphere body
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(t * 2.1);

    const sphereGrad = ctx.createRadialGradient(-br * 0.3, -br * 0.3, br * 0.1, 0, 0, br);
    sphereGrad.addColorStop(0, "#e32630");
    sphereGrad.addColorStop(0.75, "#c8101a");
    sphereGrad.addColorStop(1, "#7d070d");
    ctx.fillStyle = sphereGrad;
    ctx.beginPath();
    ctx.arc(0, 0, br, 0, Math.PI * 2);
    ctx.fill();

    // Five organic dark-red meridian fibers (signature Ravel yarn/seed motif)
    ctx.strokeStyle = "#7d070d";
    ctx.lineWidth = Math.max(1.5, br * 0.055);
    for (let k = -2; k <= 2; k++) {
      ctx.beginPath();
      ctx.arc(k * br * 0.22, 0, br * 0.92, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  ctx.restore();

  // Soft sky blend at top 13% of mobile scene so there is no hard horizontal edge
  if (isPortrait) {
    const blendH = sceneH * 0.14;
    const edgeGrad = ctx.createLinearGradient(0, offsetY, 0, offsetY + blendH);
    edgeGrad.addColorStop(0, rgbStr(skyBot, 1));
    edgeGrad.addColorStop(1, rgbStr(skyBot, 0));
    ctx.fillStyle = edgeGrad;
    ctx.fillRect(0, offsetY - 2, w, blendH + 4);
  }
}

export default function RavelCompostScrollFilm() {
  const topRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const ballRef = useRef<HTMLDivElement | null>(null);
  const s0Ref = useRef<HTMLDivElement | null>(null);
  const s1Ref = useRef<HTMLDivElement | null>(null);
  const s2Ref = useRef<HTMLDivElement | null>(null);
  const s3Ref = useRef<HTMLDivElement | null>(null);
  const s4Ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const topEl = topRef.current;
    if (!canvas || !topEl) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const overlays: { key: string; el: HTMLDivElement | null }[] = [
      { key: "s0", el: s0Ref.current },
      { key: "s1", el: s1Ref.current },
      { key: "s2", el: s2Ref.current },
      { key: "s3", el: s3Ref.current },
      { key: "s4", el: s4Ref.current },
    ];

    let stageH = window.innerHeight || 800;
    let cssW = window.innerWidth || 1200;
    let isPortrait = cssW <= 760 || stageH > cssW;
    let s = 0;
    let lastDrawnS = -999;
    let lastTs = performance.now();
    let rafId = 0;

    const layout = () => {
      stageH = window.innerHeight || 800;
      cssW = window.innerWidth || 1200;
      isPortrait = cssW <= 760 || stageH > cssW;
      const dpr = Math.min(window.devicePixelRatio || 1, isPortrait ? 2 : 1.5);
      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(stageH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lastDrawnS = -999;
    };

    const updateOverlays = (currS: number) => {
      for (const { key, el } of overlays) {
        if (!el) continue;
        const [inFrom, inTo, outFrom, outTo] = OVERLAY_TIMINGS[key];
        const active = currS >= inFrom - 0.05 && currS <= outTo + 0.05;
        el.style.visibility = active ? "visible" : "hidden";
        if (!active) continue;

        const spans = el.querySelectorAll<HTMLElement>(".ln > span");
        spans.forEach((span, idx) => {
          const gap = (inTo - inFrom) * 0.18 * idx;
          const a = easeOutCubic(seg(currS, inFrom + gap, inTo + gap));
          const b = seg(currS, outFrom, outTo);
          const yPct = (1 - a - b * b) * 112;
          span.style.transform = `translateY(${yPct.toFixed(2)}%)`;
        });

        const fades = el.querySelectorAll<HTMLElement>(".fade-ctl");
        fades.forEach((f) => {
          const a = easeOutCubic(seg(currS, inFrom + 0.12, inTo + 0.12));
          const b = seg(currS, outFrom, outTo);
          f.style.opacity = String(clamp(a * (1 - b), 0, 1));
        });
      }
    };

    const updateRail = (currS: number) => {
      const rail = railRef.current;
      const ball = ballRef.current;
      if (!rail || !ball) return;
      const p = clamp(currS / 6, 0, 1);
      const railH = rail.clientHeight || stageH * 0.34;
      ball.style.transform = `translateY(${(p * railH).toFixed(1)}px) rotate(${(p * 900).toFixed(1)}deg)`;
      rail.style.opacity = currS > 6.3 ? "0" : "1";
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const goal = window.scrollY / Math.max(1, stageH);
      if (prefersReduced) {
        s = goal;
      } else {
        const diff = goal - s;
        if (Math.abs(diff) < 0.0003) {
          s = goal;
        } else {
          s += diff * (1 - Math.exp(-dt / 0.1));
        }
      }

      if (Math.abs(s - lastDrawnS) > 0.0001) {
        if (s <= 7.1) {
          const clampedS = clamp(s, 0, 6);
          const filmT = prefersReduced
            ? clampedS < 0.9
              ? 0
              : clampedS < 2.5
              ? 5.0
              : clampedS < 4.0
              ? 7.4
              : clampedS < 5.0
              ? 11.0
              : 15.0
            : evalFilmTime(clampedS);

          drawCompostFrame(ctx, cssW, stageH, filmT, isPortrait);
          updateOverlays(s);
        }
        updateRail(s);
        lastDrawnS = s;
      }

      rafId = requestAnimationFrame(tick);
    };

    layout();
    window.addEventListener("resize", layout);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => layout()).catch(() => {});
    }
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", layout);
    };
  }, []);

  return (
    <>
      {/* Fixed Right Progress Rail with Rolling Organic Sphere */}
      <div ref={railRef} className="rail" aria-hidden="true">
        <div className="rail-line" />
        <div ref={ballRef} className="rail-ball">
          <svg viewBox="0 0 24 24" width="22" height="22">
            <circle cx="12" cy="12" r="10.5" fill="#c8101a" />
            <path
              d="M5 7C9 9 15 9 19 7M3.5 11.5C8.5 13 15.5 13 20.5 11.5M4.5 16C9 15 15 15 19.5 16M9 3C8 9 8 15 9 21M15 3C16 9 16 15 15 21"
              fill="none"
              stroke="#7d070d"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
          </svg>
        </div>
      </div>

      {/* Pinned 700svh Scroll Film Container */}
      <div id="top" ref={topRef}>
        <div className="stage">
          <canvas
            id="film"
            ref={canvasRef}
            role="img"
            aria-label="Secuencia visual del ciclo del compostaje doméstico: materia orgánica verde, carbono marrón, calor termófilo y humus maduro para el huerto"
          />

          {/* s0: Opening Headline */}
          <div
            id="s0"
            ref={s0Ref}
            className="say"
          >
            <div className="absolute left-[var(--pad)] top-[14%] max-md:left-5 max-md:right-10 max-md:top-[92px] max-w-4xl">
              <h1
                className="ravel-h text-[#100d0c]"
                style={{ fontSize: "clamp(46px, 7.1vw, 130px)" }}
              >
                <span className="ln">
                  <span>Todo empieza</span>
                </span>
                <span className="ln">
                  <span>con una cáscara.</span>
                </span>
              </h1>
              <p className="sub mt-[0.9em] max-w-xl text-[#100d0c]">
                <span className="ln">
                  <span>Compostaje doméstico real para pisos, terrazas y jardines.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s1: Green Nitrogen Beat */}
          <div id="s1" ref={s1Ref} className="say">
            <div className="absolute left-[44%] top-[33%] max-md:left-5 max-md:right-10 max-md:top-[92px]">
              <h2 className="ravel-h big text-[#14532d]">
                <span className="ln">
                  <span>Verde.</span>
                </span>
              </h2>
              <p className="sub text-[#100d0c]">
                <span className="ln">
                  <span>Nitrógeno fresco, humedad justa y oxígeno sin olor.</span>
                </span>
              </p>
              <div className="fade-ctl mt-2">
                <a href="#calculadora" className="more text-[#100d0c]">
                  Calcular mi compostadora
                </a>
              </div>
            </div>
          </div>

          {/* s2: Ochre Carbon Beat */}
          <div id="s2" ref={s2Ref} className="say">
            <div className="absolute left-[var(--pad)] top-[13%] max-md:left-5 max-md:right-10 max-md:top-[92px]">
              <h2 className="ravel-h big text-[#7a4a00]">
                <span className="ln">
                  <span>Marrón.</span>
                </span>
              </h2>
              <p className="sub text-[#100d0c]">
                <span className="ln">
                  <span>Hojas secas, cartón triturado y calor vivo a 60 °C.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s3: Dark Humus Macro Beat */}
          <div id="s3" ref={s3Ref} className="say">
            <div className="absolute left-[60%] top-[58%] max-md:left-[48%] max-md:top-[52%]">
              <p
                className="ravel-h text-white"
                style={{ fontSize: "clamp(34px, 4.6vw, 84px)" }}
              >
                <span className="ln">
                  <span>Espera.</span>
                </span>
              </p>
            </div>
          </div>

          {/* s4: Final Reveal */}
          <div id="s4" ref={s4Ref} className="say">
            <h2
              className="ravel-h absolute left-[var(--pad)] right-[calc(var(--pad)+36px)] top-[11%] flex justify-between text-[#100d0c] max-md:left-5 max-md:right-5 max-md:top-[92px] max-md:flex-col"
              style={{ fontSize: "clamp(54px, 10.8vw, 196px)" }}
            >
              <span className="ln">
                <span>Un</span>
              </span>
              <span className="ln">
                <span>ciclo.</span>
              </span>
            </h2>

            <p className="sub absolute bottom-9 left-[var(--pad)] max-w-[13em] text-[#100d0c] max-md:bottom-auto max-md:left-5 max-md:top-[calc(110px+min(44vw,260px))]">
              <span className="ln">
                <span>De tus restos diarios al mejor abono vivo en casa.</span>
              </span>
            </p>

            <div className="fade-ctl absolute bottom-8 right-[calc(var(--pad)+36px)] max-md:bottom-auto max-md:left-5 max-md:right-auto max-md:top-[calc(190px+min(44vw,260px))]">
              <a href="#calculadora" className="btn">
                Dimensionar mi equipo
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
