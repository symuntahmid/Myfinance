import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/* The first-open story, as a real 3D scene.

   Dawn over a Bangladeshi paddy landscape: a river, a patchwork of rice fields swaying in the breeze,
   palms, a boat, birds. A sapling grows into a tree of gold taka coins, a skyline rises behind it,
   and the camera drifts through the whole thing.

   This file is loaded only when the story plays, so the 3D library never touches normal use. */

export const STORY_SECONDS = 8.4;

export type StoryHandle = { stop: () => void };

/* ---------- small helpers ---------- */

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp01((x - a) / (b - a));

  return t * t * (3 - 2 * t);
};
const easeOutBack = (x: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;

  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const easeInOut = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);

function seeded(seed: number) {
  let a = seed;

  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);

    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function webglAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");

    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

/* ---------- the story ---------- */

export function startStory3D(host: HTMLElement): StoryHandle {
  const rand = seeded(11);
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);

    return item;
  };

  const lowEnd = (navigator.hardwareConcurrency || 4) <= 4;

  /* renderer */
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !lowEnd;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 700);

  const pmrem = new THREE.PMREMGenerator(renderer);

  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.32;
  track(pmrem);

  const fog = new THREE.FogExp2(0xf3d9b0, 0.0072);

  scene.fog = fog;

  const timeUniform = { value: 0 };

  /* ---------- the land ---------- */

  const riverCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-190, 0, -20),
    new THREE.Vector3(-110, 0, -24),
    new THREE.Vector3(-60, 0, -30),
    new THREE.Vector3(-20, 0, -36),
    new THREE.Vector3(18, 0, -33),
    new THREE.Vector3(55, 0, -40),
    new THREE.Vector3(100, 0, -58),
    new THREE.Vector3(170, 0, -95),
  ]);
  const riverPts = riverCurve.getPoints(160);

  const riverDist = (x: number, z: number) => {
    let best = 1e9;

    for (let i = 0; i < riverPts.length; i += 1) {
      const dx = x - riverPts[i].x;
      const dz = z - riverPts[i].z;
      const d = dx * dx + dz * dz;

      if (d < best) best = d;
    }

    return Math.sqrt(best);
  };

  const TREE_X = 0;
  const TREE_Z = -7;

  const groundHeight = (x: number, z: number) => {
    const rolling = Math.sin(x * 0.05 + 1.3) * Math.cos(z * 0.04) * 0.7 + Math.sin(x * 0.13) * Math.sin(z * 0.11) * 0.16;
    const near = 1 - smooth(14, 46, Math.hypot(x - TREE_X, z - TREE_Z));
    const hills = Math.max(0, -z - 95) * 0.075 + Math.max(0, Math.abs(x) - 70) * 0.05;

    return rolling * (1 - near * 0.92) + hills;
  };

  const terrainHeight = (x: number, z: number) => groundHeight(x, z) - smooth(11, 3.5, riverDist(x, z)) * 1.5;

  const SEG = 150;
  const terrainGeo = new THREE.PlaneGeometry(380, 380, SEG, SEG);

  terrainGeo.rotateX(-Math.PI / 2);
  terrainGeo.translate(0, 0, -100);

  const pos = terrainGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  const greens = ["#3f9a3a", "#58ad3e", "#4aa23a", "#6ab94a", "#7fbd4e", "#93c458", "#378a35"].map((h) => new THREE.Color(h));
  const soil = new THREE.Color("#7a5f3a");
  const plotHash = (px: number, pz: number) => {
    const s = Math.sin(px * 127.1 + pz * 311.7) * 43758.5453;

    return s - Math.floor(s);
  };

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const z = pos.getZ(i);

    pos.setY(i, terrainHeight(x, z));

    const px = Math.floor(x / 15);
    const pz = Math.floor(z / 11);
    const plot = greens[Math.floor(plotHash(px, pz) * greens.length)];
    const fx = x / 15 - px;
    const fz = z / 11 - pz;
    const bund = fx < 0.025 || fz < 0.035 ? 1 : 0;

    c.copy(plot);
    c.lerp(new THREE.Color("#a7c06a"), bund * 0.55);
    c.lerp(soil, smooth(6.2, 3, riverDist(x, z)) * 0.75);
    c.multiplyScalar(0.92 + 0.16 * Math.sin(x * 0.7) * Math.cos(z * 0.6));

    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  terrainGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrain = new THREE.Mesh(terrainGeo, track(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 })));

  terrain.receiveShadow = true;
  scene.add(terrain);
  track(terrainGeo);

  /* river ribbon */
  {
    const verts: number[] = [];
    const idx: number[] = [];
    const n = 120;

    for (let i = 0; i <= n; i += 1) {
      const u = i / n;
      const p = riverCurve.getPoint(u);
      const tan = riverCurve.getTangent(u);
      const w = 5.2 + Math.sin(u * 9) * 0.9;

      verts.push(p.x - tan.z * w, -0.22, p.z + tan.x * w, p.x + tan.z * w, -0.22, p.z - tan.x * w);

      if (i < n) {
        const a = i * 2;

        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }

    const geo = new THREE.BufferGeometry();

    geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();

    const water = new THREE.Mesh(
      geo,
      track(
        new THREE.MeshPhysicalMaterial({
          color: "#58bccb",
          emissive: new THREE.Color("#1b7088"),
          emissiveIntensity: 0.4,
          roughness: 0.1,
          metalness: 0.05,
          clearcoat: 1,
          clearcoatRoughness: 0.05,
          envMapIntensity: 1.6,
          transparent: true,
          opacity: 1,
        })
      )
    );

    track(geo);
    scene.add(water);
  }

  /* ---------- rice ---------- */

  const clumpGeo = (() => {
    const parts: THREE.BufferGeometry[] = [];

    for (let b = 0; b < 7; b += 1) {
      const blade = new THREE.PlaneGeometry(0.12, 0.7, 1, 4);

      blade.translate(0, 0.35, 0);

      const p = blade.attributes.position;
      const col = new Float32Array(p.count * 3);

      for (let i = 0; i < p.count; i += 1) {
        const y = p.getY(i) / 0.7;

        p.setX(i, p.getX(i) * (1 - y * 0.88));
        p.setZ(i, y * y * 0.34);

        const shade = 0.55 + y * 0.6;

        col[i * 3] = 0.6 * shade;
        col[i * 3 + 1] = 0.85 * shade;
        col[i * 3 + 2] = 0.4 * shade;
      }

      blade.setAttribute("color", new THREE.BufferAttribute(col, 3));
      blade.rotateX(-0.28 - rand() * 0.2);
      blade.translate(0, 0, 0.1);
      blade.rotateY((b / 7) * Math.PI * 2 + rand() * 0.4);
      parts.push(blade);
    }

    return mergeGeometries(parts)!;
  })();

  const riceMat = track(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }));

  riceMat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = timeUniform;
    shader.vertexShader =
      "uniform float uTime;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `vec3 transformed = vec3( position );
         float sway = sin( uTime * 1.7 + instanceMatrix[3].x * 0.6 + instanceMatrix[3].z * 0.45 ) * 0.07;
         transformed.x += sway * position.y * 1.7;
         transformed.z += sway * 0.45 * position.y;`
      );
  };

  const CLUMPS = lowEnd ? 9000 : 16000;
  const rice = new THREE.InstancedMesh(clumpGeo, riceMat, CLUMPS);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const sc = new THREE.Vector3();
  const pp = new THREE.Vector3();
  const tint = new THREE.Color();
  let placed = 0;

  for (let tries = 0; tries < CLUMPS * 3 && placed < CLUMPS; tries += 1) {
    const x = (rand() - 0.5) * 66;
    const z = 22 - rand() * 38;

    if (riverDist(x, z) < 6.5) continue;
    if (Math.hypot(x - TREE_X, z - TREE_Z) < 1.6) continue;

    e.set(0, rand() * Math.PI * 2, 0);
    q.setFromEuler(e);

    const s = 1 + rand() * 0.55;

    sc.set(s, s * (0.85 + rand() * 0.4), s);
    pp.set(x, terrainHeight(x, z) - 0.04, z);
    m4.compose(pp, q, sc);
    rice.setMatrixAt(placed, m4);

    const plot = greens[Math.floor(plotHash(Math.floor(x / 15), Math.floor(z / 11)) * greens.length)];

    tint.copy(plot).multiplyScalar(0.9 + rand() * 0.35);
    rice.setColorAt(placed, tint);
    placed += 1;
  }

  rice.count = placed;
  rice.receiveShadow = true;
  scene.add(rice);
  track(clumpGeo);

  /* ---------- palms ---------- */

  const palmMat = track(new THREE.MeshStandardMaterial({ color: "#6b5238", roughness: 0.95 }));
  const frondMat = track(new THREE.MeshStandardMaterial({ color: "#3f8c3c", roughness: 0.7, side: THREE.DoubleSide }));

  const frondGeo = (() => {
    const g = new THREE.PlaneGeometry(0.55, 3.1, 1, 6);

    g.translate(0, 1.55, 0);

    const p = g.attributes.position;

    for (let i = 0; i < p.count; i += 1) {
      const y = p.getY(i);

      p.setX(i, p.getX(i) * (1 - (y / 3.1) * 0.9));
      p.setZ(i, -(y / 3.1) * (y / 3.1) * 1.3);
    }

    g.rotateX(Math.PI / 2 - 0.55);
    g.computeVertexNormals();

    return g;
  })();

  track(frondGeo);

  const palms: THREE.Group[] = [];

  const addPalm = (x: number, z: number, h: number) => {
    const g = new THREE.Group();
    const lean = (rand() - 0.5) * 1.4;
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(lean * 0.35, h * 0.5, 0), new THREE.Vector3(lean, h, 0)]);
    const trunkGeo = new THREE.TubeGeometry(curve, 10, 0.2, 7, false);

    track(trunkGeo);

    const trunk = new THREE.Mesh(trunkGeo, palmMat);

    trunk.castShadow = true;
    g.add(trunk);

    for (let f = 0; f < 8; f += 1) {
      const frond = new THREE.Mesh(frondGeo, frondMat);

      frond.position.set(lean, h, 0);
      frond.rotation.y = (f / 8) * Math.PI * 2 + rand() * 0.4;
      frond.rotation.x = (rand() - 0.5) * 0.25;
      frond.castShadow = true;
      g.add(frond);
    }

    g.position.set(x, terrainHeight(x, z), z);
    g.rotation.y = rand() * Math.PI * 2;
    scene.add(g);
    palms.push(g);
  };

  for (let i = 0; i < 16; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (14 + rand() * 38);
    const z = 6 - rand() * 75;

    if (riverDist(x, z) > 9 && Math.hypot(x - TREE_X, z - TREE_Z) > 9) addPalm(x, z, 5.5 + rand() * 3.5);
  }

  /* ---------- the coin tree ---------- */

  const tree = new THREE.Group();

  tree.position.set(TREE_X, terrainHeight(TREE_X, TREE_Z), TREE_Z);
  scene.add(tree);

  const barkMat = track(new THREE.MeshStandardMaterial({ color: "#5a3d2b", roughness: 0.92 }));
  const trunkGeo = new THREE.CylinderGeometry(0.13, 0.3, 3.6, 12);

  trunkGeo.translate(0, 1.8, 0);
  track(trunkGeo);

  const trunk = new THREE.Mesh(trunkGeo, barkMat);

  trunk.castShadow = true;
  trunk.scale.y = 0.001;
  tree.add(trunk);

  const branches = new THREE.Group();

  branches.position.y = 0;
  tree.add(branches);

  const ends: THREE.Vector3[] = [
    new THREE.Vector3(-2.5, 5.3, 0.5),
    new THREE.Vector3(2.6, 5.1, -0.4),
    new THREE.Vector3(-1.3, 6.3, -0.7),
    new THREE.Vector3(1.4, 6.5, 0.6),
    new THREE.Vector3(0.1, 7.1, 0),
    new THREE.Vector3(-3.1, 4.2, -0.6),
    new THREE.Vector3(3.2, 4.1, 0.5),
  ];

  ends.forEach((end, i) => {
    const start = new THREE.Vector3(0, 2.2 + (i % 4) * 0.35, 0);
    const mid = start.clone().lerp(end, 0.5).add(new THREE.Vector3(0, 0.55, 0));
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const geo = new THREE.TubeGeometry(curve, 14, 0.085, 7, false);

    track(geo);

    const branch = new THREE.Mesh(geo, barkMat);

    branch.castShadow = true;
    branches.add(branch);
  });

  branches.scale.setScalar(0.001);

  /* leaves */
  const leafGeo = track(new THREE.SphereGeometry(0.2, 8, 6));
  const leafMat = track(new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.75 }));
  const LEAVES = 1100;
  const leaves = new THREE.InstancedMesh(leafGeo, leafMat, LEAVES);
  const leafGreens = ["#2f8a3c", "#3fa046", "#57b04a", "#2a7a3a"].map((h) => new THREE.Color(h));

  for (let i = 0; i < LEAVES; i += 1) {
    const centre = ends[i % ends.length];
    const g = () => (rand() + rand() + rand() - 1.5) * 1.3;

    pp.set(centre.x + g() * 1.05, centre.y + g() * 0.75 + 0.05, centre.z - 0.55 + g() * 0.7);
    e.set(rand() * 3, rand() * 3, rand() * 3);
    q.setFromEuler(e);

    const s = 0.7 + rand() * 0.7;

    sc.set(s * 1.4, s * 0.38, s);
    m4.compose(pp, q, sc);
    leaves.setMatrixAt(i, m4);
    leaves.setColorAt(i, leafGreens[Math.floor(rand() * leafGreens.length)]);
  }

  leaves.castShadow = true;
  leaves.scale.setScalar(0.001);
  tree.add(leaves);

  /* coins */
  const coinTexture = (() => {
    const cv = document.createElement("canvas");

    cv.width = 256;
    cv.height = 256;

    const g = cv.getContext("2d")!;
    const grad = g.createRadialGradient(110, 100, 16, 128, 128, 140);

    grad.addColorStop(0, "#fff0a8");
    grad.addColorStop(0.55, "#f2b632");
    grad.addColorStop(1, "#b9790e");
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "#fff2b8";
    g.lineWidth = 9;
    g.beginPath();
    g.arc(128, 128, 106, 0, Math.PI * 2);
    g.stroke();
    g.strokeStyle = "#a86f0c";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(128, 128, 94, 0, Math.PI * 2);
    g.stroke();

    const family = getComputedStyle(document.body).fontFamily || "sans-serif";

    g.font = `700 150px ${family}`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "rgba(255,240,170,.9)";
    g.fillText("৳", 126, 134);
    g.fillStyle = "#8a5a06";
    g.fillText("৳", 128, 136);

    const tex = new THREE.CanvasTexture(cv);

    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;

    return track(tex);
  })();

  const coinGeo = track(new THREE.CylinderGeometry(0.46, 0.46, 0.1, 40));

  coinGeo.rotateX(Math.PI / 2);

  const edgeMat = track(new THREE.MeshStandardMaterial({ color: "#e0a526", metalness: 1, roughness: 0.28, envMapIntensity: 1.5 }));
  const faceMat = track(new THREE.MeshStandardMaterial({ map: coinTexture, metalness: 0.85, roughness: 0.32, envMapIntensity: 1.4 }));

  const coinSpots: THREE.Vector3[] = [
    ...ends.map((v) => v.clone().add(new THREE.Vector3(0, -0.2, 0.85))),
    new THREE.Vector3(-1.9, 4.6, 1.5),
    new THREE.Vector3(1.8, 4.7, 1.4),
    new THREE.Vector3(0.2, 5.6, 1.7),
    new THREE.Vector3(-0.9, 3.9, 1.3),
    new THREE.Vector3(1.0, 3.7, 1.3),
    new THREE.Vector3(-2.2, 5.8, 0.9),
    new THREE.Vector3(2.3, 5.9, 0.8),
    new THREE.Vector3(0.9, 6.9, 1.1),
    new THREE.Vector3(-0.8, 6.8, 1.0),
  ];

  const coins = coinSpots.map((spot, i) => {
    const coin = new THREE.Mesh(coinGeo, [edgeMat, faceMat, faceMat]);

    coin.position.copy(spot);
    coin.userData = { base: spot.clone(), phase: rand() * 6, spin: (rand() - 0.5) * 0.7, delay: 4.0 + i * 0.1, yaw: (rand() - 0.5) * 0.9 };
    coin.castShadow = true;
    coin.scale.setScalar(0.001);
    tree.add(coin);

    return coin;
  });

  /* ---------- skyline ---------- */

  const windowTex = (lit: boolean) => {
    const cv = document.createElement("canvas");

    cv.width = 64;
    cv.height = 128;

    const g = cv.getContext("2d")!;
    const r = seeded(lit ? 5 : 5);

    g.fillStyle = lit ? "#000" : "#dfe7ea";
    g.fillRect(0, 0, 64, 128);

    for (let y = 0; y < 16; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        const on = r() < 0.38;

        g.fillStyle = lit ? (on ? "#ffcf7a" : "#000") : on ? "#c9d6cf" : "#3f5662";
        g.fillRect(x * 8 + 1, y * 8 + 1, 5, 5);
      }
    }

    const tex = new THREE.CanvasTexture(cv);

    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = lit ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    tex.anisotropy = 8;

    return track(tex);
  };

  const buildingMat = track(
    new THREE.MeshStandardMaterial({
      map: windowTex(false),
      emissiveMap: windowTex(true),
      emissive: new THREE.Color("#ffffff"),
      emissiveIntensity: 0.7,
      roughness: 0.55,
      metalness: 0.15,
    })
  );

  buildingMat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace(
      "#include <uv_vertex>",
      `#include <uv_vertex>
       float bh = length( instanceMatrix[1].xyz ) / 5.0;
       float bw = length( instanceMatrix[0].xyz ) / 3.0;
       #ifdef USE_MAP
         vMapUv = vec2( vMapUv.x * bw, vMapUv.y * bh );
       #endif
       #ifdef USE_EMISSIVEMAP
         vEmissiveMapUv = vec2( vEmissiveMapUv.x * bw, vEmissiveMapUv.y * bh );
       #endif`
    );
  };

  const boxGeo = track(new THREE.BoxGeometry(1, 1, 1));

  boxGeo.translate(0, 0.5, 0);

  type Tower = { x: number; z: number; w: number; d: number; h: number; start: number };
  const towers: Tower[] = [];

  for (let i = 0; i < 46; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (6 + rand() * 90);
    const z = -95 - rand() * 80;
    const centre = 1 - Math.abs(x) / 100;

    towers.push({ x, z, w: 4 + rand() * 6, d: 4 + rand() * 6, h: 18 + rand() * 44 * (0.4 + centre), start: 4.1 + rand() * 1.8 });
  }

  const skyline = new THREE.InstancedMesh(boxGeo, buildingMat, towers.length);
  const towerColors = ["#5f8794", "#6b9486", "#7893a3", "#5b8a80", "#8aa3ad"].map((h) => new THREE.Color(h));

  towers.forEach((t, i) => skyline.setColorAt(i, towerColors[i % towerColors.length]));
  skyline.castShadow = true;
  skyline.receiveShadow = true;
  scene.add(skyline);

  /* ---------- a boat, and birds ---------- */

  const boat = new THREE.Group();

  {
    const s = new THREE.Shape();

    s.moveTo(-1.7, 0.4);
    s.quadraticCurveTo(-1.2, -0.35, 0, -0.38);
    s.quadraticCurveTo(1.2, -0.35, 1.7, 0.4);
    s.quadraticCurveTo(0.9, 0.08, 0, 0.08);
    s.quadraticCurveTo(-0.9, 0.08, -1.7, 0.4);

    const hullGeo = track(new THREE.ExtrudeGeometry(s, { depth: 0.8, bevelEnabled: false }));

    hullGeo.translate(0, 0, -0.4);

    const hull = new THREE.Mesh(hullGeo, track(new THREE.MeshStandardMaterial({ color: "#6d4126", roughness: 0.8 })));

    hull.castShadow = true;
    boat.add(hull);

    const sailShape = new THREE.Shape();

    sailShape.moveTo(0, 0);
    sailShape.lineTo(0, 2.6);
    sailShape.lineTo(1.3, 0.2);
    sailShape.closePath();

    const sailGeo = track(new THREE.ShapeGeometry(sailShape));
    const sail = new THREE.Mesh(sailGeo, track(new THREE.MeshStandardMaterial({ color: "#f4efe4", roughness: 0.9, side: THREE.DoubleSide })));

    sail.position.set(-0.1, 0.1, 0);
    sail.castShadow = true;
    boat.add(sail);

    const mast = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 2.7, 6)), barkMat);

    mast.position.set(-0.1, 1.45, 0);
    boat.add(mast);
  }

  boat.scale.setScalar(1.5);

  /* the boat sails from left of the tree to right of it, along the river */
  let boatU0 = 0.3;
  let boatU1 = 0.5;

  {
    let bestA = 1e9;
    let bestB = 1e9;

    for (let i = 0; i <= 400; i += 1) {
      const u = i / 400;
      const px = riverCurve.getPoint(u).x;

      if (Math.abs(px + 16) < bestA) {
        bestA = Math.abs(px + 16);
        boatU0 = u;
      }

      if (Math.abs(px - 14) < bestB) {
        bestB = Math.abs(px - 14);
        boatU1 = u;
      }
    }
  }
  scene.add(boat);

  const birdMat = track(new THREE.MeshBasicMaterial({ color: "#2a3434", side: THREE.DoubleSide }));
  const wingGeo = (() => {
    const g = new THREE.BufferGeometry();

    g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 1.1, 0.05, -0.28, 0.9, 0, 0.34], 3));

    return track(g);
  })();

  type Bird = { group: THREE.Group; l: THREE.Mesh; r: THREE.Mesh; x0: number; y: number; z: number; speed: number; phase: number };
  const birds: Bird[] = [];

  for (let f = 0; f < 3; f += 1) {
    for (let b = 0; b < 6; b += 1) {
      const group = new THREE.Group();
      const l = new THREE.Mesh(wingGeo, birdMat);
      const r = new THREE.Mesh(wingGeo, birdMat);

      r.scale.x = -1;
      group.add(l, r);
      group.scale.setScalar(1.0);
      scene.add(group);
      birds.push({
        group,
        l,
        r,
        x0: -90 - f * 24 - b * 3.2,
        y: 13 + f * 4 + (b % 3) * 1.4,
        z: -45 - f * 12 - (b % 2) * 3,
        speed: 11 + rand() * 2,
        phase: rand() * 6,
      });
    }
  }

  /* ---------- sky and light ---------- */

  const skyMat = track(
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: {
        uTop: { value: new THREE.Color() },
        uMid: { value: new THREE.Color() },
        uHor: { value: new THREE.Color() },
        uSunDir: { value: new THREE.Vector3(0, 0.1, -1) },
        uSunCol: { value: new THREE.Color() },
      },
      vertexShader: "varying vec3 vWorld; void main(){ vWorld = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: `
        varying vec3 vWorld;
        uniform vec3 uTop; uniform vec3 uMid; uniform vec3 uHor; uniform vec3 uSunDir; uniform vec3 uSunCol;
        void main(){
          vec3 rd = normalize(vWorld);
          float h = clamp(rd.y, 0.0, 1.0);
          vec3 col = mix(uHor, uMid, smoothstep(0.0, 0.2, h));
          col = mix(col, uTop, smoothstep(0.18, 0.75, h));
          float sd = max(dot(rd, uSunDir), 0.0);
          col += uSunCol * (pow(sd, 900.0) * 3.0 + pow(sd, 60.0) * 0.5 + pow(sd, 7.0) * 0.18);
          gl_FragColor = vec4(col, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    })
  );

  skyMat.toneMapped = true;

  const sky = new THREE.Mesh(track(new THREE.SphereGeometry(600, 32, 16)), skyMat);

  scene.add(sky);

  const hemi = new THREE.HemisphereLight("#cfe3ff", "#4d6b3a", 0.85);

  scene.add(hemi);

  const sun = new THREE.DirectionalLight("#ffd29a", 2);

  sun.castShadow = renderer.shadowMap.enabled;
  sun.shadow.mapSize.set(lowEnd ? 1024 : 2048, lowEnd ? 1024 : 2048);
  sun.shadow.camera.left = -22;
  sun.shadow.camera.right = 22;
  sun.shadow.camera.top = 22;
  sun.shadow.camera.bottom = -22;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 220;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.05;
  sun.target.position.set(0, 2, -8);
  scene.add(sun, sun.target);

  const fill = new THREE.DirectionalLight("#bcd4ff", 0.45);

  fill.position.set(8, 14, 30);
  scene.add(fill);

  const palette = {
    a: { top: new THREE.Color("#3d5a98"), mid: new THREE.Color("#e9a77b"), hor: new THREE.Color("#f7c98b"), sun: new THREE.Color("#ff9d4d"), light: new THREE.Color("#ffb372") },
    b: { top: new THREE.Color("#5f9ad8"), mid: new THREE.Color("#bfdcf0"), hor: new THREE.Color("#fbe7c0"), sun: new THREE.Color("#fff0c0"), light: new THREE.Color("#fff0cf") },
  };

  /* ---------- the camera path ---------- */

  const posPath = new THREE.CatmullRomCurve3([new THREE.Vector3(-5, 1.7, 22), new THREE.Vector3(-2.4, 2.8, 19.5), new THREE.Vector3(0, 4.6, 17.5)]);
  const lookPath = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 2.6, -40), new THREE.Vector3(0, 3.8, -18), new THREE.Vector3(0, 6.0, -10)]);

  /* ---------- size ---------- */

  const resize = () => {
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);

    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 56 : 46;
    camera.updateProjectionMatrix();
  };

  resize();

  const observer = new ResizeObserver(resize);

  observer.observe(host);

  /* ---------- the loop ---------- */

  const t0 = performance.now();
  const sunDir = new THREE.Vector3();
  const lookAt = new THREE.Vector3();
  const tmpV = new THREE.Vector3();
  let stopped = false;

  const frame = () => {
    if (stopped) return;

    const t = (performance.now() - t0) / 1000;
    const T = Math.min(t, STORY_SECONDS + 1);

    timeUniform.value = t;

    /* light and sky: dawn to morning */
    const k = smooth(0, 6.5, T);
    const el = (3 + 14 * smooth(0, 4, T)) * (Math.PI / 180);
    const az = -5 * (Math.PI / 180);

    sunDir.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    skyMat.uniforms.uSunDir.value.copy(sunDir);
    skyMat.uniforms.uTop.value.copy(palette.a.top).lerp(palette.b.top, k);
    skyMat.uniforms.uMid.value.copy(palette.a.mid).lerp(palette.b.mid, k);
    skyMat.uniforms.uHor.value.copy(palette.a.hor).lerp(palette.b.hor, k);
    skyMat.uniforms.uSunCol.value.copy(palette.a.sun).lerp(palette.b.sun, k);
    fog.color.copy(skyMat.uniforms.uHor.value);
    sun.color.copy(palette.a.light).lerp(palette.b.light, k);
    sun.intensity = 1.5 + 1.8 * smooth(0, 3.5, T);
    sun.position.copy(sunDir).multiplyScalar(90).add(sun.target.position);
    hemi.intensity = 0.6 + 0.35 * k;
    renderer.toneMappingExposure = 0.95 + 0.12 * k;

    /* camera */
    const u = easeInOut(clamp01(T / STORY_SECONDS));

    posPath.getPoint(u, camera.position);
    lookPath.getPoint(u, lookAt);
    camera.position.x += Math.sin(t * 0.7) * 0.07;
    camera.position.y += Math.sin(t * 0.9) * 0.04;
    camera.lookAt(lookAt);

    /* the tree grows */
    trunk.scale.y = 0.001 + 0.999 * easeOutBack(smooth(1.0, 2.9, T)) * 1;
    trunk.scale.x = trunk.scale.z = 0.6 + 0.4 * smooth(1.0, 2.9, T);

    const bs = smooth(2.7, 3.9, T);

    branches.scale.setScalar(0.001 + 0.999 * bs);

    const ls = easeOutBack(smooth(3.2, 4.3, T));

    leaves.scale.setScalar(0.001 + Math.max(0, ls));

    coins.forEach((coin) => {
      const d = coin.userData as { base: THREE.Vector3; phase: number; spin: number; delay: number; yaw: number };
      const s = easeOutBack(clamp01((T - d.delay) / 0.5));

      coin.scale.setScalar(Math.max(0.001, s));
      coin.position.set(d.base.x, d.base.y + Math.sin(t * 1.6 + d.phase) * 0.05, d.base.z);
      coin.rotation.y = d.yaw + Math.sin(t * 0.8 + d.phase) * 0.5 + t * d.spin * 0.25;
    });

    tree.rotation.z = Math.sin(t * 0.8) * 0.006;

    /* the skyline rises */
    towers.forEach((tw, i) => {
      const g = easeOutBack(clamp01((T - tw.start) / 1.1));
      const hh = Math.max(0.001, tw.h * Math.min(1.04, g));

      pp.set(tw.x, terrainHeight(tw.x, tw.z) - 0.3, tw.z);
      q.identity();
      sc.set(tw.w, hh, tw.d);
      m4.compose(pp, q, sc);
      skyline.setMatrixAt(i, m4);
    });

    skyline.instanceMatrix.needsUpdate = true;

    /* the boat drifts down the river */
    {
      const bu = boatU0 + (boatU1 - boatU0) * clamp01(t / (STORY_SECONDS + 1));

      riverCurve.getPoint(bu, tmpV);
      boat.position.set(tmpV.x, -0.12 + Math.sin(t * 1.8) * 0.04, tmpV.z);

      const tan = riverCurve.getTangent(bu);

      boat.rotation.y = Math.atan2(-tan.z, tan.x) + Math.PI;
      boat.rotation.z = Math.sin(t * 1.5) * 0.035;
    }

    /* birds */
    birds.forEach((b) => {
      const x = b.x0 + t * b.speed;

      b.group.position.set(x, b.y + Math.sin(t * 0.9 + b.phase) * 0.6, b.z);
      b.group.rotation.y = Math.PI / 2;

      const flap = Math.sin(t * 9 + b.phase) * 0.7;

      b.l.rotation.z = flap;
      b.r.rotation.z = -flap;
      b.group.visible = x < 95;
    });

    /* palms sway */
    palms.forEach((p, i) => {
      p.rotation.z = Math.sin(t * 0.9 + i) * 0.012;
    });

    renderer.render(scene, camera);
  };

  renderer.setAnimationLoop(frame);

  return {
    stop: () => {
      if (stopped) return;

      stopped = true;
      renderer.setAnimationLoop(null);
      observer.disconnect();
      disposables.forEach((d) => {
        try {
          d.dispose();
        } catch {
          /* already gone */
        }
      });
      scene.environment?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
