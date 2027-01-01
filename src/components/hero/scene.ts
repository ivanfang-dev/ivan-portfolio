import { LAND, TUTORS, type Point } from './singapore';

/*
 * The hero's drawing: 400 dots that start as Ivan's name, land as LionCity's
 * tutors on a map of Singapore, and replay one real request. `draw` is a pure
 * function of scroll progress apart from the cursor springs, so any frame can
 * also be rendered on its own for reduced motion.
 */

const COUNT = 400; // LionCity has 400+ tutors
const INK = '#000';
const ORANGE = '#eb711d'; // LionCity's orange. Only ever a family being helped.
const ORANGE_TEXT = '#b84d08'; // the same hue, dark enough to read on white
const LAND_GREY = '#b9bec6';
const FONT = "'Hanken Grotesk Variable', -apple-system, sans-serif";

/* The request: Primary 1 English, Punggol, June 2026. Minutes come from the first
   replay in LionCity's matchReplays.js. */
const PIN: Point = [65.2, 14];
interface Asked {
  at: Point;
  yes?: number;
  side?: 'left' | 'right' | 'below';
}
const ASKED: Asked[] = [
  { at: [64, 13] }, { at: [65, 12] }, { at: [66, 13] }, { at: [67, 13] },
  { at: [69, 13], yes: 34, side: 'right' }, { at: [69, 15] }, { at: [67, 15] }, { at: [64, 15] },
  { at: [62, 14] }, { at: [60, 15], yes: 26, side: 'left' }, { at: [58, 17] }, { at: [61, 17] },
  { at: [64, 19], yes: 38, side: 'below' }, { at: [66, 19] },
];
const FAMILIES = 100;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const ramp = (v: number, a: number, b: number) => clamp01((v - a) / (b - a));
const smooth = (x: number) => x * x * (3 - 2 * x);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* [scroll progress, minutes]. The clock runs at an uneven speed so each yes gets
   about the same amount of scrolling, however close together they really came. */
const CLOCK: Point[] = [[0.42, 0], [0.45, 1], [0.5, 26], [0.56, 34], [0.62, 38], [0.68, 45]];

/** Minutes on the clock at scroll progress p. */
export const minutesAt = (p: number) => {
  const next = CLOCK.findIndex(([at]) => p < at);
  if (next === 0) return 0;
  if (next < 0) return CLOCK[CLOCK.length - 1][1];
  const [p0, m0] = CLOCK[next - 1];
  const [p1, m1] = CLOCK[next];
  return mix(m0, m1, ramp(p, p0, p1));
};

export const captionAt = (minutes: number) => {
  if (minutes >= 44.99) return 'The parent gets three tutors to choose from.';
  if (minutes >= 38) return 'Three say yes.';
  if (minutes >= 34) return 'Two say yes.';
  if (minutes >= 26) return 'One says yes.';
  if (minutes >= 1) return 'We message 14 tutors nearby.';
  return 'A parent asks for an English tutor.';
};

export const formatMinutes = (m: number) => `${Math.floor(m + 0.01)} min`;

interface Dot {
  map: Point;
  name: Point;
  asked?: Asked;
  family: boolean;
  delay: number;
  angle: number;
  spread: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
}

function makeDots(): Dot[] {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const key = (p: Point) => p.join();
  const taken = new Set(ASKED.map((a) => key(a.at)));
  const others = TUTORS.filter((p) => !taken.has(key(p)))
    .map((p) => ({ p, order: random() }))
    .sort((a, b) => a.order - b.order)
    .map(({ p }) => p)
    .slice(0, COUNT - ASKED.length);
  others.forEach((p) => taken.add(key(p)));
  // LionCity's map has 378 tutor dots. Fill up to 400 from spare land.
  for (let i = 0; others.length < COUNT - ASKED.length; i += 61) {
    const p = LAND[i % LAND.length];
    if (taken.has(key(p))) continue;
    taken.add(key(p));
    others.push(p);
  }
  return [...ASKED.map((a) => a.at), ...others].map((map, i) => ({
    map,
    name: [0, 0],
    asked: ASKED[i],
    family: i >= ASKED.length && i < ASKED.length + FAMILIES,
    delay: random(),
    angle: random() * Math.PI * 2,
    spread: random(),
    ox: 0,
    oy: 0,
    vx: 0,
    vy: 0,
  }));
}

export interface DrawState {
  /** Scroll progress through the hero, 0 to 1. */
  progress: number;
  /** Seconds since the hero appeared. */
  time: number;
  /** Seconds since the last frame. */
  dt: number;
  pointer: { x: number; y: number } | null;
}

export function createScene(canvas: HTMLCanvasElement, { still = false } = {}) {
  const g = canvas.getContext('2d')!;
  const solid = document.createElement('canvas');
  const sg = solid.getContext('2d')!;
  const dots = makeDots();
  let W = 0;
  let H = 0;
  let wide = true;
  let spacing = 10;
  let writeName: (ctx: CanvasRenderingContext2D) => void = () => {};

  function resize(width: number, height: number) {
    W = width;
    H = height;
    wide = W > 800;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (const [c, ctx] of [[canvas, g], [solid, sg]] as const) {
      c.width = Math.round(W * dpr);
      c.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Set the name as large as the column allows, then find the grid that fills it with 400 dots.
    const probe = document.createElement('canvas');
    probe.width = Math.ceil(W);
    probe.height = Math.ceil(H);
    const pg = probe.getContext('2d', { willReadFrequently: true })!;
    const margin = Math.max(24, (W - 1120) / 2);
    const lines = wide ? ['Ivan Fang'] : ['Ivan', 'Fang'];
    pg.font = `600 100px ${FONT}`;
    const widest = Math.max(...lines.map((l) => pg.measureText(l).width - 4 * l.length));
    // On short phones, shrink the name to fit between the navbar and the text at 52%.
    const tallest = wide ? H * 0.36 : Math.min(H * 0.2, (H * 0.52 - 92) / 1.92);
    const size = Math.min((100 * (W - 2 * margin)) / widest, tallest, wide ? 230 : 155);
    const lineHeight = size * 0.98;
    const baseline = Math.max(
      H * (wide ? 0.43 : 0.29) + size * 0.33 - ((lines.length - 1) * lineHeight) / 2,
      80 + size * 0.72,
    );
    writeName = (ctx) => {
      ctx.font = `600 ${size}px ${FONT}`;
      let y = baseline;
      for (const line of lines) {
        // Tracked in by hand: canvas letterSpacing isn't in every browser.
        const x = margin - size * 0.05;
        for (const [i, ch] of [...line].entries()) {
          ctx.fillText(ch, x + ctx.measureText(line.slice(0, i)).width - i * size * 0.04, y);
        }
        y += lineHeight;
      }
    };
    writeName(pg);
    const pixels = pg.getImageData(0, 0, probe.width, probe.height).data;
    let spots: Point[] = [];
    for (spacing = 3; spacing < 40; spacing += 0.2) {
      spots = [];
      for (let y = 0; y < H; y += spacing)
        for (let x = 0; x < W; x += spacing)
          if (pixels[(Math.floor(y) * probe.width + Math.floor(x)) * 4 + 3] > 200) spots.push([x, y]);
      if (spots.length <= COUNT) break;
    }
    const found = spots.length || 1;
    while (spots.length < COUNT) spots.push([...(spots[(spots.length * 37) % found] ?? [W / 2, H / 2])]);
    // Roughly left to right on both sides, so the name opens out instead of crossing itself.
    spots.sort((a, b) => a[0] - b[0]);
    [...dots]
      .sort((a, b) => a.map[0] + a.spread * 50 - (b.map[0] + b.spread * 50))
      .forEach((d, i) => (d.name = spots[i]));
  }

  /** The whole island, then in on Punggol, then back out. */
  function cameraAt(p: number) {
    // Keep the whole island between the navbar and the closing text, even on a phone held sideways.
    const textTop = H * 0.92 - 130;
    const farUnit = Math.min((W * (wide ? 0.84 : 0.94)) / 104, Math.min(H * 0.56, textTop - 72) / 49);
    const nearUnit = wide ? Math.min((W * 0.6) / 22, (H * 0.8) / 16) : (W * 0.92) / 22;
    const far = { x: W / 2 - 52 * farUnit, y: Math.min(H * (wide ? 0.4 : 0.36), textTop - 24.5 * farUnit) - 24.5 * farUnit };
    const near = { x: W * (wide ? 0.67 : 0.5) - 64.5 * nearUnit, y: H * (wide ? 0.5 : 0.34) - 15.3 * nearUnit };
    const zoom = smooth(ramp(p, 0.31, 0.41)) * (1 - smooth(ramp(p, 0.73, 0.85)));
    const unit = farUnit * (nearUnit / farUnit) ** zoom;
    const k = (unit - farUnit) / (nearUnit - farUnit || 1);
    return { unit, x: mix(far.x, near.x, k), y: mix(far.y, near.y, k), zoom };
  }

  const circle = (x: number, y: number, r: number) => {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
  };

  function drawTimeLabel(text: string, x: number, y: number, side: Asked['side']) {
    g.font = `600 15px ${FONT}`;
    g.textBaseline = 'middle';
    const w = g.measureText(text).width;
    const left = side === 'left' ? x - w - 14 : side === 'right' ? x + 14 : x - w / 2;
    const mid = side === 'below' ? y + 25 : y;
    g.fillStyle = '#fff';
    g.fillRect(left - 3, mid - 10, w + 6, 20);
    g.fillStyle = ORANGE_TEXT;
    g.fillText(text, left, mid);
    g.textBaseline = 'alphabetic';
  }

  function draw({ progress: p, time, dt, pointer }: DrawState) {
    const cam = cameraAt(p);
    const at = (q: Point): Point => [cam.x + q[0] * cam.unit, cam.y + q[1] * cam.unit];
    const minutes = minutesAt(p);
    const requestOut = 1 - ramp(p, 0.72, 0.76);
    const appear = still ? 1 : ramp(time, 0.05, 0.5);
    const solidAlpha = 1 - ramp(p, 0.025, 0.06);
    // Keep the caption's side of the frame clear while zoomed in.
    const clear = (x: number, y: number) =>
      1 - cam.zoom * (wide ? 1 - ramp(x, W * 0.34, W * 0.46) : ramp(y, H * 0.5, H * 0.6));

    g.globalAlpha = 1;
    g.clearRect(0, 0, W, H);

    const land = ramp(p, 0.2, 0.31);
    if (land) {
      g.fillStyle = LAND_GREY;
      const r = Math.max(1.1, cam.unit * 0.16) / 2 + 0.2;
      for (const q of LAND) {
        const [x, y] = at(q);
        if (x < 0 || y < 0 || x > W || y > H) continue;
        g.globalAlpha = 0.75 * land * clear(x, y);
        circle(x, y, r);
        g.fill();
      }
    }

    const pin = at(PIN);
    const sending = smooth(ramp(p, 0.42, 0.455));
    if (sending && requestOut) {
      g.lineWidth = 1.5;
      ASKED.forEach((a, i) => {
        const flight = clamp01(sending * 1.8 - (i / 14) * 0.8);
        if (!flight) return;
        const [bx, by] = at(a.at);
        const bend = (i % 2 ? 1 : -1) * 0.35;
        const qx = (pin[0] + bx) / 2 - (by - pin[1]) * bend;
        const qy = (pin[1] + by) / 2 + (bx - pin[0]) * bend;
        const yes = a.yes !== undefined && minutes >= a.yes;
        g.strokeStyle = yes ? ORANGE : INK;
        g.globalAlpha = requestOut * (yes ? 1 : 0.22);
        g.beginPath();
        g.moveTo(...pin);
        for (let k = 1; k <= 16; k++) {
          const t = (flight * k) / 16;
          const o = 1 - t;
          g.lineTo(o * o * pin[0] + 2 * o * t * qx + t * t * bx, o * o * pin[1] + 2 * o * t * qy + t * t * by);
        }
        g.stroke();
      });
    }

    const glow = ramp(p, 0.76, 0.9);
    for (const d of dots) {
      const e = smooth(clamp01((ramp(p, 0.05, 0.29) - d.delay * 0.3) / 0.7));
      const burst = Math.sin(Math.PI * e) * (0.04 + 0.15 * d.spread) * Math.min(W, H * 1.3);
      const [mx, my] = at(d.map);
      let x = mix(d.name[0], mx, e) + Math.cos(d.angle + e * 2) * burst;
      let y = mix(d.name[1], my, e) + Math.sin(d.angle + e * 2) * burst;

      if (!still) {
        if (pointer) {
          const px = x + d.ox - pointer.x;
          const py = y + d.oy - pointer.y;
          const dist = Math.hypot(px, py) || 1;
          const reach = wide ? 130 : 80;
          if (dist < reach) {
            const push = (1 - dist / reach) * 3000 * (1 - cam.zoom * 0.8) * dt;
            d.vx += (px / dist) * push;
            d.vy += (py / dist) * push;
          }
        }
        d.vx += (-90 * d.ox - 11 * d.vx) * dt;
        d.vy += (-90 * d.oy - 11 * d.vy) * dt;
        d.ox += d.vx * dt;
        d.oy += d.vy * dt;
        x += d.ox;
        y += d.oy;
      }

      // While the name is solid, its dots only show where the cursor has opened it up.
      const nearPointer = pointer
        ? 1 - ramp(Math.hypot(x - pointer.x, y - pointer.y), wide ? 70 : 40, wide ? 100 : 60)
        : 0;
      const shown = Math.max(ramp(p, 0.025, 0.05), nearPointer) * appear;
      const yes = d.asked?.yes !== undefined && minutes >= d.asked.yes;
      const r = mix(Math.max(1.3, spacing * 0.37), Math.max(1.6, cam.unit * 0.21), e) * (yes ? 1.25 : 1);
      g.globalAlpha = mix(1, d.asked ? 1 : 0.16, cam.zoom) * clear(x, y) * shown;
      g.fillStyle = yes ? ORANGE : INK;
      circle(x, y, r);
      g.fill();

      const matched = d.family ? smooth(clamp01(glow * 1.8 - d.delay * 0.8)) : 0;
      if (matched) {
        const len = (1.6 + d.spread * 2.2) * cam.unit;
        const fx = x + Math.cos(d.angle) * len;
        const fy = y + Math.sin(d.angle) * len;
        g.globalAlpha = matched;
        g.strokeStyle = g.fillStyle = ORANGE;
        g.lineWidth = 1.25;
        g.beginPath();
        g.moveTo(fx, fy);
        g.quadraticCurveTo((x + fx) / 2 - (fy - y) * 0.4, (y + fy) / 2 + (fx - x) * 0.4, x, y);
        g.stroke();
        circle(fx, fy, Math.max(1.6, cam.unit * 0.21) * matched);
        g.fill();
      }
    }

    if (solidAlpha) {
      sg.globalCompositeOperation = 'source-over';
      sg.clearRect(0, 0, W, H);
      sg.fillStyle = INK;
      writeName(sg);
      if (pointer) {
        const r = wide ? 120 : 70;
        const hole = sg.createRadialGradient(pointer.x, pointer.y, r * 0.55, pointer.x, pointer.y, r);
        hole.addColorStop(0, 'rgba(0,0,0,1)');
        hole.addColorStop(1, 'rgba(0,0,0,0)');
        sg.globalCompositeOperation = 'destination-out';
        sg.fillStyle = hole;
        sg.fillRect(pointer.x - r, pointer.y - r, r * 2, r * 2);
      }
      g.globalAlpha = solidAlpha * appear;
      g.drawImage(solid, 0, 0, W, H);
    }

    const ping = ramp(p, 0.38, 0.41) * requestOut;
    if (ping) {
      const wave = still ? 0.4 : (time * 0.7) % 1;
      g.strokeStyle = g.fillStyle = ORANGE;
      g.lineWidth = 2.5;
      g.globalAlpha = ping * (1 - wave);
      circle(...pin, 12 + wave * 46);
      g.stroke();
      g.globalAlpha = ping;
      circle(...pin, 11 * smooth(ping));
      g.fill();
      g.strokeStyle = '#fff';
      g.stroke();
    }

    if (requestOut) {
      for (const a of ASKED) {
        if (a.yes === undefined || minutes < a.yes) continue;
        g.globalAlpha = requestOut;
        drawTimeLabel(formatMinutes(a.yes), ...at(a.at), a.side);
      }
    }
    g.globalAlpha = 1;
  }

  return { resize, draw };
}

/** Resolves once the hero's type is ready to be measured and sampled. */
export const fontReady = () => document.fonts.load(`600 100px ${FONT}`).catch(() => []);
