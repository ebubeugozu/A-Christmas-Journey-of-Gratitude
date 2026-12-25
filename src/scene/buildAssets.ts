import * as THREE from 'three';
import type { ProceduralTextureSet } from './createTextures';
import { createPlaqueTexture } from './createTextures';

export interface MaterialPalette {
  gold: THREE.MeshPhysicalMaterial;
  goldMatte: THREE.MeshStandardMaterial;
  iron: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  pineDark: THREE.MeshStandardMaterial;
  pineMid: THREE.MeshStandardMaterial;
  trunk: THREE.MeshStandardMaterial;
  snowCap: THREE.MeshStandardMaterial;
  crimsonVelvet: THREE.MeshStandardMaterial;
  warmBulb: THREE.MeshStandardMaterial;
  bulbDim: THREE.MeshStandardMaterial;
  glassWarm: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createMaterialPalette(textures: ProceduralTextureSet): MaterialPalette {
  const gold = new THREE.MeshPhysicalMaterial({
    color: 0xdab45c,
    map: textures.goldColor,
    roughnessMap: textures.goldRoughness,
    metalness: 0.92,
    roughness: 0.24,
    clearcoat: 0.35,
    clearcoatRoughness: 0.25,
  });

  const goldMatte = new THREE.MeshStandardMaterial({
    color: 0xc29c46,
    metalness: 0.78,
    roughness: 0.44,
  });

  const iron = new THREE.MeshStandardMaterial({
    color: 0x16201c,
    metalness: 0.82,
    roughness: 0.42,
  });

  const stone = new THREE.MeshStandardMaterial({
    color: 0x8b8f87,
    map: textures.stoneColor,
    roughness: 0.88,
    metalness: 0.04,
  });

  const pineDark = new THREE.MeshStandardMaterial({
    color: 0x113325,
    roughness: 0.86,
    metalness: 0.02,
  });

  const pineMid = new THREE.MeshStandardMaterial({
    color: 0x194732,
    roughness: 0.82,
    metalness: 0.02,
  });

  const trunk = new THREE.MeshStandardMaterial({
    color: 0x2c2017,
    roughness: 0.95,
    metalness: 0.0,
  });

  const snowCap = new THREE.MeshStandardMaterial({
    color: 0xe6eae5,
    roughness: 0.85,
    metalness: 0.02,
  });

  const crimsonVelvet = new THREE.MeshStandardMaterial({
    color: 0x7b1d24,
    roughness: 0.74,
    metalness: 0.06,
  });

  const warmBulb = new THREE.MeshStandardMaterial({
    color: 0xfff0c4,
    emissive: 0xffb656,
    emissiveIntensity: 2.2,
    roughness: 0.25,
    metalness: 0.05,
  });

  const bulbDim = new THREE.MeshStandardMaterial({
    color: 0xffe4ad,
    emissive: 0xffa842,
    emissiveIntensity: 1.5,
    roughness: 0.3,
    metalness: 0.05,
  });

  const glassWarm = new THREE.MeshStandardMaterial({
    color: 0xffe5b0,
    emissive: 0xffa83e,
    emissiveIntensity: 1.9,
    transparent: true,
    opacity: 0.9,
    roughness: 0.2,
    metalness: 0.1,
  });

  const all = [
    gold,
    goldMatte,
    iron,
    stone,
    pineDark,
    pineMid,
    trunk,
    snowCap,
    crimsonVelvet,
    warmBulb,
    bulbDim,
    glassWarm,
  ];

  return {
    gold,
    goldMatte,
    iron,
    stone,
    pineDark,
    pineMid,
    trunk,
    snowCap,
    crimsonVelvet,
    warmBulb,
    bulbDim,
    glassWarm,
    dispose: () => all.forEach((m) => m.dispose()),
  };
}

function makeGlowSprite(
  texture: THREE.CanvasTexture,
  size: number,
  opacity = 0.78,
): THREE.Sprite {
  const mat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(size, size, 1);
  return sprite;
}

function makeContactShadow(texture: THREE.CanvasTexture, radiusX: number, radiusZ: number): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.025;
  return mesh;
}

function createBow(mats: MaterialPalette, scale = 1): THREE.Group {
  const bow = new THREE.Group();
  const loopGeo = new THREE.TorusGeometry(0.18 * scale, 0.048 * scale, 10, 22);
  const left = new THREE.Mesh(loopGeo, mats.crimsonVelvet);
  left.position.set(-0.17 * scale, 0.04 * scale, 0);
  left.rotation.z = 0.35;
  left.rotation.y = 0.2;
  const right = new THREE.Mesh(loopGeo, mats.crimsonVelvet);
  right.position.set(0.17 * scale, 0.04 * scale, 0);
  right.rotation.z = -0.35;
  right.rotation.y = -0.2;

  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.08 * scale, 12, 10), mats.gold);
  const tailGeo = new THREE.BoxGeometry(0.085 * scale, 0.34 * scale, 0.025 * scale);
  const tailL = new THREE.Mesh(tailGeo, mats.crimsonVelvet);
  tailL.position.set(-0.08 * scale, -0.18 * scale, 0.02 * scale);
  tailL.rotation.z = -0.24;
  const tailR = new THREE.Mesh(tailGeo, mats.crimsonVelvet);
  tailR.position.set(0.08 * scale, -0.18 * scale, 0.02 * scale);
  tailR.rotation.z = 0.24;

  bow.add(left, right, knot, tailL, tailR);
  return bow;
}

/**
 * Grand illuminated Christmas Gate with hinged left & right wrought-iron / gold doors,
 * stone pillars, warm brass lanterns, evergreen garland, and crimson bows.
 */
export interface ChristmasGateHandle {
  group: THREE.Group;
  leftDoor: THREE.Group;
  rightDoor: THREE.Group;
  glowSprites: THREE.Sprite[];
}

export function createChristmasGate(
  mats: MaterialPalette,
  textures: ProceduralTextureSet,
): ChristmasGateHandle {
  const group = new THREE.Group();
  const glowSprites: THREE.Sprite[] = [];

  const pillarOffset = 2.85;
  const pillarHeight = 4.25;

  // Stone pillars flanking the gate
  const buildPillar = (side: number) => {
    const p = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.55, 1.18), mats.stone);
    plinth.position.y = 0.275;
    plinth.castShadow = true;
    plinth.receiveShadow = true;

    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.88, pillarHeight - 0.9, 0.88), mats.stone);
    shaft.position.y = 0.55 + (pillarHeight - 0.9) * 0.5;
    shaft.castShadow = true;
    shaft.receiveShadow = true;

    const trimMid = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.12, 0.98), mats.goldMatte);
    trimMid.position.y = pillarHeight * 0.56;

    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.28, 1.16), mats.stone);
    cap.position.y = pillarHeight - 0.2;
    cap.castShadow = true;

    const goldCollar = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.08, 1.06), mats.gold);
    goldCollar.position.y = pillarHeight - 0.02;

    // Lantern atop each pillar
    const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.14, 8), mats.iron);
    lBase.position.y = pillarHeight + 0.09;
    const lCore = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.14, 0.42, 6), mats.glassWarm);
    lCore.position.y = pillarHeight + 0.36;
    const lRoof = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.24, 6), mats.iron);
    lRoof.position.y = pillarHeight + 0.67;
    const lFinial = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), mats.gold);
    lFinial.position.y = pillarHeight + 0.82;

    const halo = makeGlowSprite(textures.glowHalo, 2.75, 0.82);
    halo.position.y = pillarHeight + 0.38;
    glowSprites.push(halo);

    // Subtle festive bow on inner pillar face
    const bow = createBow(mats, 1.05);
    bow.position.set(0, pillarHeight - 0.62, 0.5);

    p.add(plinth, shaft, trimMid, cap, goldCollar, lBase, lCore, lRoof, lFinial, halo, bow);
    p.position.x = side * pillarOffset;
    return p;
  };

  group.add(buildPillar(-1), buildPillar(1));

  // Overhead ornate arch spanning the pillars
  const archSpan = pillarOffset - 0.42;
  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-archSpan, 3.85, 0),
    new THREE.Vector3(-archSpan * 0.62, 4.95, 0),
    new THREE.Vector3(0, 5.45, 0),
    new THREE.Vector3(archSpan * 0.62, 4.95, 0),
    new THREE.Vector3(archSpan, 3.85, 0),
  ]);
  const archMain = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 32, 0.085, 10, false), mats.iron);
  archMain.castShadow = true;
  group.add(archMain);

  const archGoldCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-archSpan, 4.02, 0),
    new THREE.Vector3(-archSpan * 0.62, 5.14, 0),
    new THREE.Vector3(0, 5.65, 0),
    new THREE.Vector3(archSpan * 0.62, 5.14, 0),
    new THREE.Vector3(archSpan, 4.02, 0),
  ]);
  const archGold = new THREE.Mesh(new THREE.TubeGeometry(archGoldCurve, 32, 0.045, 8, false), mats.gold);
  group.add(archGold);

  // Evergreen garland & warm bulbs draped along the arch
  const garlandCount = 26;
  const puffGeo = new THREE.DodecahedronGeometry(0.24, 0);
  const bulbGeo = new THREE.SphereGeometry(0.055, 8, 8);
  for (let i = 0; i <= garlandCount; i++) {
    const t = i / garlandCount;
    const pt = archCurve.getPoint(t);
    const puff = new THREE.Mesh(puffGeo, i % 2 === 0 ? mats.pineDark : mats.pineMid);
    puff.position.set(pt.x, pt.y - 0.02, 0.14 + (i % 2) * 0.06);
    puff.scale.set(1.25, 0.9, 0.85);
    puff.rotation.set(i * 0.4, i * 0.7, i * 0.2);
    group.add(puff);

    if (i % 2 === 0) {
      const bulb = new THREE.Mesh(bulbGeo, mats.warmBulb);
      bulb.position.set(pt.x, pt.y - 0.12, 0.34);
      group.add(bulb);
      if (i % 4 === 0) {
        const g = makeGlowSprite(textures.glowHalo, 0.68, 0.46);
        g.position.copy(bulb.position);
        glowSprites.push(g);
        group.add(g);
      }
    }
  }

  // Center golden star crest at apex of the arch
  const crestGroup = new THREE.Group();
  crestGroup.position.set(0, 5.95, 0.08);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.04, 10, 24), mats.gold);
  const starGeo = new THREE.OctahedronGeometry(0.22, 0);
  const star = new THREE.Mesh(starGeo, mats.warmBulb);
  star.scale.set(0.65, 1.45, 0.35);
  const starCross = new THREE.Mesh(starGeo, mats.warmBulb);
  starCross.scale.set(1.3, 0.55, 0.35);
  const crestHalo = makeGlowSprite(textures.glowHalo, 2.0, 0.75);
  glowSprites.push(crestHalo);
  crestGroup.add(ring, star, starCross, crestHalo);
  group.add(crestGroup);

  // Hinged wrought-iron & antique-gold gate doors
  const doorWidth = 2.38;
  const doorHeight = 3.55;
  const buildDoor = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * (pillarOffset - 0.46), 0.1, 0);

    const dir = -side; // Extends toward center x = 0
    const frameBarH = new THREE.BoxGeometry(doorWidth, 0.09, 0.09);
    const frameBarV = new THREE.BoxGeometry(0.09, doorHeight, 0.09);

    const outerV = new THREE.Mesh(frameBarV, mats.iron);
    outerV.position.set(dir * 0.045, doorHeight * 0.5, 0);
    const innerV = new THREE.Mesh(frameBarV, mats.iron);
    innerV.position.set(dir * (doorWidth - 0.045), doorHeight * 0.5, 0);

    const bottomH = new THREE.Mesh(frameBarH, mats.iron);
    bottomH.position.set(dir * doorWidth * 0.5, 0.08, 0);
    const midH = new THREE.Mesh(frameBarH, mats.goldMatte);
    midH.position.set(dir * doorWidth * 0.5, doorHeight * 0.48, 0);
    const topH = new THREE.Mesh(frameBarH, mats.iron);
    topH.position.set(dir * doorWidth * 0.5, doorHeight - 0.35, 0);

    pivot.add(outerV, innerV, bottomH, midH, topH);

    // Lower solid decorative kick panel
    const panel = new THREE.Mesh(new THREE.BoxGeometry(doorWidth - 0.12, 0.92, 0.05), mats.iron);
    panel.position.set(dir * doorWidth * 0.5, 0.54, 0);
    pivot.add(panel);

    const diamondGeo = new THREE.OctahedronGeometry(0.22, 0);
    const diamond = new THREE.Mesh(diamondGeo, mats.gold);
    diamond.scale.set(1.0, 1.0, 0.25);
    diamond.position.set(dir * doorWidth * 0.5, 0.54, 0.03);
    pivot.add(diamond);

    // Vertical spears with gold finials curving upward toward center
    const barCount = 7;
    const spearGeo = new THREE.CylinderGeometry(0.025, 0.025, doorHeight, 6);
    const finialGeo = new THREE.ConeGeometry(0.05, 0.22, 6);
    for (let i = 1; i < barCount; i++) {
      const f = i / barCount;
      const x = dir * (f * doorWidth);
      const rise = Math.pow(f, 0.85) * 0.58;
      const h = doorHeight - 0.3 + rise;
      const bar = new THREE.Mesh(spearGeo, mats.iron);
      bar.scale.set(1, h / doorHeight, 1);
      bar.position.set(x, h * 0.5, 0);
      const fin = new THREE.Mesh(finialGeo, mats.gold);
      fin.position.set(x, h + 0.11, 0);
      pivot.add(bar, fin);
    }

    // Antique gold scroll rings in upper gate
    const scrollRingGeo = new THREE.TorusGeometry(0.28, 0.024, 8, 18);
    const r1 = new THREE.Mesh(scrollRingGeo, mats.gold);
    r1.position.set(dir * doorWidth * 0.32, doorHeight * 0.68, 0);
    const r2 = new THREE.Mesh(scrollRingGeo, mats.gold);
    r2.position.set(dir * doorWidth * 0.68, doorHeight * 0.68, 0);
    pivot.add(r1, r2);

    // Door wreath accented with gold ribbon
    const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.11, 8, 18), mats.pineMid);
    wreath.position.set(dir * (doorWidth * 0.56), 2.15, 0.1);
    const wBow = createBow(mats, 0.68);
    wBow.position.set(dir * (doorWidth * 0.56), 1.72, 0.18);
    pivot.add(wreath, wBow);

    // Gold door handle ring near center
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 16), mats.gold);
    handle.position.set(dir * (doorWidth - 0.16), 1.32, 0.1);
    pivot.add(handle);

    return pivot;
  };

  const leftDoor = buildDoor(-1);
  const rightDoor = buildDoor(1);
  group.add(leftDoor, rightDoor);

  return { group, leftDoor, rightDoor, glowSprites };
}

/**
 * Victorian-inspired pathway lantern post with warm glowing glass core & halo sprite.
 */
export function createLanternPost(
  mats: MaterialPalette,
  textures: ProceduralTextureSet,
  height = 2.85,
): { group: THREE.Group; halo: THREE.Sprite } {
  const group = new THREE.Group();

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.45, 8), mats.iron);
  base.position.y = 0.225;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.032, 8, 16), mats.goldMatte);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.46;

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, height - 0.7, 8), mats.iron);
  pole.position.y = 0.45 + (height - 0.7) * 0.5;
  pole.castShadow = true;

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.08, 0.12, 8), mats.goldMatte);
  neck.position.y = height - 0.2;

  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.38, 6), mats.glassWarm);
  glass.position.y = height + 0.05;

  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.22, 6), mats.iron);
  roof.position.y = height + 0.34;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), mats.gold);
  finial.position.y = height + 0.47;

  const halo = makeGlowSprite(textures.glowHalo, 2.2, 0.68);
  halo.position.y = height + 0.06;

  group.add(base, collar, pole, neck, glass, roof, finial, halo, makeContactShadow(textures.contactShadow, 0.55, 0.55));
  return { group, halo };
}

/**
 * Multi-tiered evergreen hero pine tree with subtle snow caps and warm fairy bulbs.
 */
export function createDecoratedPine(
  mats: MaterialPalette,
  textures: ProceduralTextureSet,
  scale = 1,
  decorated = true,
): THREE.Group {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.3, 7), mats.trunk);
  trunk.position.y = 0.65;
  tree.add(trunk);

  const tiers = [
    { r: 1.65, h: 1.85, y: 1.65, mat: mats.pineDark },
    { r: 1.35, h: 1.65, y: 2.7, mat: mats.pineMid },
    { r: 1.05, h: 1.45, y: 3.65, mat: mats.pineDark },
    { r: 0.72, h: 1.25, y: 4.5, mat: mats.pineMid },
    { r: 0.42, h: 0.95, y: 5.2, mat: mats.pineDark },
  ];

  const snowGeo = new THREE.ConeGeometry(1.0, 0.42, 7);
  const bulbGeo = new THREE.SphereGeometry(0.055, 8, 8);
  const ornGeo = new THREE.SphereGeometry(0.085, 10, 10);

  tiers.forEach((t, idx) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 8), t.mat);
    cone.position.y = t.y;
    cone.rotation.y = idx * 0.48;
    cone.castShadow = true;
    tree.add(cone);

    // Subtle snow frosting on top cone ridge
    const snow = new THREE.Mesh(snowGeo, mats.snowCap);
    snow.scale.set(t.r * 0.66, 0.85, t.r * 0.66);
    snow.position.y = t.y + t.h * 0.34;
    snow.rotation.y = idx * 0.48 + 0.12;
    tree.add(snow);

    if (decorated && idx < 4) {
      const count = 4 - Math.floor(idx * 0.5);
      for (let b = 0; b < count; b++) {
        const angle = (b / count) * Math.PI * 2 + idx * 1.1;
        const rad = t.r * 0.82;
        const bx = Math.cos(angle) * rad;
        const bz = Math.sin(angle) * rad;
        const by = t.y - t.h * 0.25;
        const bulb = new THREE.Mesh(bulbGeo, b % 2 === 0 ? mats.warmBulb : mats.bulbDim);
        bulb.position.set(bx, by, bz);
        tree.add(bulb);

        if ((b + idx) % 2 === 0) {
          const orn = new THREE.Mesh(ornGeo, b % 3 === 0 ? mats.crimsonVelvet : mats.gold);
          orn.position.set(Math.cos(angle + 0.45) * rad * 0.96, by + 0.14, Math.sin(angle + 0.45) * rad * 0.96);
          tree.add(orn);
        }
      }
    }
  });

  tree.add(makeContactShadow(textures.contactShadow, 1.85, 1.85));
  tree.scale.setScalar(scale);
  return tree;
}

/**
 * Ornate beveled antique-gold gratitude frame standing on a slender wrought-iron easel
 * along the Path of Gratitude.
 */
export function createGratitudeFrame(
  romanNumeral: string,
  shortLine: string,
  mats: MaterialPalette,
  textures: ProceduralTextureSet,
  maxAnisotropy: number,
): THREE.Group {
  const group = new THREE.Group();
  const w = 1.9;
  const h = 2.4;
  const d = 0.12;

  // Slender easel stand
  const legGeo = new THREE.CylinderGeometry(0.032, 0.045, 2.25, 6);
  const legL = new THREE.Mesh(legGeo, mats.iron);
  legL.position.set(-0.62, 1.1, -0.08);
  legL.rotation.z = -0.06;
  const legR = new THREE.Mesh(legGeo, mats.iron);
  legR.position.set(0.62, 1.1, -0.08);
  legR.rotation.z = 0.06;
  const legBack = new THREE.Mesh(legGeo, mats.iron);
  legBack.scale.set(1, 0.96, 1);
  legBack.position.set(0, 1.02, -0.56);
  legBack.rotation.x = 0.36;

  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.075, 0.12), mats.goldMatte);
  crossbar.position.set(0, 1.12, 0.02);

  group.add(legL, legR, legBack, crossbar);

  // Frame housing centered comfortably at eye level
  const frameGroup = new THREE.Group();
  frameGroup.position.set(0, 2.34, 0.06);

  const backing = new THREE.Mesh(new THREE.BoxGeometry(w, h, d * 0.6), mats.iron);
  backing.position.z = -0.03;

  // Four beveled antique gold moldings
  const borderT = 0.15;
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(w + borderT, borderT, d), mats.gold);
  topBar.position.y = h * 0.5;
  const botBar = new THREE.Mesh(new THREE.BoxGeometry(w + borderT, borderT, d), mats.gold);
  botBar.position.y = -h * 0.5;
  const leftBar = new THREE.Mesh(new THREE.BoxGeometry(borderT, h + borderT, d), mats.gold);
  leftBar.position.x = -w * 0.5;
  const rightBar = new THREE.Mesh(new THREE.BoxGeometry(borderT, h + borderT, d), mats.gold);
  rightBar.position.x = w * 0.5;

  // Illuminated engraved parchment plaque inside frame
  const plaqueTex = createPlaqueTexture(romanNumeral, shortLine, maxAnisotropy);
  const plaqueMat = new THREE.MeshStandardMaterial({
    map: plaqueTex,
    emissive: 0xffe0a6,
    emissiveMap: plaqueTex,
    emissiveIntensity: 0.42,
    roughness: 0.55,
    metalness: 0.12,
  });
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(w - borderT * 0.7, h - borderT * 0.7), plaqueMat);
  plaque.position.z = 0.015;

  // Small brass gallery lamp mounted above the frame casting warm aura
  const lampArm = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.34), mats.goldMatte);
  lampArm.position.set(0, h * 0.5 + 0.14, 0.12);
  const lampHood = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.72, 10), mats.gold);
  lampHood.rotation.z = Math.PI / 2;
  lampHood.position.set(0, h * 0.5 + 0.14, 0.28);
  const lampBulb = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.62, 8), mats.warmBulb);
  lampBulb.rotation.z = Math.PI / 2;
  lampBulb.position.set(0, h * 0.5 + 0.11, 0.28);

  const halo = makeGlowSprite(textures.glowHalo, 1.9, 0.42);
  halo.position.set(0, h * 0.5 - 0.1, 0.35);

  frameGroup.add(backing, topBar, botBar, leftBar, rightBar, plaque, lampArm, lampHood, lampBulb, halo);
  group.add(frameGroup, makeContactShadow(textures.contactShadow, 1.25, 0.9));

  return group;
}

/**
 * Scene 3 centerpiece: Grand evergreen archway and museum-grade antique-gold portrait
 * frame displaying the uncle's uploaded photo at its EXACT natural aspect ratio (no cropping!).
 */
export function createPortraitSanctuary(
  portraitTexture: THREE.Texture | null,
  aspectRatio: number,
  mats: MaterialPalette,
  textures: ProceduralTextureSet,
): { group: THREE.Group; photoMesh: THREE.Mesh } {
  const group = new THREE.Group();

  // Compute exact frame dimensions preserving full head & vertical portrait aspect
  const photoHeight = 3.55;
  const photoWidth = photoHeight * aspectRatio; // ~2.08
  const frameBorder = 0.22;

  // Raised circular marble/stone sanctuary dais
  const dais1 = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.65, 0.18, 36), mats.stone);
  dais1.position.y = 0.09;
  dais1.receiveShadow = true;
  const daisTrim = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.04, 10, 48), mats.goldMatte);
  daisTrim.rotation.x = Math.PI / 2;
  daisTrim.position.y = 0.19;
  group.add(dais1, daisTrim);

  // Sculpted evergreen sanctuary arch behind portrait
  const archCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.65, 0.18, -0.35),
    new THREE.Vector3(-2.7, 3.6, -0.35),
    new THREE.Vector3(-1.8, 5.45, -0.35),
    new THREE.Vector3(0, 6.05, -0.35),
    new THREE.Vector3(1.8, 5.45, -0.35),
    new THREE.Vector3(2.7, 3.6, -0.35),
    new THREE.Vector3(2.65, 0.18, -0.35),
  ]);
  const archIron = new THREE.Mesh(new THREE.TubeGeometry(archCurve, 40, 0.09, 10, false), mats.goldMatte);
  group.add(archIron);

  const puffGeo = new THREE.DodecahedronGeometry(0.32, 0);
  const bulbGeo = new THREE.SphereGeometry(0.06, 8, 8);
  for (let i = 0; i <= 34; i++) {
    const pt = archCurve.getPoint(i / 34);
    const puff = new THREE.Mesh(puffGeo, i % 2 === 0 ? mats.pineDark : mats.pineMid);
    puff.position.set(pt.x, pt.y, pt.z);
    puff.scale.set(1.15, 0.95, 0.85);
    puff.rotation.set(i * 0.5, i * 0.7, i * 0.25);
    group.add(puff);
    if (i % 2 === 0) {
      const bulb = new THREE.Mesh(bulbGeo, mats.warmBulb);
      bulb.position.set(pt.x * 0.93, pt.y, pt.z + 0.26);
      group.add(bulb);
    }
  }

  // Ornate pedestal beneath portrait frame
  const ped = new THREE.Mesh(new THREE.BoxGeometry(photoWidth + 0.68, 1.32, 0.65), mats.stone);
  ped.position.set(0, 0.18 + 0.66, 0);
  ped.castShadow = true;
  ped.receiveShadow = true;
  const pedTrim = new THREE.Mesh(new THREE.BoxGeometry(photoWidth + 0.82, 0.12, 0.78), mats.gold);
  pedTrim.position.set(0, 1.54, 0);
  const pedBaseTrim = new THREE.Mesh(new THREE.BoxGeometry(photoWidth + 0.82, 0.12, 0.78), mats.goldMatte);
  pedBaseTrim.position.set(0, 0.24, 0);
  group.add(ped, pedTrim, pedBaseTrim);

  // Portrait frame centered cleanly above pedestal
  const frameY = 1.62 + photoHeight * 0.5 + frameBorder;
  const frameGroup = new THREE.Group();
  frameGroup.position.set(0, frameY, 0.02);

  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(photoWidth + frameBorder * 1.4, photoHeight + frameBorder * 1.4, 0.14),
    mats.iron,
  );
  backing.position.z = -0.08;

  const dOuter = 0.24;
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(photoWidth + frameBorder * 2, frameBorder, dOuter), mats.gold);
  topBar.position.y = photoHeight * 0.5 + frameBorder * 0.5;
  const botBar = new THREE.Mesh(new THREE.BoxGeometry(photoWidth + frameBorder * 2, frameBorder, dOuter), mats.gold);
  botBar.position.y = -photoHeight * 0.5 - frameBorder * 0.5;
  const leftBar = new THREE.Mesh(new THREE.BoxGeometry(frameBorder, photoHeight + frameBorder * 2, dOuter), mats.gold);
  leftBar.position.x = -photoWidth * 0.5 - frameBorder * 0.5;
  const rightBar = new THREE.Mesh(new THREE.BoxGeometry(frameBorder, photoHeight + frameBorder * 2, dOuter), mats.gold);
  rightBar.position.x = photoWidth * 0.5 + frameBorder * 0.5;

  // Inner fillet lip for museum depth
  const fLip = 0.055;
  const iTop = new THREE.Mesh(new THREE.BoxGeometry(photoWidth + fLip * 2, fLip, 0.14), mats.goldMatte);
  iTop.position.set(0, photoHeight * 0.5 + fLip * 0.5, 0.05);
  const iBot = new THREE.Mesh(new THREE.BoxGeometry(photoWidth + fLip * 2, fLip, 0.14), mats.goldMatte);
  iBot.position.set(0, -photoHeight * 0.5 - fLip * 0.5, 0.05);
  const iLeft = new THREE.Mesh(new THREE.BoxGeometry(fLip, photoHeight + fLip * 2, 0.14), mats.goldMatte);
  iLeft.position.set(-photoWidth * 0.5 - fLip * 0.5, 0, 0.05);
  const iRight = new THREE.Mesh(new THREE.BoxGeometry(fLip, photoHeight + fLip * 2, 0.14), mats.goldMatte);
  iRight.position.set(photoWidth * 0.5 + fLip * 0.5, 0, 0.05);

  // Corner crown medallions
  const cornerGeo = new THREE.OctahedronGeometry(0.14, 0);
  const cornerCoords = [
    [-photoWidth * 0.5 - frameBorder * 0.5, photoHeight * 0.5 + frameBorder * 0.5],
    [photoWidth * 0.5 + frameBorder * 0.5, photoHeight * 0.5 + frameBorder * 0.5],
    [-photoWidth * 0.5 - frameBorder * 0.5, -photoHeight * 0.5 - frameBorder * 0.5],
    [photoWidth * 0.5 + frameBorder * 0.5, -photoHeight * 0.5 - frameBorder * 0.5],
  ];
  cornerCoords.forEach(([cx, cy]) => {
    const med = new THREE.Mesh(cornerGeo, mats.gold);
    med.scale.set(1, 1, 0.45);
    med.position.set(cx, cy, 0.14);
    frameGroup.add(med);
  });

  // Top gallery crest light
  const lampHood = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.15, 10), mats.gold);
  lampHood.rotation.z = Math.PI / 2;
  lampHood.position.set(0, photoHeight * 0.5 + frameBorder + 0.12, 0.34);
  const lampBulb = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.0, 8), mats.warmBulb);
  lampBulb.rotation.z = Math.PI / 2;
  lampBulb.position.set(0, photoHeight * 0.5 + frameBorder + 0.08, 0.34);
  const glow = makeGlowSprite(textures.glowHalo, 3.4, 0.42);
  glow.position.set(0, photoHeight * 0.5 + 0.15, 0.36);

  // Exact portrait plane — MeshBasicMaterial with warm light tone so uncle's face
  // stays natural, crisp, true-to-life, and never darkened or washed out.
  const photoMat = new THREE.MeshBasicMaterial({
    color: portraitTexture ? 0xfaf6ee : 0x163628,
    map: portraitTexture || undefined,
    toneMapped: false,
  });
  const photoMesh = new THREE.Mesh(new THREE.PlaneGeometry(photoWidth, photoHeight), photoMat);
  photoMesh.position.z = 0.035;

  frameGroup.add(backing, topBar, botBar, leftBar, rightBar, iTop, iBot, iLeft, iRight, lampHood, lampBulb, glow, photoMesh);
  group.add(frameGroup);

  // Flanking brass sanctuary lanterns on low stands
  [-1, 1].forEach((side) => {
    const post = createLanternPost(mats, textures, 2.35);
    post.group.position.set(side * 2.15, 0.18, 0.65);
    group.add(post.group);
  });

  // Subtle evergreen bushes at base corners
  const bushGeo = new THREE.DodecahedronGeometry(0.45, 0);
  [-1.55, -1.15, 1.15, 1.55].forEach((bx, idx) => {
    const bush = new THREE.Mesh(bushGeo, idx % 2 === 0 ? mats.pineDark : mats.pineMid);
    bush.position.set(bx, 0.46, 0.5);
    bush.scale.set(1.2, 0.78, 0.9);
    group.add(bush);
  });

  return { group, photoMesh };
}

/**
 * Scene 5 centerpiece: Towering, richly adorned Christmas Tree with spiral gold ribbon,
 * twinkling warm lights, satin gold/crimson baubles, and radiant Bethlehem star.
 */
export function createGrandChristmasTree(
  mats: MaterialPalette,
  textures: ProceduralTextureSet,
): { group: THREE.Group; starHalo: THREE.Sprite; bulbMeshes: THREE.Mesh[] } {
  const group = new THREE.Group();
  const bulbMeshes: THREE.Mesh[] = [];

  // Broad raised tree base skirt in crimson velvet & gold trim
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.1, 0.22, 28), mats.crimsonVelvet);
  skirt.position.y = 0.11;
  skirt.receiveShadow = true;
  const skirtTrim = new THREE.Mesh(new THREE.TorusGeometry(2.62, 0.05, 8, 36), mats.gold);
  skirtTrim.rotation.x = Math.PI / 2;
  skirtTrim.position.y = 0.22;
  group.add(skirt, skirtTrim);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.55, 2.2, 10), mats.trunk);
  trunk.position.y = 1.1;
  group.add(trunk);

  const tiers = [
    { r: 3.35, h: 2.8, y: 2.45, mat: mats.pineDark },
    { r: 2.85, h: 2.55, y: 3.75, mat: mats.pineMid },
    { r: 2.35, h: 2.35, y: 4.95, mat: mats.pineDark },
    { r: 1.85, h: 2.1, y: 6.05, mat: mats.pineMid },
    { r: 1.35, h: 1.85, y: 7.1, mat: mats.pineDark },
    { r: 0.85, h: 1.55, y: 8.05, mat: mats.pineMid },
    { r: 0.48, h: 1.1, y: 8.85, mat: mats.pineDark },
  ];

  const bulbGeo = new THREE.SphereGeometry(0.085, 8, 8);
  const ornGeo = new THREE.SphereGeometry(0.14, 12, 12);

  tiers.forEach((t, idx) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(t.r, t.h, 12), t.mat);
    cone.position.y = t.y;
    cone.rotation.y = idx * 0.42;
    cone.castShadow = true;
    group.add(cone);

    const snow = new THREE.Mesh(new THREE.ConeGeometry(t.r * 0.62, 0.42, 10), mats.snowCap);
    snow.position.y = t.y + t.h * 0.36;
    snow.rotation.y = idx * 0.42 + 0.15;
    group.add(snow);

    const count = Math.max(5, 11 - idx);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + idx * 0.7;
      const rad = t.r * 0.85;
      const bx = Math.cos(a) * rad;
      const bz = Math.sin(a) * rad;
      const by = t.y - t.h * 0.25 + (i % 2) * 0.28;
      const bulb = new THREE.Mesh(bulbGeo, i % 2 === 0 ? mats.warmBulb : mats.bulbDim);
      bulb.position.set(bx, by, bz);
      group.add(bulb);
      bulbMeshes.push(bulb);

      if (i % 2 === 0) {
        const oa = a + 0.28;
        const orn = new THREE.Mesh(ornGeo, (i + idx) % 4 === 0 ? mats.crimsonVelvet : mats.gold);
        orn.position.set(Math.cos(oa) * (rad * 0.96), by - 0.08, Math.sin(oa) * (rad * 0.96));
        group.add(orn);
      }
    }
  });

  // Spiral antique-gold ribbon garland wrapping gracefully up the tree
  const spiralPts: THREE.Vector3[] = [];
  const turns = 4.2;
  const steps = 68;
  for (let i = 0; i <= steps; i++) {
    const f = i / steps;
    const angle = f * Math.PI * 2 * turns;
    const y = 1.45 + f * 7.45;
    const r = (1 - f) * 3.15 + 0.32;
    spiralPts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
  }
  const garland = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiralPts), 72, 0.055, 8, false),
    mats.gold,
  );
  group.add(garland);

  // Radiant Bethlehem Star atop the tree
  const starGroup = new THREE.Group();
  starGroup.position.set(0, 9.7, 0);
  const starCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), mats.warmBulb);
  starCore.scale.set(0.6, 1.55, 0.35);
  const starH = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), mats.warmBulb);
  starH.scale.set(1.35, 0.52, 0.35);
  const starRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.05, 10, 24), mats.gold);
  const starHalo = makeGlowSprite(textures.glowHalo, 4.4, 0.85);
  starGroup.add(starRing, starCore, starH, starHalo);
  group.add(starGroup);

  // Soft warm glow halos orbiting the mid-tree
  [
    [1.8, 3.8, 1.8],
    [-1.9, 4.4, 1.5],
    [0.8, 6.2, 1.6],
    [-1.1, 6.7, 1.1],
  ].forEach(([gx, gy, gz]) => {
    const h = makeGlowSprite(textures.glowHalo, 2.6, 0.36);
    h.position.set(gx, gy, gz);
    group.add(h);
  });

  return { group, starHalo, bulbMeshes };
}

/**
 * Interactive crimson velvet & antique-gold wrapped Christmas gift box.
 * Lid physically hinges back and lifts when opened, unleashing a warm golden light beam.
 */
export interface GiftBoxHandle {
  group: THREE.Group;
  lidPivot: THREE.Group;
  innerGlowMesh: THREE.Mesh;
  innerHalo: THREE.Sprite;
  beamMesh: THREE.Mesh;
  burstPoints: THREE.Points;
  burstSeeds: Float32Array;
}

export function createGiftBox(
  mats: MaterialPalette,
  textures: ProceduralTextureSet,
): GiftBoxHandle {
  const group = new THREE.Group();

  // Subtle low circular plinth holding the gift prominently
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.65, 0.24, 32), mats.stone);
  plinth.position.y = 0.12;
  plinth.receiveShadow = true;
  const plinthTrim = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.038, 8, 36), mats.gold);
  plinthTrim.rotation.x = Math.PI / 2;
  plinthTrim.position.y = 0.24;
  group.add(plinth, plinthTrim);

  const boxW = 1.48;
  const boxH = 1.18;
  const boxD = 1.48;
  const baseY = 0.24;

  // Hollowed box body (4 walls + floor so glowing interior is visible when opened)
  const wallT = 0.08;
  const floor = new THREE.Mesh(new THREE.BoxGeometry(boxW, wallT, boxD), mats.crimsonVelvet);
  floor.position.y = baseY + wallT * 0.5;
  const wallFront = new THREE.Mesh(new THREE.BoxGeometry(boxW, boxH, wallT), mats.crimsonVelvet);
  wallFront.position.set(0, baseY + boxH * 0.5, boxD * 0.5 - wallT * 0.5);
  wallFront.castShadow = true;
  const wallBack = new THREE.Mesh(new THREE.BoxGeometry(boxW, boxH, wallT), mats.crimsonVelvet);
  wallBack.position.set(0, baseY + boxH * 0.5, -boxD * 0.5 + wallT * 0.5);
  const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(wallT, boxH, boxD), mats.crimsonVelvet);
  wallLeft.position.set(-boxW * 0.5 + wallT * 0.5, baseY + boxH * 0.5, 0);
  const wallRight = new THREE.Mesh(new THREE.BoxGeometry(wallT, boxH, boxD), mats.crimsonVelvet);
  wallRight.position.set(boxW * 0.5 - wallT * 0.5, baseY + boxH * 0.5, 0);

  // Antique-gold satin vertical ribbons wrapping the box
  const ribbonX = new THREE.Mesh(new THREE.BoxGeometry(boxW + 0.03, boxH + 0.02, 0.22), mats.gold);
  ribbonX.position.set(0, baseY + boxH * 0.5, 0);
  const ribbonZ = new THREE.Mesh(new THREE.BoxGeometry(0.22, boxH + 0.02, boxD + 0.03), mats.gold);
  ribbonZ.position.set(0, baseY + boxH * 0.5, 0);

  // Inner radiant gold cushion
  const innerGlowMat = new THREE.MeshBasicMaterial({
    color: 0xffe4a0,
    transparent: true,
    opacity: 0.35,
  });
  const innerGlowMesh = new THREE.Mesh(
    new THREE.BoxGeometry(boxW - wallT * 2.2, boxH * 0.72, boxD - wallT * 2.2),
    innerGlowMat,
  );
  innerGlowMesh.position.set(0, baseY + boxH * 0.42, 0);

  // Hinged lid pivoting from rear edge
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, baseY + boxH, -boxD * 0.5);

  const lidW = boxW + 0.14;
  const lidD = boxD + 0.14;
  const lidH = 0.28;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(lidW, lidH, lidD), mats.crimsonVelvet);
  lid.position.set(0, lidH * 0.5, boxD * 0.5);
  lid.castShadow = true;

  const lidRibX = new THREE.Mesh(new THREE.BoxGeometry(lidW + 0.03, lidH + 0.03, 0.23), mats.gold);
  lidRibX.position.set(0, lidH * 0.5, boxD * 0.5);
  const lidRibZ = new THREE.Mesh(new THREE.BoxGeometry(0.23, lidH + 0.03, lidD + 0.03), mats.gold);
  lidRibZ.position.set(0, lidH * 0.5, boxD * 0.5);

  // Double-loop sculptural gold bow on top of the lid
  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, lidH + 0.06, boxD * 0.5);
  const loopGeo = new THREE.TorusGeometry(0.28, 0.065, 10, 22);
  for (let i = 0; i < 4; i++) {
    const loop = new THREE.Mesh(loopGeo, mats.gold);
    loop.rotation.y = (i * Math.PI) / 2 + Math.PI / 4;
    loop.rotation.z = 0.55;
    loop.position.set(
      Math.cos((i * Math.PI) / 2 + Math.PI / 4) * 0.22,
      0.16,
      Math.sin((i * Math.PI) / 2 + Math.PI / 4) * 0.22,
    );
    bowGroup.add(loop);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), mats.gold);
  knot.position.y = 0.1;
  bowGroup.add(knot);
  lidPivot.add(lid, lidRibX, lidRibZ, bowGroup);

  // Soft rising golden halo & volumetric light cone when opened
  const innerHalo = makeGlowSprite(textures.glowHalo, 3.8, 0.48);
  innerHalo.position.set(0, baseY + boxH + 0.25, 0);

  const beamGeo = new THREE.CylinderGeometry(1.9, 0.55, 5.8, 24, 1, true);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffd584,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.position.set(0, baseY + boxH + 2.5, 0);

  // Rising golden sparkles burst when the gift opens
  const count = 90;
  const positions = new Float32Array(count * 3);
  const burstSeeds = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + (i % 7) * 0.37;
    const speed = 0.6 + ((i * 37) % 100) / 100;
    positions[i * 3] = 0;
    positions[i * 3 + 1] = baseY + boxH;
    positions[i * 3 + 2] = 0;
    burstSeeds[i * 3] = Math.cos(angle) * speed;
    burstSeeds[i * 3 + 1] = 1.6 + ((i * 53) % 100) / 45;
    burstSeeds[i * 3 + 2] = Math.sin(angle) * speed;
  }
  const bGeo = new THREE.BufferGeometry();
  bGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const bMat = new THREE.PointsMaterial({
    map: textures.glowHalo,
    size: 0.38,
    color: 0xffdf99,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const burstPoints = new THREE.Points(bGeo, bMat);
  burstPoints.frustumCulled = false;

  group.add(
    floor,
    wallFront,
    wallBack,
    wallLeft,
    wallRight,
    ribbonX,
    ribbonZ,
    innerGlowMesh,
    lidPivot,
    innerHalo,
    beamMesh,
    burstPoints,
  );

  return {
    group,
    lidPivot,
    innerGlowMesh,
    innerHalo,
    beamMesh,
    burstPoints,
    burstSeeds,
  };
}
