import * as THREE from 'three';

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export interface ProceduralTextureSet {
  pathwayColor: THREE.CanvasTexture;
  pathwayRoughness: THREE.CanvasTexture;
  snowColor: THREE.CanvasTexture;
  snowRoughness: THREE.CanvasTexture;
  goldColor: THREE.CanvasTexture;
  goldRoughness: THREE.CanvasTexture;
  glowHalo: THREE.CanvasTexture;
  snowflake: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  stoneColor: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const created: THREE.CanvasTexture[] = [];
  const register = (tex: THREE.CanvasTexture, isColor: boolean, repeatX = 1, repeatY = 1) => {
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.anisotropy = maxAnisotropy;
    if (repeatX !== 1 || repeatY !== 1) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
    }
    tex.needsUpdate = true;
    created.push(tex);
    return tex;
  };

  // 1. Snow-dusted cobblestone pathway
  const [pCanvas, pCtx] = createCanvas(512, 512);
  const [prCanvas, prCtx] = createCanvas(512, 512);
  const rngPath = seededRandom(42);
  pCtx.fillStyle = '#1b2824';
  pCtx.fillRect(0, 0, 512, 512);
  prCtx.fillStyle = '#c8c8c8';
  prCtx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const cols = 4;
  const tileH = 512 / rows;
  const tileW = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : tileW * 0.5;
    for (let c = -1; c <= cols; c++) {
      const x = c * tileW + offset + 4;
      const y = r * tileH + 4;
      const w = tileW - 8;
      const h = tileH - 8;
      const v = rngPath();
      const baseR = Math.round(48 + v * 28);
      const baseG = Math.round(54 + v * 28);
      const baseB = Math.round(50 + v * 24);
      pCtx.fillStyle = `rgb(${baseR},${baseG},${baseB})`;
      pCtx.beginPath();
      pCtx.roundRect(x, y, w, h, 8);
      pCtx.fill();

      // Subtle warm highlight inside stone
      pCtx.strokeStyle = `rgba(218, 200, 165, ${0.06 + rngPath() * 0.08})`;
      pCtx.lineWidth = 2;
      pCtx.stroke();

      const rough = Math.round(115 + rngPath() * 75);
      prCtx.fillStyle = `rgb(${rough},${rough},${rough})`;
      prCtx.beginPath();
      prCtx.roundRect(x, y, w, h, 8);
      prCtx.fill();
    }
  }
  // Light dusting of frost / snow along mortar lines and edges
  for (let i = 0; i < 420; i++) {
    const x = rngPath() * 512;
    const y = rngPath() * 512;
    const rad = 3 + rngPath() * 14;
    const g = pCtx.createRadialGradient(x, y, 0, x, y, rad);
    const alpha = 0.06 + rngPath() * 0.14;
    g.addColorStop(0, `rgba(235, 240, 232, ${alpha})`);
    g.addColorStop(1, 'rgba(235, 240, 232, 0)');
    pCtx.fillStyle = g;
    pCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  const pathwayColor = register(new THREE.CanvasTexture(pCanvas), true, 1.5, 26);
  const pathwayRoughness = register(new THREE.CanvasTexture(prCanvas), false, 1.5, 26);

  // 2. Soft forest snow floor
  const [sCanvas, sCtx] = createCanvas(512, 512);
  const [srCanvas, srCtx] = createCanvas(512, 512);
  const rngSnow = seededRandom(101);
  sCtx.fillStyle = '#c8d2cc';
  sCtx.fillRect(0, 0, 512, 512);
  srCtx.fillStyle = '#dcdcdc';
  srCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 260; i++) {
    const x = rngSnow() * 512;
    const y = rngSnow() * 512;
    const rad = 18 + rngSnow() * 55;
    const g = sCtx.createRadialGradient(x, y, 0, x, y, rad);
    const light = rngSnow() > 0.45;
    g.addColorStop(0, light ? 'rgba(244, 242, 235, 0.28)' : 'rgba(130, 152, 146, 0.22)');
    g.addColorStop(1, 'rgba(200, 210, 204, 0)');
    sCtx.fillStyle = g;
    sCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);

    const rg = srCtx.createRadialGradient(x, y, 0, x, y, rad);
    rg.addColorStop(0, light ? 'rgba(200,200,200,0.35)' : 'rgba(245,245,245,0.35)');
    rg.addColorStop(1, 'rgba(220,220,220,0)');
    srCtx.fillStyle = rg;
    srCtx.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  const snowColor = register(new THREE.CanvasTexture(sCanvas), true, 16, 28);
  const snowRoughness = register(new THREE.CanvasTexture(srCanvas), false, 16, 28);

  // 3. Brushed antique gold
  const [gCanvas, gCtx] = createCanvas(256, 256);
  const [grCanvas, grCtx] = createCanvas(256, 256);
  const rngGold = seededRandom(77);
  gCtx.fillStyle = '#c9a24b';
  gCtx.fillRect(0, 0, 256, 256);
  grCtx.fillStyle = '#484848';
  grCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 600; i++) {
    const y = rngGold() * 256;
    const h = 1 + rngGold() * 2;
    const tone = rngGold() > 0.5 ? 'rgba(238, 212, 134, 0.14)' : 'rgba(110, 82, 26, 0.14)';
    gCtx.fillStyle = tone;
    gCtx.fillRect(0, y, 256, h);
    grCtx.fillStyle = rngGold() > 0.5 ? 'rgba(95,95,95,0.2)' : 'rgba(42,42,42,0.2)';
    grCtx.fillRect(0, y, 256, h);
  }
  const goldColor = register(new THREE.CanvasTexture(gCanvas), true, 1, 1);
  const goldRoughness = register(new THREE.CanvasTexture(grCanvas), false, 1, 1);

  // 4. Warm stone for gate pillars
  const [stCanvas, stCtx] = createCanvas(256, 256);
  const rngStone = seededRandom(202);
  stCtx.fillStyle = '#383d38';
  stCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 420; i++) {
    const x = rngStone() * 256;
    const y = rngStone() * 256;
    const r = 4 + rngStone() * 14;
    stCtx.fillStyle = rngStone() > 0.5 ? 'rgba(95, 98, 90, 0.16)' : 'rgba(28, 34, 30, 0.22)';
    stCtx.beginPath();
    stCtx.arc(x, y, r, 0, Math.PI * 2);
    stCtx.fill();
  }
  stCtx.strokeStyle = 'rgba(20, 24, 21, 0.45)';
  stCtx.lineWidth = 2;
  for (let y = 0; y < 256; y += 64) {
    stCtx.beginPath();
    stCtx.moveTo(0, y);
    stCtx.lineTo(256, y);
    stCtx.stroke();
  }
  const stoneColor = register(new THREE.CanvasTexture(stCanvas), true, 1, 2);

  // 5. Warm amber radial glow halo sprite
  const [hlCanvas, hlCtx] = createCanvas(128, 128);
  const hlGrad = hlCtx.createRadialGradient(64, 64, 2, 64, 64, 64);
  hlGrad.addColorStop(0, 'rgba(255, 244, 210, 1)');
  hlGrad.addColorStop(0.18, 'rgba(255, 200, 112, 0.78)');
  hlGrad.addColorStop(0.45, 'rgba(255, 160, 65, 0.24)');
  hlGrad.addColorStop(1, 'rgba(255, 140, 40, 0)');
  hlCtx.fillStyle = hlGrad;
  hlCtx.fillRect(0, 0, 128, 128);
  const glowHalo = register(new THREE.CanvasTexture(hlCanvas), true);

  // 6. Soft snowflake particle sprite
  const [sfCanvas, sfCtx] = createCanvas(64, 64);
  const sfGrad = sfCtx.createRadialGradient(32, 32, 1, 32, 32, 30);
  sfGrad.addColorStop(0, 'rgba(255, 251, 242, 0.95)');
  sfGrad.addColorStop(0.35, 'rgba(245, 240, 228, 0.58)');
  sfGrad.addColorStop(1, 'rgba(245, 240, 228, 0)');
  sfCtx.fillStyle = sfGrad;
  sfCtx.fillRect(0, 0, 64, 64);
  const snowflake = register(new THREE.CanvasTexture(sfCanvas), true);

  // 7. Contact shadow radial gradient
  const [csCanvas, csCtx] = createCanvas(128, 128);
  const csGrad = csCtx.createRadialGradient(64, 64, 8, 64, 64, 64);
  csGrad.addColorStop(0, 'rgba(4, 10, 8, 0.72)');
  csGrad.addColorStop(0.55, 'rgba(4, 10, 8, 0.26)');
  csGrad.addColorStop(1, 'rgba(4, 10, 8, 0)');
  csCtx.fillStyle = csGrad;
  csCtx.fillRect(0, 0, 128, 128);
  const contactShadow = register(new THREE.CanvasTexture(csCanvas), false);

  return {
    pathwayColor,
    pathwayRoughness,
    snowColor,
    snowRoughness,
    goldColor,
    goldRoughness,
    glowHalo,
    snowflake,
    contactShadow,
    stoneColor,
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}

/**
 * Generates an illuminated parchment-and-gold plaque texture rendered inside each
 * 3D golden frame along the Path of Gratitude so every frame feels like a crafted artifact.
 */
export function createPlaqueTexture(
  romanNumeral: string,
  shortLine: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(512, 640);

  // Deep forest-emerald velvet parchment background
  const bg = ctx.createRadialGradient(256, 260, 20, 256, 320, 420);
  bg.addColorStop(0, '#173829');
  bg.addColorStop(0.6, '#0d2219');
  bg.addColorStop(1, '#07140e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 640);

  // Subtle double gold border inside mat
  ctx.strokeStyle = 'rgba(228, 199, 120, 0.7)';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 28, 456, 584);
  ctx.strokeStyle = 'rgba(201, 162, 75, 0.38)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(42, 42, 428, 556);

  // Corner flourish dots
  const corners = [
    [42, 42],
    [470, 42],
    [42, 598],
    [470, 598],
  ];
  ctx.fillStyle = '#e4c778';
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // Ornamental divider star
  ctx.fillStyle = '#e4c778';
  ctx.beginPath();
  ctx.moveTo(256, 132);
  ctx.lineTo(262, 150);
  ctx.lineTo(280, 156);
  ctx.lineTo(262, 162);
  ctx.lineTo(256, 180);
  ctx.lineTo(250, 162);
  ctx.lineTo(232, 156);
  ctx.lineTo(250, 150);
  ctx.closePath();
  ctx.fill();

  // Roman numeral
  ctx.fillStyle = '#f3e1ab';
  ctx.font = '600 92px "Cormorant Garamond", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(romanNumeral, 256, 265);

  // Hairline rule
  ctx.strokeStyle = 'rgba(228, 199, 120, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(166, 336);
  ctx.lineTo(346, 336);
  ctx.stroke();

  // Wrapped short quote hint
  ctx.fillStyle = '#f7f0df';
  ctx.font = 'italic 30px "Cormorant Garamond", Georgia, serif';
  const words = shortLine.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > 340) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const startY = 420 - ((lines.length - 1) * 40) / 2;
  lines.forEach((ln, idx) => {
    ctx.fillText(ln, 256, startY + idx * 42);
  });

  // Subtle Christmas sprig at bottom
  ctx.strokeStyle = 'rgba(201, 162, 75, 0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(206, 535);
  ctx.quadraticCurveTo(256, 515, 306, 535);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}
