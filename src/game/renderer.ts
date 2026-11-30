import {
  FireworkParticle,
  GamePhase,
  PASTA_TIERS,
  PastaId,
  PIXELS_PER_METER,
  PopText,
  ROMA_DISTANCE_METERS,
  TrailPoint,
} from './types';

export interface RenderState {
  width: number;
  height: number;
  time: number;
  phase: GamePhase;
  angleDeg: number;
  powerRatio: number;
  pastaX: number;
  pastaY: number;
  pastaVx: number;
  pastaVy: number;
  pastaRot: number;
  pastaId: PastaId;
  camX: number;
  zoom: number;
  bestDistanceM: number;
  trail: TrailPoint[];
  fireworks: FireworkParticle[];
  popTexts: PopText[];
  launchAnimTime: number;
}

const GROUND_SCREEN_OFFSET = 86;

// Deterministic pseudo-random helper for scenery generation
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function drawPastaShape(
  ctx: CanvasRenderingContext2D,
  pastaId: PastaId,
  x: number,
  y: number,
  rot: number,
  scale = 1
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  if (pastaId === 'spaghetti') {
    // Golden tangled noodle ball with tomato sauce and basil
    ctx.fillStyle = '#E8B038';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#FBE07A';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 4, Math.sin(a) * 4, 9, a, a + Math.PI * 1.15);
      ctx.stroke();
    }
    ctx.strokeStyle = '#C98A1C';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, 14.5, 0.2, Math.PI * 1.4);
    ctx.stroke();

    // Tomato ragu dab
    ctx.fillStyle = '#D93829';
    ctx.beginPath();
    ctx.ellipse(-2, -3, 6.5, 4.5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    // Basil leaf
    ctx.fillStyle = '#2D8A4E';
    ctx.beginPath();
    ctx.ellipse(4, -6, 4.5, 2.2, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (pastaId === 'penne') {
    // Sleek diagonal-cut ridged tube
    ctx.save();
    ctx.rotate(-0.2);
    ctx.fillStyle = '#F4C54C';
    ctx.strokeStyle = '#B87A14';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-18, -7);
    ctx.lineTo(14, -7);
    ctx.lineTo(20, 7);
    ctx.lineTo(-12, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ridges
    ctx.strokeStyle = '#FCE288';
    ctx.lineWidth = 1.4;
    for (let ry = -4; ry <= 4; ry += 2.7) {
      ctx.beginPath();
      ctx.moveTo(-13 + ry * 0.4, ry);
      ctx.lineTo(13 + ry * 0.4, ry);
      ctx.stroke();
    }

    // Hollow tube opening
    ctx.fillStyle = '#9E620C';
    ctx.beginPath();
    ctx.ellipse(16.5, 0, 2.8, 6.2, -0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (pastaId === 'farfalle') {
    // Cute bow-tie pasta
    ctx.fillStyle = '#F8CF58';
    ctx.strokeStyle = '#BA7D18';
    ctx.lineWidth = 1.8;

    // Left & right wings with ruffled zig-zag edges
    ctx.beginPath();
    ctx.moveTo(-2, -2);
    ctx.lineTo(-17, -11);
    ctx.lineTo(-15, -5);
    ctx.lineTo(-18, 0);
    ctx.lineTo(-15, 5);
    ctx.lineTo(-17, 11);
    ctx.lineTo(-2, 2);
    ctx.lineTo(2, 2);
    ctx.lineTo(17, 11);
    ctx.lineTo(15, 5);
    ctx.lineTo(18, 0);
    ctx.lineTo(15, -5);
    ctx.lineTo(17, -11);
    ctx.lineTo(2, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Center pinch folds
    ctx.fillStyle = '#FFE799';
    ctx.beginPath();
    ctx.ellipse(0, 0, 3.6, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (pastaId === 'conchiglie') {
    // Ridged shell pasta
    ctx.fillStyle = '#FBE07A';
    ctx.strokeStyle = '#B87718';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner curl opening
    ctx.fillStyle = '#C98722';
    ctx.beginPath();
    ctx.ellipse(0, 3, 11, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shell ribs
    ctx.strokeStyle = '#D99B2E';
    ctx.lineWidth = 1.4;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 4.5, -11);
      ctx.quadraticCurveTo(i * 3, -4, i * 2.5, 1);
      ctx.stroke();
    }
  } else {
    // Golden Ravioli with crimped edges & sparkle
    const s = 14;
    ctx.fillStyle = '#FFD700';
    ctx.strokeStyle = '#B87800';
    ctx.lineWidth = 1.8;

    ctx.beginPath();
    const steps = 5;
    for (let i = 0; i <= steps; i++) {
      const px = -s + (i / steps) * (s * 2);
      const py = -s - (i % 2 === 0 ? 2 : -1);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    for (let i = 1; i <= steps; i++) {
      const py = -s + (i / steps) * (s * 2);
      const px = s + (i % 2 === 0 ? 2 : -1);
      ctx.lineTo(px, py);
    }
    for (let i = 1; i <= steps; i++) {
      const px = s - (i / steps) * (s * 2);
      const py = s + (i % 2 === 0 ? 2 : -1);
      ctx.lineTo(px, py);
    }
    for (let i = 1; i < steps; i++) {
      const py = s - (i / steps) * (s * 2);
      const px = -s - (i % 2 === 0 ? 2 : -1);
      ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Puffy inner pillow highlight
    const grad = ctx.createRadialGradient(-2, -3, 1, 0, 0, 11);
    grad.addColorStop(0, '#FFF8CC');
    grad.addColorStop(0.65, '#FFC926');
    grad.addColorStop(1, '#E09B00');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawCypress(ctx: CanvasRenderingContext2D, x: number, groundY: number, h: number) {
  ctx.fillStyle = '#5D4037';
  ctx.fillRect(x - 3, groundY - h * 0.25, 6, h * 0.25);

  ctx.fillStyle = '#255233';
  ctx.beginPath();
  ctx.ellipse(x, groundY - h * 0.62, h * 0.14, h * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2F6840';
  ctx.beginPath();
  ctx.ellipse(x - h * 0.03, groundY - h * 0.64, h * 0.08, h * 0.36, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSardiniaStoneHouse(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  w: number,
  h: number,
  seed: number
) {
  // Warm Sardinian limestone body
  ctx.fillStyle = '#DFD3C3';
  ctx.fillRect(x, groundY - h, w, h);

  // Subtle stone masonry blocks
  ctx.fillStyle = '#C9B9A3';
  for (let row = 0; row < 5; row++) {
    const by = groundY - h + 14 + row * ((h - 20) / 5);
    const cols = 3;
    for (let col = 0; col < cols; col++) {
      if (hash(seed + row * 7 + col) > 0.42) {
        const bx = x + 6 + col * ((w - 14) / cols) + (row % 2) * 5;
        ctx.fillRect(bx, by, 18, 8);
      }
    }
  }

  // Terracotta tiled pitched roof
  ctx.fillStyle = '#B84A32';
  ctx.beginPath();
  ctx.moveTo(x - 8, groundY - h);
  ctx.lineTo(x + w / 2, groundY - h - 26);
  ctx.lineTo(x + w + 8, groundY - h);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#8F3320';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Arched wooden door
  ctx.fillStyle = '#6B4226';
  const dw = 22;
  const dh = 36;
  const dx = x + w * 0.5 - dw / 2;
  ctx.beginPath();
  ctx.moveTo(dx, groundY);
  ctx.lineTo(dx, groundY - dh + 10);
  ctx.arc(dx + dw / 2, groundY - dh + 10, dw / 2, Math.PI, 0);
  ctx.lineTo(dx + dw, groundY);
  ctx.closePath();
  ctx.fill();

  // Shutters & windows
  const winY = groundY - h + 22;
  [x + w * 0.22, x + w * 0.78].forEach((wx) => {
    ctx.fillStyle = '#3B6E52';
    ctx.fillRect(wx - 11, winY, 22, 22);
    ctx.fillStyle = '#2A3E4C';
    ctx.fillRect(wx - 6, winY + 3, 12, 16);
    // Flower box
    ctx.fillStyle = '#A64B2A';
    ctx.fillRect(wx - 9, winY + 22, 18, 5);
    ctx.fillStyle = '#E04848';
    ctx.beginPath();
    ctx.arc(wx - 4, winY + 21, 3, 0, Math.PI * 2);
    ctx.arc(wx + 3, winY + 20, 3, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawRenaissancePalazzo(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  w: number,
  h: number,
  time: number
) {
  // Travertine marble facade
  ctx.fillStyle = '#F2E5CE';
  ctx.fillRect(x, groundY - h, w, h);

  // Rusticated stone base
  ctx.fillStyle = '#DFCBB0';
  ctx.fillRect(x, groundY - h * 0.36, w, h * 0.36);

  // Cornice & terracotta hipped roof
  ctx.fillStyle = '#C75838';
  ctx.beginPath();
  ctx.moveTo(x - 10, groundY - h);
  ctx.lineTo(x + 18, groundY - h - 22);
  ctx.lineTo(x + w - 18, groundY - h - 22);
  ctx.lineTo(x + w + 10, groundY - h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#D5BC98';
  ctx.fillRect(x - 6, groundY - h, w + 12, 9);
  ctx.fillRect(x - 3, groundY - h * 0.38, w + 6, 6);

  // Ground floor arched loggia colonnade
  const arches = 4;
  const archSpacing = w / (arches + 0.6);
  for (let i = 0; i < arches; i++) {
    const ax = x + archSpacing * (i + 0.8);
    ctx.fillStyle = '#3B2C24';
    ctx.beginPath();
    ctx.moveTo(ax - 12, groundY);
    ctx.lineTo(ax - 12, groundY - 34);
    ctx.arc(ax, groundY - 34, 12, Math.PI, 0);
    ctx.lineTo(ax + 12, groundY);
    ctx.closePath();
    ctx.fill();
  }

  // Upper floor pedimented windows
  for (let i = 0; i < arches; i++) {
    const wx = x + archSpacing * (i + 0.8);
    const wy = groundY - h + 26;
    ctx.fillStyle = '#3A4A5A';
    ctx.fillRect(wx - 9, wy, 18, 28);
    ctx.strokeStyle = '#F9F4E8';
    ctx.lineWidth = 2;
    ctx.strokeRect(wx - 9, wy, 18, 28);

    // Triangular Renaissance pediment
    ctx.fillStyle = '#C8A984';
    ctx.beginPath();
    ctx.moveTo(wx - 13, wy - 2);
    ctx.lineTo(wx, wy - 12);
    ctx.lineTo(wx + 13, wy - 2);
    ctx.closePath();
    ctx.fill();
  }

  // Rooftop Italian Flagpole
  const fx = x + w * 0.5;
  const fy = groundY - h - 22;
  ctx.strokeStyle = '#6E5A47';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(fx, fy);
  ctx.lineTo(fx, fy - 34);
  ctx.stroke();

  const wave = Math.sin(time * 5 + x * 0.01) * 2.5;
  const fw = 27;
  const fh = 16;
  ctx.fillStyle = '#009246';
  ctx.fillRect(fx + 1, fy - 34, fw / 3, fh);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(fx + 1 + fw / 3, fy - 34 + wave * 0.3, fw / 3, fh);
  ctx.fillStyle = '#CE2B37';
  ctx.fillRect(fx + 1 + (fw * 2) / 3, fy - 34 + wave * 0.7, fw / 3, fh);
}

function drawTerracottaVilla(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  w: number,
  h: number,
  tone: string
) {
  ctx.fillStyle = tone;
  ctx.fillRect(x, groundY - h, w, h);

  ctx.fillStyle = '#C24D30';
  ctx.beginPath();
  ctx.moveTo(x - 6, groundY - h);
  ctx.lineTo(x + w * 0.5, groundY - h - 20);
  ctx.lineTo(x + w + 6, groundY - h);
  ctx.closePath();
  ctx.fill();

  // Arched windows
  ctx.fillStyle = '#2B3A42';
  for (let row = 0; row < 2; row++) {
    const wy = groundY - h + 20 + row * 38;
    if (wy + 20 > groundY - 12) continue;
    [x + w * 0.3, x + w * 0.7].forEach((wx) => {
      ctx.fillRect(wx - 7, wy, 14, 20);
      ctx.fillStyle = '#4A6E58';
      ctx.fillRect(wx - 11, wy, 4, 20);
      ctx.fillRect(wx + 7, wy, 4, 20);
      ctx.fillStyle = '#2B3A42';
    });
  }
}

function drawTarantellaDancer(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  time: number,
  pastaX: number,
  pastaY: number,
  seed: number
) {
  const dist = Math.abs(pastaX - x);
  const excited = dist < 480 && pastaY > 5;
  const speed = excited ? 11 : 5.5;
  const bounce = Math.abs(Math.sin(time * speed + seed)) * (excited ? 9 : 4);
  const sway = Math.sin(time * speed + seed) * 0.16;

  ctx.save();
  ctx.translate(x, groundY - bounce);

  // Legs
  ctx.strokeStyle = '#2B2118';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  const kick = Math.sin(time * speed + seed) * 7;
  ctx.beginPath();
  ctx.moveTo(-4, -14);
  ctx.lineTo(-5 - kick * 0.5, 0);
  ctx.moveTo(4, -14);
  ctx.lineTo(5 + kick, -2);
  ctx.stroke();

  // Swirling Traditional Tarantella Skirt (Red + Green + White trim)
  ctx.save();
  ctx.rotate(sway);
  ctx.fillStyle = seed % 2 === 0 ? '#CE2B37' : '#008C45';
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(6, -34);
  ctx.lineTo(15, -12);
  ctx.lineTo(-15, -12);
  ctx.closePath();
  ctx.fill();

  // White apron / sash
  ctx.fillStyle = '#FFFDF7';
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(4, -34);
  ctx.lineTo(8, -14);
  ctx.lineTo(-8, -14);
  ctx.closePath();
  ctx.fill();

  // Torso blouse + dark laced bodice
  ctx.fillStyle = '#FFFDF7';
  ctx.fillRect(-6, -45, 12, 12);
  ctx.fillStyle = '#241E1A';
  ctx.fillRect(-5, -43, 10, 9);

  // Arms + Tambourine!
  ctx.strokeStyle = '#F3C5A2';
  ctx.lineWidth = 3;
  const armRaise = excited ? -16 : -7 + Math.sin(time * speed + seed) * 5;
  ctx.beginPath();
  ctx.moveTo(-6, -42);
  ctx.lineTo(-14, -44 + armRaise * 0.5);
  ctx.moveTo(6, -42);
  ctx.lineTo(14, -48 + armRaise * 0.7);
  ctx.stroke();

  // Tambourine
  ctx.fillStyle = '#E09F3E';
  ctx.strokeStyle = '#FFF3B0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(16, -50 + armRaise * 0.7, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head looking up at pasta if nearby
  const lookAngle = excited ? Math.max(-0.6, Math.min(0.6, Math.atan2(pastaY, pastaX - x) * -0.3)) : 0;
  ctx.save();
  ctx.translate(0, -52);
  ctx.rotate(lookAngle);
  ctx.fillStyle = '#F3C5A2';
  ctx.beginPath();
  ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
  ctx.fill();
  // Dark hair bun + red flower
  ctx.fillStyle = '#2A1D17';
  ctx.beginPath();
  ctx.arc(0, -2, 6.8, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#CE2B37';
  ctx.beginPath();
  ctx.arc(-5, -4, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();

  if (excited && Math.floor(seed) % 2 === 0) {
    drawSpeechBubble(ctx, 0, -76, 'BRAVO!');
  }

  ctx.restore();
}

function drawMafiaSpectator(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  time: number,
  pastaX: number,
  pastaY: number,
  seed: number
) {
  const dx = pastaX - x;
  const dist = Math.abs(dx);
  const watching = dist < 560 && pastaY > 5;
  const idleBob = Math.sin(time * 2.2 + seed) * 1.2;

  ctx.save();
  ctx.translate(x, groundY);

  // Shoes & Trousers
  ctx.fillStyle = '#18181B';
  ctx.fillRect(-8, -22, 6, 22);
  ctx.fillRect(2, -22, 6, 22);
  ctx.fillStyle = '#09090B';
  ctx.fillRect(-10, -4, 9, 4);
  ctx.fillRect(1, -4, 9, 4);

  // Pinstriped Black Suit Jacket
  ctx.fillStyle = '#1E1E24';
  ctx.beginPath();
  ctx.roundRect(-11, -50 + idleBob, 22, 30, 4);
  ctx.fill();

  // Subtle pinstripes
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1;
  for (let px = -7; px <= 7; px += 4.5) {
    ctx.beginPath();
    ctx.moveTo(px, -48 + idleBob);
    ctx.lineTo(px, -22 + idleBob);
    ctx.stroke();
  }

  // Crisp White Shirt V & Red Tie
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(-4, -50 + idleBob);
  ctx.lineTo(4, -50 + idleBob);
  ctx.lineTo(0, -34 + idleBob);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#B91C1C';
  ctx.beginPath();
  ctx.moveTo(-1.5, -49 + idleBob);
  ctx.lineTo(1.5, -49 + idleBob);
  ctx.lineTo(2, -37 + idleBob);
  ctx.lineTo(0, -34 + idleBob);
  ctx.lineTo(-2, -37 + idleBob);
  ctx.closePath();
  ctx.fill();

  // Espresso cup in hand (or pointing up when watching!)
  ctx.strokeStyle = '#1E1E24';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  if (watching) {
    ctx.beginPath();
    ctx.moveTo(10, -45 + idleBob);
    ctx.lineTo(17, -60 + idleBob);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(10, -44 + idleBob);
    ctx.lineTo(15, -36 + idleBob);
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(13, -39 + idleBob, 6, 5);
  }

  // Head + Sunglasses + Fedora tracking pasta!
  let headTilt = 0;
  let facing = 1;
  if (watching) {
    facing = dx >= 0 ? 1 : -1;
    const angleToPasta = Math.atan2(pastaY, Math.abs(dx));
    headTilt = -facing * Math.min(0.62, angleToPasta * 0.72);
  }

  ctx.save();
  ctx.translate(0, -57 + idleBob);
  ctx.rotate(headTilt);

  // Face
  ctx.fillStyle = '#F2C19E';
  ctx.beginPath();
  ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
  ctx.fill();

  // Mustache
  ctx.fillStyle = '#1F1B18';
  ctx.fillRect(-3 * facing, 2, 6 * facing, 2);

  // Dark Mafia Sunglasses
  ctx.fillStyle = '#09090B';
  ctx.fillRect(-5, -3, 11, 3.8);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fillRect(-3, -2.5, 2.5, 1.2);
  ctx.fillRect(2, -2.5, 2.5, 1.2);

  // Classic Fedora Hat
  ctx.fillStyle = '#18181B';
  ctx.beginPath();
  ctx.ellipse(0, -6.5, 12.5, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-7.5, -6.5);
  ctx.lineTo(-5.5, -14.5);
  ctx.lineTo(5.5, -14.5);
  ctx.lineTo(7.5, -6.5);
  ctx.closePath();
  ctx.fill();
  // Hat band
  ctx.fillStyle = '#B91C1C';
  ctx.fillRect(-6.5, -8.5, 13, 2);

  ctx.restore();

  if (watching) {
    const phrases = ['MAMMA MIA!', 'CHE PASTA!', 'BELLISSIMO!', 'OH!!'];
    const phrase = phrases[Math.floor(seed) % phrases.length];
    drawSpeechBubble(ctx, 0, -84, phrase);
  }

  ctx.restore();
}

function drawSpeechBubble(ctx: CanvasRenderingContext2D, x: number, y: number, text: string) {
  ctx.save();
  ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
  const metrics = ctx.measureText(text);
  const bw = metrics.width + 14;
  const bh = 20;

  ctx.fillStyle = '#FFFDF7';
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(x - bw / 2, y - bh, bw, bh, 6);
  ctx.fill();
  ctx.stroke();

  // Pointer triangle
  ctx.beginPath();
  ctx.moveTo(x - 4, y);
  ctx.lineTo(x, y + 6);
  ctx.lineTo(x + 4, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1C1917';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y - bh / 2);
  ctx.restore();
}

function drawChefLauncher(
  ctx: CanvasRenderingContext2D,
  groundY: number,
  phase: GamePhase,
  angleDeg: number,
  powerRatio: number,
  pastaId: PastaId,
  launchAnimTime: number
) {
  ctx.save();
  ctx.translate(0, groundY);

  // Stone Piazza Launch Terrace
  ctx.fillStyle = '#B8A68E';
  ctx.fillRect(-90, -14, 150, 14);
  ctx.fillStyle = '#9C8A72';
  ctx.fillRect(-90, -14, 150, 4);

  // Chef Character at x = -28
  const lean =
    phase === 'POWERING'
      ? -powerRatio * 0.25
      : phase === 'FLYING' && launchAnimTime < 0.35
      ? 0.28 * (1 - launchAnimTime / 0.35)
      : 0;

  ctx.save();
  ctx.translate(-32, -14);
  ctx.rotate(lean);

  // Legs
  ctx.fillStyle = '#292524';
  ctx.fillRect(-9, -24, 7, 24);
  ctx.fillRect(2, -24, 7, 24);

  // Chef White Double-Breasted Jacket + Apron
  ctx.fillStyle = '#FAF8F5';
  ctx.strokeStyle = '#D6D3CD';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-14, -58, 28, 36, 6);
  ctx.fill();
  ctx.stroke();

  // Red Neckerchief
  ctx.fillStyle = '#CE2B37';
  ctx.beginPath();
  ctx.moveTo(-8, -58);
  ctx.lineTo(8, -58);
  ctx.lineTo(0, -48);
  ctx.closePath();
  ctx.fill();

  // Head
  ctx.fillStyle = '#F5C49E';
  ctx.beginPath();
  ctx.arc(0, -68, 10, 0, Math.PI * 2);
  ctx.fill();

  // Rosy cheeks + Eyes
  ctx.fillStyle = '#E88B7D';
  ctx.beginPath();
  ctx.arc(5, -66, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.arc(4, -70, 1.6, 0, Math.PI * 2);
  ctx.fill();

  // Curly Handlebar Mustache
  ctx.fillStyle = '#2B1F1A';
  ctx.beginPath();
  ctx.ellipse(-2, -64, 5, 2.2, -0.2, 0, Math.PI * 2);
  ctx.ellipse(5, -64, 5.5, 2.2, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Tall Toque Blanche Chef Hat
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#D6D3CD';
  ctx.lineWidth = 1.4;
  ctx.fillRect(-9, -90, 18, 15);
  ctx.strokeRect(-9, -90, 18, 15);
  ctx.beginPath();
  ctx.arc(-5, -92, 7, 0, Math.PI * 2);
  ctx.arc(4, -93, 7.5, 0, Math.PI * 2);
  ctx.arc(0, -90, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Giant Wooden Spoon Catapult at x = 0
  const spoonAngle =
    phase === 'AIMING'
      ? -((angleDeg * Math.PI) / 180) * 0.55
      : phase === 'POWERING'
      ? -0.35 - powerRatio * 0.65
      : phase === 'FLYING' && launchAnimTime < 0.25
      ? 0.45
      : -0.25;

  ctx.save();
  ctx.translate(0, -24);

  // Wooden fulcrum base
  ctx.fillStyle = '#7C4A27';
  ctx.beginPath();
  ctx.moveTo(-14, 10);
  ctx.lineTo(0, -6);
  ctx.lineTo(14, 10);
  ctx.closePath();
  ctx.fill();

  // Rotating Wooden Spoon Arm
  ctx.save();
  ctx.rotate(spoonAngle);
  ctx.fillStyle = '#A66A38';
  ctx.strokeStyle = '#5E3619';
  ctx.lineWidth = 1.8;
  ctx.fillRect(-6, -38, 8, 42);
  ctx.strokeRect(-6, -38, 8, 42);

  // Spoon bowl holding pasta during AIMING / POWERING
  ctx.beginPath();
  ctx.ellipse(-2, -42, 13, 8, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (phase === 'AIMING' || phase === 'POWERING') {
    drawPastaShape(ctx, pastaId, -2, -48, 0.2, 0.85);
  }
  ctx.restore();
  ctx.restore();

  // Aiming Arrow & Power Meter Overlay in World Space near Launcher
  if (phase === 'AIMING' || phase === 'POWERING') {
    const rad = (angleDeg * Math.PI) / 180;
    const pivotX = 4;
    const pivotY = -66;

    // 15° to 75° subtle guide arc
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, 88, (-75 * Math.PI) / 180, (-15 * Math.PI) / 180);
    ctx.stroke();
    ctx.setLineDash([]);

    // Aiming Arrow
    const arrowLen = phase === 'POWERING' ? 74 + powerRatio * 48 : 96;
    const ax = pivotX + Math.cos(rad) * arrowLen;
    const ay = pivotY - Math.sin(rad) * arrowLen;

    ctx.strokeStyle = phase === 'AIMING' ? '#CE2B37' : '#F59E0B';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(ax, ay);
    ctx.stroke();

    // Arrowhead
    ctx.save();
    ctx.translate(ax, ay);
    ctx.rotate(-rad);
    ctx.fillStyle = phase === 'AIMING' ? '#CE2B37' : '#F59E0B';
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-4, -8);
    ctx.lineTo(-4, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Angle readout badge
    ctx.fillStyle = 'rgba(22, 20, 18, 0.82)';
    ctx.beginPath();
    ctx.roundRect(pivotX + 24, pivotY - 26, 48, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.round(angleDeg)}°`, pivotX + 48, pivotY - 15);

    // Vertical Power Gauge during POWERING
    if (phase === 'POWERING') {
      const gx = -82;
      const gy = -148;
      const gw = 20;
      const gh = 112;

      ctx.fillStyle = 'rgba(20, 18, 16, 0.85)';
      ctx.beginPath();
      ctx.roundRect(gx - 4, gy - 4, gw + 8, gh + 8, 8);
      ctx.fill();

      const fillH = gh * powerRatio;
      const pGrad = ctx.createLinearGradient(0, gy + gh, 0, gy);
      pGrad.addColorStop(0, '#22C55E');
      pGrad.addColorStop(0.55, '#F59E0B');
      pGrad.addColorStop(1, '#EF4444');
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.roundRect(gx, gy + gh - fillH, gw, fillH, 4);
      ctx.fill();

      // Sweet spot indicator line near 92%
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx - 2, gy + gh * 0.08);
      ctx.lineTo(gx + gw + 2, gy + gh * 0.08);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${Math.round(powerRatio * 100)}%`, gx + gw / 2, gy - 14);
    }
  }

  ctx.restore();
}

function drawColosseumMonument(ctx: CanvasRenderingContext2D, x: number, groundY: number) {
  ctx.save();
  ctx.translate(x, groundY);

  // Grand Roman Colosseum Facade at 2,500m
  const w = 260;
  const tiers = 3;
  const tierH = 44;

  for (let t = 0; t < tiers; t++) {
    const ty = -((t + 1) * tierH);
    const tw = w - t * 14;
    const tx = -tw / 2;

    ctx.fillStyle = t % 2 === 0 ? '#E4D2B4' : '#D9C4A3';
    ctx.strokeStyle = '#A88E68';
    ctx.lineWidth = 2;
    ctx.fillRect(tx, ty, tw, tierH);
    ctx.strokeRect(tx, ty, tw, tierH);

    // Arches
    const archCount = 7 - t;
    const step = tw / (archCount + 0.5);
    for (let a = 0; a < archCount; a++) {
      const ax = tx + step * (a + 0.75);
      ctx.fillStyle = '#4B3A2C';
      ctx.beginPath();
      ctx.moveTo(ax - 9, ty + tierH);
      ctx.lineTo(ax - 9, ty + 16);
      ctx.arc(ax, ty + 16, 9, Math.PI, 0);
      ctx.lineTo(ax + 9, ty + tierH);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Victory Banner
  ctx.fillStyle = '#CE2B37';
  ctx.beginPath();
  ctx.roundRect(-78, -tiers * tierH - 34, 156, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ROMA · 2,500m META!', 0, -tiers * tierH - 21);

  ctx.restore();
}

export function renderGameScene(ctx: CanvasRenderingContext2D, state: RenderState) {
  const { width, height, time, camX, zoom } = state;
  const groundScreenY = height - GROUND_SCREEN_OFFSET;
  const anchorX = width * 0.24;

  ctx.clearRect(0, 0, width, height);

  // 1. Warm Mediterranean Sky Gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, groundScreenY);
  skyGrad.addColorStop(0, '#3C91D8');
  skyGrad.addColorStop(0.58, '#8CCBF2');
  skyGrad.addColorStop(1, '#FFF0D4');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, groundScreenY + 4);

  // Sun with soft golden glow
  const sunX = width * 0.78 - camX * 0.015;
  const sunY = height * 0.19;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 95);
  sunGlow.addColorStop(0, 'rgba(255, 246, 196, 0.95)');
  sunGlow.addColorStop(0.45, 'rgba(255, 224, 130, 0.35)');
  sunGlow.addColorStop(1, 'rgba(255, 224, 130, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 95, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#FFF9D6';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 30, 0, Math.PI * 2);
  ctx.fill();

  // 2. Parallax Clouds (0.12x)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
  for (let i = -1; i < 10; i++) {
    const span = width + 420;
    const rawX = i * 260 - ((camX * 0.12 * zoom + time * 10) % span);
    const cx = ((rawX % span) + span) % span - 160;
    const cy = 62 + (i % 3) * 44;
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy - 8, 28, 0, Math.PI * 2);
    ctx.arc(cx + 48, cy, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Distant Sardinian / Apennine Mountains (0.22x parallax)
  ctx.fillStyle = '#9BB8C9';
  ctx.beginPath();
  ctx.moveTo(0, groundScreenY);
  for (let sx = 0; sx <= width + 40; sx += 40) {
    const wx = sx + camX * 0.22;
    const mh =
      75 +
      Math.sin(wx * 0.0028) * 38 +
      Math.cos(wx * 0.0062) * 22;
    ctx.lineTo(sx, groundScreenY - mh * Math.max(0.55, zoom));
  }
  ctx.lineTo(width, groundScreenY);
  ctx.closePath();
  ctx.fill();

  // 4. Midground Rolling Tuscan Hills (0.45x parallax)
  ctx.fillStyle = '#739A64';
  ctx.beginPath();
  ctx.moveTo(0, groundScreenY);
  for (let sx = 0; sx <= width + 32; sx += 32) {
    const wx = sx + camX * 0.45;
    const hh = 36 + Math.sin(wx * 0.0045 + 1.2) * 22 + Math.cos(wx * 0.009) * 10;
    ctx.lineTo(sx, groundScreenY - hh * Math.max(0.5, zoom));
  }
  ctx.lineTo(width, groundScreenY);
  ctx.closePath();
  ctx.fill();

  // 5. World Space Camera Transform (Foreground Ground, Architecture, Characters, Pasta)
  ctx.save();
  ctx.translate(anchorX, groundScreenY);
  ctx.scale(zoom, zoom);
  ctx.translate(-camX, 0);

  const visibleLeft = camX - anchorX / zoom - 260;
  const visibleRight = camX + (width - anchorX) / zoom + 260;

  // Ground Layer (Sunlit Cobblestone Road + Grass Strip)
  const groundSpan = visibleRight - visibleLeft;
  ctx.fillStyle = '#557A46';
  ctx.fillRect(visibleLeft, -8, groundSpan, 14);

  ctx.fillStyle = '#C9B596';
  ctx.fillRect(visibleLeft, 0, groundSpan, 300);

  // Cobblestone texture strip
  ctx.fillStyle = '#B39C7B';
  const stoneStart = Math.floor(visibleLeft / 48) * 48;
  for (let sx = stoneStart; sx < visibleRight; sx += 48) {
    ctx.beginPath();
    ctx.roundRect(sx + 4, 8, 36, 12, 4);
    ctx.roundRect(sx + 22, 26, 36, 12, 4);
    ctx.fill();
  }

  // World Scenery Blocks (Buildings, Cypresses, Characters) every 280 world px
  const blockSize = 280;
  const firstBlock = Math.max(0, Math.floor(visibleLeft / blockSize));
  const lastBlock = Math.floor(visibleRight / blockSize);

  for (let b = firstBlock; b <= lastBlock; b++) {
    const bx = b * blockSize + 90;
    if (b === 0) continue; // Keep chef terrace clean

    const kind = Math.floor(hash(b * 3.1) * 4);
    if (kind === 0) {
      drawSardiniaStoneHouse(ctx, bx, 0, 108, 86, b);
      drawCypress(ctx, bx - 22, 0, 92);
    } else if (kind === 1) {
      drawRenaissancePalazzo(ctx, bx, 0, 168, 126, time);
    } else if (kind === 2) {
      const tones = ['#E8A87C', '#E08E6D', '#F0C987'];
      drawTerracottaVilla(ctx, bx, 0, 98, 96, tones[b % tones.length]);
      drawCypress(ctx, bx + 118, 0, 105);
    } else {
      drawCypress(ctx, bx + 20, 0, 110);
      drawSardiniaStoneHouse(ctx, bx + 55, 0, 96, 78, b + 11);
    }

    // Characters watching along the street
    const charChoice = hash(b * 9.7);
    if (charChoice < 0.48) {
      drawMafiaSpectator(ctx, bx + 145, 0, time, state.pastaX, state.pastaY, b);
    } else if (charChoice < 0.9) {
      drawTarantellaDancer(ctx, bx + 142, 0, time, state.pastaX, state.pastaY, b);
    }
  }

  // Colosseum Monument at 2,500m
  const romaX = ROMA_DISTANCE_METERS * PIXELS_PER_METER;
  if (romaX > visibleLeft - 300 && romaX < visibleRight + 300) {
    drawColosseumMonument(ctx, romaX, 0);
  }

  // Distance Signposts every 50m
  const meterStep = 50;
  const startMeter = Math.max(50, Math.floor(visibleLeft / (PIXELS_PER_METER * meterStep)) * meterStep);
  const endMeter = Math.ceil(visibleRight / (PIXELS_PER_METER * meterStep)) * meterStep;
  for (let m = startMeter; m <= endMeter; m += meterStep) {
    const mx = m * PIXELS_PER_METER;
    ctx.fillStyle = '#5C4033';
    ctx.fillRect(mx - 2, -30, 4, 30);
    ctx.fillStyle = m === ROMA_DISTANCE_METERS ? '#CE2B37' : '#FFFDF7';
    ctx.strokeStyle = '#3E2723';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(mx - 24, -48, 48, 20, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = m === ROMA_DISTANCE_METERS ? '#FFFFFF' : '#1C1917';
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${m}m`, mx, -38);
  }

  // Best Record Marker Flag
  if (state.bestDistanceM > 5) {
    const rx = state.bestDistanceM * PIXELS_PER_METER;
    if (rx > visibleLeft - 80 && rx < visibleRight + 80) {
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(rx, -64);
      ctx.stroke();

      ctx.fillStyle = '#DC2626';
      ctx.beginPath();
      ctx.moveTo(rx, -64);
      ctx.lineTo(rx + 46, -54);
      ctx.lineTo(rx, -44);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('BEST', rx + 5, -52);
    }
  }

  // Chef & Launcher at x = 0
  if (visibleLeft < 180) {
    drawChefLauncher(
      ctx,
      0,
      state.phase,
      state.angleDeg,
      state.powerRatio,
      state.pastaId,
      state.launchAnimTime
    );
  }

  // Wind-Cutting Trajectory Ribbon & Speed Streaks
  if (state.trail.length > 1) {
    for (let i = 1; i < state.trail.length; i++) {
      const p0 = state.trail[i - 1];
      const p1 = state.trail[i];
      const alpha = Math.max(0, 1 - p1.age / 0.85) * 0.7;
      if (alpha <= 0.02) continue;
      ctx.strokeStyle =
        state.pastaId === 'ravioli'
          ? `rgba(255, 225, 90, ${alpha})`
          : `rgba(255, 255, 255, ${alpha})`;
      ctx.lineWidth = Math.max(1.5, (1 - p1.age / 0.85) * 7);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p0.x, -p0.y);
      ctx.lineTo(p1.x, -p1.y);
      ctx.stroke();
    }
  }

  // Flying / Landed Pasta
  if (state.phase === 'FLYING' || state.phase === 'RESULT') {
    const speed = Math.hypot(state.pastaVx, state.pastaVy);
    if (state.phase === 'FLYING' && speed > 360) {
      // Crisp aerodynamic wind streaks
      const ang = Math.atan2(-state.pastaVy, state.pastaVx);
      ctx.save();
      ctx.translate(state.pastaX, -state.pastaY);
      ctx.rotate(ang);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = 2;
      for (let s = -1; s <= 1; s += 2) {
        ctx.beginPath();
        ctx.moveTo(-22, s * 13);
        ctx.lineTo(-56 - (speed % 22), s * 13);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Ground Shadow beneath pasta
    const shadowScale = Math.max(0.25, 1 - state.pastaY / 600);
    ctx.fillStyle = `rgba(28, 25, 23, ${0.26 * shadowScale})`;
    ctx.beginPath();
    ctx.ellipse(state.pastaX, 4, 18 * shadowScale, 5 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pasta itself (kept slightly legible when zoomed out)
    const pastaScale = Math.max(1, Math.min(1.65, 0.9 / Math.max(0.42, zoom)));
    drawPastaShape(
      ctx,
      state.pastaId,
      state.pastaX,
      -state.pastaY - 12,
      state.pastaRot,
      pastaScale
    );
  }

  // Italian Tricolore Firework Particles in World Space
  for (const p of state.fireworks) {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, -p.y, p.size / Math.max(0.45, zoom * 0.85), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Floating Pop Texts (e.g., "+€ 120", "BOING!")
  for (const pt of state.popTexts) {
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `800 ${Math.round(16 / Math.max(0.55, zoom))}px "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1C1917';
    ctx.fillText(pt.text, pt.x + 1.5, -pt.y + 1.5);
    ctx.fillStyle = pt.color;
    ctx.fillText(pt.text, pt.x, -pt.y);
    ctx.restore();
  }

  ctx.restore();

  // Bottom Ground Edge Label: Current Pasta & Altitude Indicator
  if (state.phase === 'FLYING') {
    const altM = Math.max(0, state.pastaY / PIXELS_PER_METER);
    ctx.fillStyle = 'rgba(28, 25, 23, 0.72)';
    ctx.beginPath();
    ctx.roundRect(16, height - 42, 148, 28, 6);
    ctx.fill();
    ctx.fillStyle = '#FFFDF7';
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`고도 ${altM.toFixed(1)} m`, 28, height - 28);
  }

  // Current Pasta Preview Badge bottom-left when idle
  if (state.phase !== 'FLYING') {
    const tier = PASTA_TIERS.find((t) => t.id === state.pastaId) ?? PASTA_TIERS[0];
    ctx.fillStyle = 'rgba(28, 25, 23, 0.75)';
    ctx.beginPath();
    ctx.roundRect(16, height - 46, 210, 32, 8);
    ctx.fill();
    drawPastaShape(ctx, tier.id, 36, height - 30, time * 1.2, 0.72);
    ctx.fillStyle = '#FFFDF7';
    ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`장착: ${tier.nameKo}`, 56, height - 30);
  }
}
