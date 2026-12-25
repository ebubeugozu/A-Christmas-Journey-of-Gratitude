import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { GIFT_CONTENT } from '../config/giftContent';
import { createProceduralTextures } from './createTextures';
import {
  createChristmasGate,
  createDecoratedPine,
  createGiftBox,
  createGrandChristmasTree,
  createGratitudeFrame,
  createLanternPost,
  createMaterialPalette,
  createPortraitSanctuary,
} from './buildAssets';

export interface JourneySceneCallbacks {
  onReady?: () => void;
  onContextLost?: () => void;
  onPortraitError?: () => void;
}

// Reusable scratch math objects (zero allocations inside render loop)
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _camLookCurrent = new THREE.Vector3(0, 2.35, 3.0);
const _colorBg = new THREE.Color();
const _colorFog = new THREE.Color();
const _colorKey = new THREE.Color();
const _colorHemiSky = new THREE.Color();
const _colorHemiGround = new THREE.Color();

const BG_NIGHT = new THREE.Color(0x06150f);
const BG_DAWN = new THREE.Color(0x232418);
const BG_FINALE = new THREE.Color(0x162118);

const FOG_NIGHT = new THREE.Color(0x081a13);
const FOG_DAWN = new THREE.Color(0x3a2e1e);
const FOG_FINALE = new THREE.Color(0x24261a);

const KEY_NIGHT = new THREE.Color(0xffe0b2);
const KEY_DAWN = new THREE.Color(0xffd28c);

const HEMI_SKY_NIGHT = new THREE.Color(0x4b6a70);
const HEMI_SKY_DAWN = new THREE.Color(0xe6be8a);
const HEMI_GROUND_NIGHT = new THREE.Color(0x1a281e);
const HEMI_GROUND_DAWN = new THREE.Color(0x3d3020);

// Waypoint camera path along the entire Christmas journey (0.0 → 1.0)
interface CameraKeyframe {
  p: number;
  pos: [number, number, number];
  look: [number, number, number];
}

const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // Scene 1: Outside the closed illuminated Christmas gate
  { p: 0.0, pos: [0, 2.65, 14.4], look: [0, 2.85, 4.0] },
  // Gate swings open and camera glides through
  { p: 0.14, pos: [0, 2.45, 5.2], look: [0, 2.35, -6.0] },
  // Scene 2: Path of Gratitude — gently pauses near each frame
  { p: 0.24, pos: [-0.35, 2.3, -1.6], look: [-1.45, 2.3, -8.5] },
  { p: 0.34, pos: [0.35, 2.3, -11.4], look: [1.45, 2.3, -18.5] },
  { p: 0.44, pos: [-0.35, 2.3, -21.4], look: [-1.45, 2.3, -28.5] },
  { p: 0.54, pos: [0.35, 2.3, -31.4], look: [1.45, 2.3, -38.5] },
  // Approach Uncle's Portrait Sanctuary
  { p: 0.61, pos: [0, 2.6, -42.5], look: [0, 3.15, -53.5] },
  // Scene 3: Pause directly facing Uncle's portrait so his face & red cap are regal and clear
  { p: 0.67, pos: [0, 3.15, -45.4], look: [0, 3.25, -53.5] },
  { p: 0.72, pos: [0, 3.15, -45.7], look: [0, 3.25, -53.5] },
  // Graceful arc around the side of the sanctuary into the brighter dawn clearing
  { p: 0.77, pos: [4.2, 2.9, -54.5], look: [0, 2.8, -68.0] },
  // Scene 4: Wishes for You and Your Family — warm brighter clearing overlooking the distant tree
  { p: 0.82, pos: [1.2, 2.85, -64.5], look: [0, 3.35, -83.5] },
  { p: 0.88, pos: [0, 2.75, -70.5], look: [0, 3.65, -89.0] },
  // Scene 5: Final Christmas Gift framed beneath the entire towering tree and Bethlehem star
  { p: 0.99, pos: [0, 2.65, -74.6], look: [0, 3.85, -90.5] },
  { p: 1.0, pos: [0, 2.65, -74.6], look: [0, 3.85, -90.5] },
];

function sampleKeyframes(p: number, outPos: THREE.Vector3, outLook: THREE.Vector3) {
  const clamped = THREE.MathUtils.clamp(p, 0, 1);
  let i = 0;
  while (i < CAMERA_KEYFRAMES.length - 2 && clamped > CAMERA_KEYFRAMES[i + 1].p) {
    i++;
  }
  const a = CAMERA_KEYFRAMES[i];
  const b = CAMERA_KEYFRAMES[i + 1];
  const span = Math.max(0.0001, b.p - a.p);
  const t = THREE.MathUtils.clamp((clamped - a.p) / span, 0, 1);
  // Smooth cubic ease within segment for gentle acceleration and dignified reading pauses
  const s = t * t * (3 - 2 * t);

  outPos.set(
    THREE.MathUtils.lerp(a.pos[0], b.pos[0], s),
    THREE.MathUtils.lerp(a.pos[1], b.pos[1], s),
    THREE.MathUtils.lerp(a.pos[2], b.pos[2], s),
  );
  outLook.set(
    THREE.MathUtils.lerp(a.look[0], b.look[0], s),
    THREE.MathUtils.lerp(a.look[1], b.look[1], s),
    THREE.MathUtils.lerp(a.look[2], b.look[2], s),
  );
}

function detectSoftwareGl(): boolean {
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function canCreateWebGLContext(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export class JourneyScene {
  private container: HTMLElement;
  private callbacks: JourneySceneCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private isSoftwareGl: boolean;
  private pmremEnv: THREE.WebGLRenderTarget;
  private frameId = 0;
  private timeoutId = 0;
  private disposed = false;
  private clock = new THREE.Clock();
  private reducedMotion = false;

  // Scroll & interactive state (updated from React without recreating scene)
  private targetProgress = 0;
  private currentProgress = 0;
  private giftOpenTarget = 0;
  private giftOpenAmount = 0;
  private giftOpenElapsed = 0;

  // Scene references for animation
  private gateLeft: THREE.Group;
  private gateRight: THREE.Group;
  private keyLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private dawnLight: THREE.PointLight;
  private portraitSpot: THREE.PointLight;
  private giftGlowLight: THREE.PointLight;
  private giftHandle: ReturnType<typeof createGiftBox>;
  private starHalo: THREE.Sprite;
  private treeBulbs: THREE.Mesh[];
  private lanternHalos: THREE.Sprite[] = [];
  private snowPoints: THREE.Points;
  private snowBasePositions: Float32Array;
  private emberPoints: THREE.Points;
  private emberBasePositions: Float32Array;
  private cleanupFns: Array<() => void> = [];

  constructor(container: HTMLElement, callbacks: JourneySceneCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();
    this.reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const width = Math.max(1, container.clientWidth || window.innerWidth);
    const height = Math.max(1, container.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';

    container.appendChild(this.renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      this.callbacks.onContextLost?.();
    };
    this.renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);
    this.cleanupFns.push(() =>
      this.renderer.domElement.removeEventListener('webglcontextlost', onContextLost, false),
    );

    this.scene = new THREE.Scene();
    this.scene.background = BG_NIGHT.clone();
    this.scene.fog = new THREE.FogExp2(FOG_NIGHT.getHex(), 0.025);

    // Studio environment map for rich metallic antique-gold reflections
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.pmremEnv = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.pmremEnv.texture;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(this.computeFov(width, height), width / height, 0.1, 160);
    this.camera.position.set(0, 2.65, 14.4);
    _camLookCurrent.set(0, 2.85, 4.0);
    this.camera.lookAt(_camLookCurrent);

    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    const textures = createProceduralTextures(maxAniso);
    const mats = createMaterialPalette(textures);
    this.cleanupFns.push(() => {
      textures.dispose();
      mats.dispose();
    });

    // === Lighting Rig ===
    this.hemiLight = new THREE.HemisphereLight(
      HEMI_SKY_NIGHT.getHex(),
      HEMI_GROUND_NIGHT.getHex(),
      0.85,
    );
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(KEY_NIGHT.getHex(), 1.35);
    this.keyLight.position.set(14, 24, 16);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.width = 1024;
    this.keyLight.shadow.mapSize.height = 1024;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.03;
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 90;
    const sd = 26;
    this.keyLight.shadow.camera.left = -sd;
    this.keyLight.shadow.camera.right = sd;
    this.keyLight.shadow.camera.top = sd;
    this.keyLight.shadow.camera.bottom = -sd;
    this.scene.add(this.keyLight);

    // Subtle warm gate glow pool
    const gateLight = new THREE.PointLight(0xffb454, 16, 18, 1.5);
    gateLight.position.set(0, 4.0, 5.8);
    this.scene.add(gateLight);

    // Warm gallery light highlighting Uncle's Portrait Sanctuary
    this.portraitSpot = new THREE.PointLight(0xffcf86, 14, 16, 1.4);
    this.portraitSpot.position.set(0, 4.6, -49.2);
    this.scene.add(this.portraitSpot);

    // Warm dawn clearing light for Scene 4
    this.dawnLight = new THREE.PointLight(0xffcc78, 12, 34, 1.1);
    this.dawnLight.position.set(0, 9.5, -72);
    this.scene.add(this.dawnLight);

    // Finale glowing gift & tree light
    this.giftGlowLight = new THREE.PointLight(0xffba5c, 18, 26, 1.3);
    this.giftGlowLight.position.set(0, 3.2, -85.5);
    this.scene.add(this.giftGlowLight);

    // === Continuous Ground & Cobblestone Pathway ===
    const groundGeo = new THREE.PlaneGeometry(140, 180);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0xbac7c0,
      map: textures.snowColor,
      roughnessMap: textures.snowRoughness,
      roughness: 0.9,
      metalness: 0.02,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.set(0, 0, -45);
    ground.receiveShadow = true;
    this.scene.add(ground);

    const pathGeo = new THREE.PlaneGeometry(4.4, 118);
    pathGeo.rotateX(-Math.PI / 2);
    const pathMat = new THREE.MeshStandardMaterial({
      color: 0x9ea39d,
      map: textures.pathwayColor,
      roughnessMap: textures.pathwayRoughness,
      roughness: 0.78,
      metalness: 0.06,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const path = new THREE.Mesh(pathGeo, pathMat);
    path.position.set(0, 0.015, -36);
    path.receiveShadow = true;
    this.scene.add(path);

    // === Scene 1: Grand Christmas Gate ===
    const gate = createChristmasGate(mats, textures);
    gate.group.position.set(0, 0, 4.0);
    this.scene.add(gate.group);
    this.gateLeft = gate.leftDoor;
    this.gateRight = gate.rightDoor;
    this.lanternHalos.push(...gate.glowSprites);

    // Low hedge / iron side wings extending naturally from the gate pillars
    const wingGeo = new THREE.BoxGeometry(10, 1.35, 0.25);
    const wingLeft = new THREE.Mesh(wingGeo, mats.iron);
    wingLeft.position.set(-8.2, 0.68, 4.0);
    const wingRight = new THREE.Mesh(wingGeo, mats.iron);
    wingRight.position.set(8.2, 0.68, 4.0);
    this.scene.add(wingLeft, wingRight);

    // Framing decorated evergreens near the entrance
    [
      [-5.2, 5.2, 1.15],
      [5.2, 5.2, 1.18],
      [-7.2, 8.8, 1.32],
      [7.2, 8.8, 1.28],
    ].forEach(([tx, tz, sc]) => {
      const p = createDecoratedPine(mats, textures, sc, true);
      p.position.set(tx, 0, tz);
      this.scene.add(p);
    });

    // === Pathway Lantern Posts ===
    const lanternZs = [9.2, -0.5, -10.5, -20.5, -30.5, -40.5, -62.0, -72.0, -82.0];
    lanternZs.forEach((lz) => {
      [-3.15, 3.15].forEach((lx) => {
        const post = createLanternPost(mats, textures, 2.75);
        post.group.position.set(lx, 0, lz);
        this.scene.add(post.group);
        this.lanternHalos.push(post.halo);
      });
    });

    // === Scene 2: Four Ornate Golden Gratitude Frames ===
    const frameLayout = [
      { z: -8.2, x: -2.15, rotY: 0.42 },
      { z: -18.2, x: 2.15, rotY: -0.42 },
      { z: -28.2, x: -2.15, rotY: 0.42 },
      { z: -38.2, x: 2.15, rotY: -0.42 },
    ];
    GIFT_CONTENT.scene2Path.forEach((msg, idx) => {
      const cfg = frameLayout[idx];
      const frame = createGratitudeFrame(
        msg.label,
        msg.scriptAccent || msg.body.slice(0, 42),
        mats,
        textures,
        maxAniso,
      );
      frame.position.set(cfg.x, 0, cfg.z);
      frame.rotation.y = cfg.rotY;
      this.scene.add(frame);
    });

    // Decorated hero pine trees flanking the path
    const heroPines: Array<[number, number, number]> = [
      [-6.5, -4, 1.15],
      [6.8, -5, 1.2],
      [-7.2, -15, 1.28],
      [6.8, -16, 1.12],
      [-6.6, -26, 1.22],
      [7.4, -27, 1.3],
      [-7.0, -37, 1.18],
      [6.6, -38, 1.26],
      [-8.2, -52, 1.38],
      [8.2, -52, 1.35],
      [-9.0, -68, 1.4],
      [9.0, -68, 1.42],
      [-7.6, -86, 1.45],
      [7.6, -86, 1.48],
    ];
    heroPines.forEach(([x, z, sc]) => {
      const tree = createDecoratedPine(mats, textures, sc, true);
      tree.position.set(x, 0, z);
      this.scene.add(tree);
    });

    // === Scene 3: Uncle's Portrait Sanctuary ===
    const sanctuary = createPortraitSanctuary(
      null,
      GIFT_CONTENT.portrait.aspectRatio,
      mats,
      textures,
    );
    sanctuary.group.position.set(0, 0, -53.5);
    this.scene.add(sanctuary.group);

    // Load Uncle's uploaded portrait WebP texture with SRGBColorSpace & zero cropping
    const loader = new THREE.TextureLoader();
    loader.load(
      GIFT_CONTENT.portrait.src,
      (tex) => {
        if (this.disposed) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAniso;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        const pMat = sanctuary.photoMesh.material as THREE.MeshBasicMaterial;
        pMat.map = tex;
        pMat.color.setHex(0xfaf6ee);
        pMat.needsUpdate = true;
        this.cleanupFns.push(() => tex.dispose());
        this.callbacks.onReady?.();
      },
      undefined,
      () => {
        this.callbacks.onPortraitError?.();
        this.callbacks.onReady?.();
      },
    );

    // === Scene 5: Grand Christmas Tree & Interactive Gift ===
    const grandTree = createGrandChristmasTree(mats, textures);
    grandTree.group.position.set(0, 0, -91.5);
    this.scene.add(grandTree.group);
    this.starHalo = grandTree.starHalo;
    this.treeBulbs = grandTree.bulbMeshes;

    this.giftHandle = createGiftBox(mats, textures);
    this.giftHandle.group.position.set(0, 0, -85.8);
    this.scene.add(this.giftHandle.group);

    // === Instanced Background Forest (lightweight, lush outdoor horizon) ===
    this.buildBackgroundForest(mats);

    // === Starfield Sky Dome ===
    this.buildStarfield();

    // === Subtle Snowfall & Warm Golden Embers ===
    const snowData = this.buildSnowParticles(textures.snowflake);
    this.snowPoints = snowData.points;
    this.snowBasePositions = snowData.base;

    const emberData = this.buildEmberParticles(textures.glowHalo);
    this.emberPoints = emberData.points;
    this.emberBasePositions = emberData.base;

    // Pre-compile shaders on real GPUs to prevent first-scroll hitching
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Resize listener
    const handleResize = () => {
      if (this.disposed) return;
      const w = Math.max(1, this.container.clientWidth || window.innerWidth);
      const h = Math.max(1, this.container.clientHeight || window.innerHeight);
      this.camera.aspect = w / h;
      this.camera.fov = this.computeFov(w, h);
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);
    this.cleanupFns.push(() => window.removeEventListener('resize', handleResize));

    // Start render loop
    this.clock.start();
    this.tick();
  }

  private computeFov(width: number, height: number): number {
    const aspect = width / Math.max(1, height);
    if (aspect < 0.65) return 60; // Tall mobile portrait
    if (aspect < 0.9) return 54;
    if (aspect < 1.2) return 48;
    return 44; // Desktop landscape
  }

  private buildBackgroundForest(mats: ReturnType<typeof createMaterialPalette>) {
    const count = 96;
    const coneGeo = new THREE.ConeGeometry(2.4, 7.6, 7);
    coneGeo.translate(0, 3.8, 0);
    const trunkGeo = new THREE.CylinderGeometry(0.28, 0.42, 2.2, 6);
    trunkGeo.translate(0, 1.1, 0);

    const coneInst = new THREE.InstancedMesh(coneGeo, mats.pineDark, count);
    const trunkInst = new THREE.InstancedMesh(trunkGeo, mats.trunk, count);
    const dummy = new THREE.Object3D();
    const tint = new THREE.Color();

    let s = 314159;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = 18 - (i / count) * 126 - (rand() - 0.5) * 4;
      const x = side * (9.5 + rand() * 26);
      const scaleY = 0.78 + rand() * 1.15;
      const scaleXZ = 0.8 + rand() * 0.55;
      dummy.position.set(x, 0, z);
      dummy.rotation.y = rand() * Math.PI * 2;
      dummy.scale.set(scaleXZ, scaleY, scaleXZ);
      dummy.updateMatrix();
      coneInst.setMatrixAt(i, dummy.matrix);
      trunkInst.setMatrixAt(i, dummy.matrix);

      tint.setHSL(0.41 + rand() * 0.04, 0.42 + rand() * 0.12, 0.16 + rand() * 0.1);
      coneInst.setColorAt(i, tint);
    }

    coneInst.instanceMatrix.needsUpdate = true;
    trunkInst.instanceMatrix.needsUpdate = true;
    if (coneInst.instanceColor) coneInst.instanceColor.needsUpdate = true;
    coneInst.computeBoundingSphere();
    trunkInst.computeBoundingSphere();

    this.scene.add(coneInst, trunkInst);
  }

  private buildStarfield() {
    const count = 260;
    const pos = new Float32Array(count * 3);
    let s = 987654;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 140;
      pos[i * 3 + 1] = 16 + rand() * 44;
      pos[i * 3 + 2] = 20 - rand() * 155;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xfff3d4,
      size: 0.42,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const stars = new THREE.Points(geo, mat);
    this.scene.add(stars);
  }

  private buildSnowParticles(sprite: THREE.CanvasTexture) {
    const count = 320;
    const positions = new Float32Array(count * 3);
    const base = new Float32Array(count * 3);
    let s = 123456;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = 0; i < count; i++) {
      const x = (rand() - 0.5) * 34;
      const y = rand() * 18;
      const z = 14 - rand() * 116;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      base[i * 3] = x;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      map: sprite,
      size: 0.34,
      color: 0xf9f5eb,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    this.scene.add(points);
    return { points, base };
  }

  private buildEmberParticles(sprite: THREE.CanvasTexture) {
    const count = 80;
    const positions = new Float32Array(count * 3);
    const base = new Float32Array(count * 3);
    let s = 555123;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    for (let i = 0; i < count; i++) {
      const x = (rand() - 0.5) * 20;
      const y = 0.5 + rand() * 7;
      const z = -44 - rand() * 52;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      base[i * 3] = x;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = z;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      map: sprite,
      size: 0.42,
      color: 0xffd27a,
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    this.scene.add(points);
    return { points, base };
  }

  public setProgress(progress: number) {
    this.targetProgress = THREE.MathUtils.clamp(progress, 0, 1);
  }

  public setGiftOpen(open: boolean) {
    this.giftOpenTarget = open ? 1 : 0;
    if (!open) {
      this.giftOpenElapsed = 0;
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.timeoutId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.timeoutId = window.setTimeout(poll, 6);
      } else {
        if (sync) gl.deleteSync(sync);
        this.timeoutId = window.setTimeout(cb, 80);
      }
    };
    this.timeoutId = window.setTimeout(poll, 6);
  }

  private tick = () => {
    if (this.disposed) return;

    const dt = Math.min(0.05, this.clock.getDelta() || 0.016);
    const elapsed = this.clock.getElapsedTime();

    // Silky exponential damping toward scroll target
    const dampSpeed = this.reducedMotion ? 16 : 6.2;
    this.currentProgress = THREE.MathUtils.damp(
      this.currentProgress,
      this.targetProgress,
      dampSpeed,
      dt,
    );
    const p = this.currentProgress;

    // 1. Physically swing open the wrought-iron Christmas gate doors (p: 0.03 → 0.14)
    const gateT = THREE.MathUtils.smoothstep(p, 0.03, 0.14);
    const openAngle = gateT * Math.PI * 0.62;
    this.gateLeft.rotation.y = openAngle;
    this.gateRight.rotation.y = -openAngle;

    // 2. Move camera smoothly along the continuous journey
    sampleKeyframes(p, _camTargetPos, _camTargetLook);

    // Subtle cinematic breathing sway (gentle for older adults)
    if (!this.reducedMotion) {
      _camTargetPos.x += Math.sin(elapsed * 0.35) * 0.08;
      _camTargetPos.y += Math.cos(elapsed * 0.28) * 0.05;
    }

    // Gently push closer when the final Christmas gift opens
    if (this.giftOpenAmount > 0.01) {
      _camTargetPos.z -= this.giftOpenAmount * 1.45;
      _camTargetPos.y += this.giftOpenAmount * 0.25;
      _camTargetLook.y += this.giftOpenAmount * 0.45;
    }

    // Slightly lift camera look-at on narrow mobile viewports so focal objects clear bottom text card
    const isNarrow = this.camera.aspect < 0.78;
    if (isNarrow && p > 0.15) {
      _camTargetLook.y -= 0.48;
    }

    this.camera.position.lerp(_camTargetPos, Math.min(1, dt * 8.5));
    _camLookCurrent.lerp(_camTargetLook, Math.min(1, dt * 8.5));
    this.camera.lookAt(_camLookCurrent);

    // 3. Smooth lighting transition: Deep Forest Night → Warm Hopeful Dawn (Scene 4) → Radiant Finale
    const dawnWarmth = THREE.MathUtils.smoothstep(p, 0.69, 0.84);
    const finaleBlend = THREE.MathUtils.smoothstep(p, 0.86, 0.96);

    _colorBg.copy(BG_NIGHT).lerp(BG_DAWN, dawnWarmth).lerp(BG_FINALE, finaleBlend * 0.72);
    _colorFog.copy(FOG_NIGHT).lerp(FOG_DAWN, dawnWarmth).lerp(FOG_FINALE, finaleBlend * 0.72);
    (this.scene.background as THREE.Color).copy(_colorBg);
    (this.scene.fog as THREE.FogExp2).color.copy(_colorFog);
    (this.scene.fog as THREE.FogExp2).density = THREE.MathUtils.lerp(0.025, 0.018, dawnWarmth);

    _colorKey.copy(KEY_NIGHT).lerp(KEY_DAWN, dawnWarmth);
    this.keyLight.color.copy(_colorKey);
    this.keyLight.intensity = THREE.MathUtils.lerp(1.35, 2.05, dawnWarmth) + this.giftOpenAmount * 0.35;

    _colorHemiSky.copy(HEMI_SKY_NIGHT).lerp(HEMI_SKY_DAWN, dawnWarmth);
    _colorHemiGround.copy(HEMI_GROUND_NIGHT).lerp(HEMI_GROUND_DAWN, dawnWarmth);
    this.hemiLight.color.copy(_colorHemiSky);
    this.hemiLight.groundColor.copy(_colorHemiGround);
    this.hemiLight.intensity = THREE.MathUtils.lerp(0.85, 1.35, dawnWarmth);

    this.dawnLight.intensity = 10 + dawnWarmth * 26;
    this.portraitSpot.intensity = 12 + THREE.MathUtils.smoothstep(p, 0.56, 0.68) * 10;

    // 4. Gentle breathing on lanterns & Bethlehem star
    if (!this.reducedMotion) {
      const pulse = 0.94 + Math.sin(elapsed * 2.1) * 0.06;
      this.starHalo.scale.set(4.4 * pulse, 4.4 * pulse, 1);
      for (let i = 0; i < this.lanternHalos.length; i++) {
        const h = this.lanternHalos[i];
        const flicker = 0.96 + Math.sin(elapsed * 2.4 + i * 1.7) * 0.04;
        (h.material as THREE.SpriteMaterial).opacity = 0.64 * flicker;
      }
      // Subtle fairy light shimmer on the grand tree
      if (this.treeBulbs.length > 0 && Math.floor(elapsed * 10) % 2 === 0) {
        const idx = Math.floor((elapsed * 14) % this.treeBulbs.length);
        const bulb = this.treeBulbs[idx];
        bulb.scale.setScalar(1.0 + Math.sin(elapsed * 5 + idx) * 0.16);
      }
    }

    // 5. Interactive Christmas Gift opening sequence
    this.giftOpenAmount = THREE.MathUtils.damp(
      this.giftOpenAmount,
      this.giftOpenTarget,
      this.reducedMotion ? 10 : 2.6,
      dt,
    );
    const openT = this.giftOpenAmount;
    this.giftHandle.lidPivot.rotation.x = -openT * Math.PI * 0.64;
    this.giftHandle.lidPivot.position.y = 0.24 + 1.18 + openT * 0.28;
    (this.giftHandle.innerGlowMesh.material as THREE.MeshBasicMaterial).opacity =
      0.32 + openT * 0.68;
    (this.giftHandle.innerHalo.material as THREE.SpriteMaterial).opacity = 0.45 + openT * 0.48;
    this.giftHandle.innerHalo.scale.setScalar(3.8 + openT * 2.6);
    (this.giftHandle.beamMesh.material as THREE.MeshBasicMaterial).opacity = openT * 0.24;
    this.giftGlowLight.intensity = 18 + openT * 30;

    // Gift golden particle burst
    const burstMat = this.giftHandle.burstPoints.material as THREE.PointsMaterial;
    if (openT > 0.05) {
      this.giftOpenElapsed += dt;
      burstMat.opacity = Math.min(0.95, openT * 1.15);
      const attr = this.giftHandle.burstPoints.geometry.getAttribute(
        'position',
      ) as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      const seeds = this.giftHandle.burstSeeds;
      const cycle = Math.min(6.0, this.giftOpenElapsed);
      for (let i = 0; i < arr.length / 3; i++) {
        const life = (cycle + (i % 10) * 0.22) % 4.5;
        arr[i * 3] = seeds[i * 3] * (life * 0.92);
        arr[i * 3 + 1] = 1.42 + seeds[i * 3 + 1] * life * 0.68;
        arr[i * 3 + 2] = seeds[i * 3 + 2] * (life * 0.92);
      }
      attr.needsUpdate = true;
    } else {
      burstMat.opacity = 0;
    }

    // 6. Gentle continuous snowfall & warm embers
    if (!this.reducedMotion) {
      const sAttr = this.snowPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      const sArr = sAttr.array as Float32Array;
      for (let i = 0; i < sArr.length / 3; i++) {
        const bx = this.snowBasePositions[i * 3];
        const by = this.snowBasePositions[i * 3 + 1];
        const speed = 0.65 + (i % 5) * 0.18;
        const y = ((by - elapsed * speed) % 18 + 18) % 18;
        sArr[i * 3] = bx + Math.sin(elapsed * 0.55 + i) * 0.55;
        sArr[i * 3 + 1] = y;
      }
      sAttr.needsUpdate = true;

      const eAttr = this.emberPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      const eArr = eAttr.array as Float32Array;
      for (let i = 0; i < eArr.length / 3; i++) {
        const bx = this.emberBasePositions[i * 3];
        const by = this.emberBasePositions[i * 3 + 1];
        const y = ((by + elapsed * (0.25 + (i % 4) * 0.08)) % 8.5) + 0.5;
        eArr[i * 3] = bx + Math.cos(elapsed * 0.4 + i) * 0.45;
        eArr[i * 3 + 1] = y;
      }
      eAttr.needsUpdate = true;
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.timeoutId);
    this.cleanupFns.forEach((fn) => fn());
    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Points) {
        obj.geometry?.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material?.dispose();
        }
      } else if (obj instanceof THREE.Sprite) {
        obj.material?.dispose();
      }
    });
    this.pmremEnv.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
