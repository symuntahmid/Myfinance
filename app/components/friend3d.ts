import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/* The app's friend: a chubby little elephant (হাতি) with big ears, a curly trunk and a tuft of hair.
   The fur is real shell fur, lit like a studio toy render. Its face and trunk follow the user's real month. */

export type Mood = "happy" | "cheer" | "worried" | "sleepy";

export type FriendHandle = {
  setMood: (mood: Mood) => void;
  stop: () => void;
};

const INK = 0x1c1412;
const FUR = 0x574640;
const FUR_HAIR = 0x4a3426;
const SKIN = 0x6b594e;
const EAR_IN = 0xa8705f;
const NAIL = 0xe9dcc6;

function radial(stops: [number, string][]): THREE.CanvasTexture {
  const c = document.createElement("canvas");

  c.width = 128;
  c.height = 128;

  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);

  stops.forEach(([at, color]) => grad.addColorStop(at, color));
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(c);

  tex.colorSpace = THREE.SRGBColorSpace;

  return tex;
}

/** An ellipsoid with exact, seamless normals. */
function ellipsoid(
  rx: number,
  ry: number,
  rz: number,
  at: [number, number, number],
  segs: [number, number] = [56, 40]
): THREE.SphereGeometry {
  const g = new THREE.SphereGeometry(1, segs[0], segs[1]);
  const p = g.attributes.position;
  const n = g.attributes.normal;
  const v = new THREE.Vector3();

  for (let i = 0; i < p.count; i += 1) {
    v.set(p.getX(i), p.getY(i), p.getZ(i));
    n.setXYZ(i, v.x / (rx * rx), v.y / (ry * ry), v.z / (rz * rz));
    v.set(n.getX(i), n.getY(i), n.getZ(i)).normalize();
    n.setXYZ(i, v.x, v.y, v.z);
    p.setXYZ(i, p.getX(i) * rx + at[0], p.getY(i) * ry + at[1], p.getZ(i) * rz + at[2]);
  }

  return g;
}

/* The trunk: three poses that we blend between (resting curl, raised to trumpet, hanging down). */
const P = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const TRUNK_REST = [P(0, 0.6, 0.86), P(0, 0.4, 1.0), P(0.02, 0.12, 1.1), P(0.16, -0.08, 1.08), P(0.34, -0.1, 0.99), P(0.42, 0.04, 0.93), P(0.33, 0.13, 0.92), P(0.24, 0.06, 0.95)];
const TRUNK_UP = [P(0, 0.6, 0.86), P(0, 0.42, 1.02), P(0.05, 0.2, 1.16), P(0.2, 0.18, 1.26), P(0.42, 0.34, 1.3), P(0.6, 0.6, 1.24), P(0.72, 0.86, 1.14), P(0.78, 1.04, 1.06)];
const TRUNK_DOWN = [P(0, 0.6, 0.86), P(0, 0.4, 1.0), P(0, 0.12, 1.1), P(0, -0.14, 1.14), P(0, -0.4, 1.12), P(0, -0.62, 1.08), P(0, -0.8, 1.02), P(0.02, -0.92, 0.98)];

const RING = 18;
const STEPS = 44;

export function createFriend(host: HTMLElement, startMood: Mood = "happy"): FriendHandle {
  const lowEnd = (navigator.hardwareConcurrency || 4) <= 4;
  const SHELLS = lowEnd ? 16 : 34;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.98;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);

  camera.position.set(0, 0.5, 10.4);
  camera.lookAt(0, 0.1, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd9c7b8, 0.6));

  const key = new THREE.DirectionalLight(0xfff1de, 2.8);

  key.position.set(2.5, 3.5, 5);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0xffe6c8, 2.0);

  rim.position.set(-3, 2.5, -3);
  scene.add(rim);

  const fill = new THREE.DirectionalLight(0xe6e6ff, 0.6);

  fill.position.set(-3, 0, 3);
  scene.add(fill);

  const disposables: { dispose: () => void }[] = [renderer, pmrem, envTex];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);

    return item;
  };

  /* ---------- fur ---------- */

  const nc = document.createElement("canvas");

  nc.width = 256;
  nc.height = 256;

  const ng = nc.getContext("2d")!;
  const img = ng.createImageData(256, 256);

  for (let i = 0; i < 256 * 256; i += 1) {
    img.data.set([Math.random() * 255, Math.random() * 255, 0, 255], i * 4);
  }

  ng.putImageData(img, 0, 0);

  const noise = track(new THREE.CanvasTexture(nc));

  noise.wrapS = THREE.RepeatWrapping;
  noise.wrapT = THREE.RepeatWrapping;
  noise.minFilter = THREE.LinearMipmapLinearFilter;

  function furMaterial(color: number, len = 0.11, scale = 1) {
    const mat = track(new THREE.MeshStandardMaterial({ color, roughness: 0.95, metalness: 0 }));
    const uniforms = {
      uNoise: { value: noise },
      uScale: { value: new THREE.Vector2(56 * scale, 38 * scale) },
      uLen: { value: len },
    };

    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          "#include <common>\nattribute float aShell;\nvarying float vShell;\nvarying vec2 vFurUv;\nuniform float uLen;"
        )
        .replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nvShell = aShell;\nvFurUv = uv;\ntransformed += normal * uLen * aShell;\ntransformed.y -= uLen * aShell * aShell * 0.9;"
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\nvarying float vShell;\nvarying vec2 vFurUv;\nuniform sampler2D uNoise;\nuniform vec2 uScale;"
        )
        .replace(
          "#include <color_fragment>",
          "#include <color_fragment>\nvec2 fn = texture2D(uNoise, vFurUv * uScale).rg;\ndiffuseColor.rgb *= mix(0.5, 1.12, vShell) * (0.82 + 0.34 * fn.g);"
        )
        .replace(
          "#include <alphatest_fragment>",
          "#include <alphatest_fragment>\nif (vShell > 0.001) { if (fn.r < vShell * 1.02) discard; }"
        );
    };

    return mat;
  }

  const grey = furMaterial(FUR);
  const earFur = furMaterial(EAR_IN, 0.05, 0.9);
  const identity = new THREE.Matrix4();

  function fur(geo: THREE.BufferGeometry, mat: THREE.Material = grey): THREE.InstancedMesh {
    const shells = new Float32Array(SHELLS);

    for (let i = 0; i < SHELLS; i += 1) shells[i] = i / (SHELLS - 1);

    geo.setAttribute("aShell", new THREE.InstancedBufferAttribute(shells, 1));
    track(geo);

    const mesh = new THREE.InstancedMesh(geo, mat, SHELLS);

    for (let i = 0; i < SHELLS; i += 1) mesh.setMatrixAt(i, identity);

    mesh.frustumCulled = false;

    return mesh;
  }

  /* ---------- the figure ---------- */

  const root = new THREE.Group();

  scene.add(root);

  root.add(fur(ellipsoid(1.0, 1.02, 0.86, [0, -0.45, 0])));

  const headGeo = ellipsoid(0.92, 0.8, 0.78, [0, 0.76, 0.14]);

  root.add(fur(headGeo.clone()));

  /* an invisible copy of the head, used to place the eyes on its surface */
  const faceSkin = new THREE.Mesh(track(headGeo), new THREE.MeshBasicMaterial({ visible: false }));

  root.add(faceSkin);

  /* tuft of hair */
  const hairMat = track(
    new THREE.MeshStandardMaterial({ color: FUR_HAIR, roughness: 0.9 })
  );
  const coneGeo = track(new THREE.ConeGeometry(0.035, 0.4, 6));
  const tuft = new THREE.Group();

  tuft.position.set(0, 1.5, 0.12);
  root.add(tuft);

  for (let i = 0; i < 70; i += 1) {
    const cone = new THREE.Mesh(coneGeo, hairMat);
    const a = (i / 70) * Math.PI * 2 + Math.random() * 0.4;
    const r = 0.03 + Math.random() * 0.2;

    cone.position.set(Math.cos(a) * r, 0.05 + Math.random() * 0.05, Math.sin(a) * r * 0.8);
    cone.rotation.set(Math.sin(a) * 0.55 + (Math.random() - 0.5) * 0.3, 0, -Math.cos(a) * 0.55 + (Math.random() - 0.5) * 0.3);
    cone.scale.set(1, 0.6 + Math.random() * 0.9, 1);
    tuft.add(cone);
  }

  /* ears */
  const earIn = track(
    new THREE.MeshPhysicalMaterial({ color: EAR_IN, roughness: 0.6, sheen: 0.7, sheenColor: new THREE.Color(0xf2b9a6) })
  );
  const ears = [-1, 1].map((side) => {
    const pivot = new THREE.Group();

    pivot.position.set(side * 0.95, 1.0, 0.02);
    pivot.rotation.y = side * -0.55;
    pivot.rotation.z = side * -0.12;
    pivot.add(fur(ellipsoid(0.66, 0.66, 0.1, [side * 0.52, 0, 0], [48, 36])));
    pivot.add(fur(ellipsoid(0.52, 0.52, 0.03, [side * 0.52, -0.02, 0.2], [40, 30]), earFur));
    root.add(pivot);

    return { pivot, side };
  });

  /* arms with nails */
  const nailMat = track(new THREE.MeshPhysicalMaterial({ color: NAIL, roughness: 0.35, clearcoat: 0.5 }));
  const nailGeo = track(new THREE.SphereGeometry(1, 20, 16));
  const makeArm = (side: 1 | -1) => {
    const pivot = new THREE.Group();

    pivot.position.set(side * 0.94, 0.0, 0.16);
    pivot.add(fur(ellipsoid(0.27, 0.52, 0.27, [side * 0.06, -0.42, 0], [36, 28])));

    [-1, 1].forEach((k) => {
      const nail = new THREE.Mesh(nailGeo, nailMat);

      nail.scale.set(0.05, 0.06, 0.03);
      nail.position.set(side * 0.06 + k * 0.08, -0.93, 0.2);
      pivot.add(nail);
    });

    pivot.rotation.z = side * 0.14;
    root.add(pivot);

    return pivot;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);

  /* feet with toenails */
  [-1, 1].forEach((side) => {
    root.add(fur(ellipsoid(0.36, 0.18, 0.44, [side * 0.46, -1.4, 0.3], [36, 28])));

    [-1, 0, 1].forEach((k) => {
      const nail = new THREE.Mesh(nailGeo, nailMat);

      nail.scale.set(0.07, 0.05, 0.04);
      nail.position.set(side * 0.46 + k * 0.15, -1.46, 0.72);
      root.add(nail);
    });
  });

  /* trunk: a tapered tube rebuilt from three blended poses */
  const skinMat = track(
    new THREE.MeshPhysicalMaterial({
      color: SKIN,
      roughness: 0.55,
      sheen: 0.25,
      sheenColor: new THREE.Color(0x8a7366),
      clearcoat: 0.06,
    })
  );
  const trunkGeo = track(new THREE.BufferGeometry());
  const trunkPos = new Float32Array((STEPS + 1) * RING * 3);
  const trunkIdx: number[] = [];

  for (let i = 0; i < STEPS; i += 1) {
    for (let j = 0; j < RING; j += 1) {
      const a = i * RING + j;
      const b = i * RING + ((j + 1) % RING);
      const c = (i + 1) * RING + j;
      const d = (i + 1) * RING + ((j + 1) % RING);

      trunkIdx.push(a, c, b, b, c, d);
    }
  }

  trunkGeo.setAttribute("position", new THREE.BufferAttribute(trunkPos, 3));
  trunkGeo.setIndex(trunkIdx);

  const trunk = new THREE.Mesh(trunkGeo, skinMat);

  trunk.frustumCulled = false;
  root.add(trunk);

  let mix = { rest: 1, up: 0, down: 0 };
  const target = { rest: 1, up: 0, down: 0 };
  const tA = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const nrm = new THREE.Vector3();
  const bin = new THREE.Vector3();
  const ref = new THREE.Vector3(0, 0, 1);

  function buildTrunk(wobble: number) {
    const pts = TRUNK_REST.map((_, i) =>
      new THREE.Vector3()
        .addScaledVector(TRUNK_REST[i], mix.rest)
        .addScaledVector(TRUNK_UP[i], mix.up)
        .addScaledVector(TRUNK_DOWN[i], mix.down)
    );

    pts[pts.length - 1].x += wobble * 0.04;

    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal");

    for (let i = 0; i <= STEPS; i += 1) {
      const u = i / STEPS;

      curve.getPoint(u, tA);
      curve.getTangent(u, tangent);
      nrm.crossVectors(tangent, ref);

      if (nrm.lengthSq() < 1e-4) nrm.set(1, 0, 0);

      nrm.normalize();
      bin.crossVectors(tangent, nrm).normalize();

      const r = (0.25 - 0.13 * u) * (i === STEPS ? 0.6 : 1);

      for (let j = 0; j < RING; j += 1) {
        const a = (j / RING) * Math.PI * 2;
        const ring = 1 + 0.028 * Math.sin(u * 70) + 0.012 * Math.sin(a * 6 + u * 9);
        const k = (i * RING + j) * 3;

        trunkPos[k] = tA.x + (nrm.x * Math.cos(a) + bin.x * Math.sin(a)) * r * ring;
        trunkPos[k + 1] = tA.y + (nrm.y * Math.cos(a) + bin.y * Math.sin(a)) * r * ring;
        trunkPos[k + 2] = tA.z + (nrm.z * Math.cos(a) + bin.z * Math.sin(a)) * r * ring;
      }
    }

    trunkGeo.attributes.position.needsUpdate = true;
    trunkGeo.computeVertexNormals();
  }

  buildTrunk(0);

  /* contact shadow */
  const shadowTex = track(
    radial([
      [0, "rgba(40,28,20,0.45)"],
      [0.55, "rgba(40,28,20,0.2)"],
      [1, "rgba(40,28,20,0)"],
    ])
  );
  const shadow = new THREE.Mesh(
    track(new THREE.CircleGeometry(1.5, 48)),
    track(new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }))
  );

  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.56;
  shadow.scale.set(1.2, 0.8, 1);
  scene.add(shadow);

  /* ---------- the face (rebuilt for every mood) ---------- */

  const inkMat = track(
    new THREE.MeshPhysicalMaterial({ color: INK, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 })
  );
  const whiteMat = track(new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.22, clearcoat: 0.7 }));
  const irisMat = track(new THREE.MeshPhysicalMaterial({ color: 0x5a8fb0, roughness: 0.25, clearcoat: 1 }));
  const glintMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const browMat = track(new THREE.MeshStandardMaterial({ color: FUR_HAIR, roughness: 0.8 }));

  const face = new THREE.Group();

  root.add(face);

  const ray = new THREE.Raycaster();
  const front = new THREE.Vector3(0, 0, 1);

  function onFace(obj: THREE.Object3D, x: number, y: number, lift = 0.08) {
    ray.set(new THREE.Vector3(x, y, 5), new THREE.Vector3(0, 0, -1));

    const hit = ray.intersectObject(faceSkin)[0];

    if (!hit || !hit.face) return;

    const n = hit.face.normal.clone().transformDirection(faceSkin.matrixWorld);

    obj.position.copy(hit.point).addScaledVector(n, lift);
    obj.quaternion.setFromUnitVectors(front, n);
    face.add(obj);
  }

  let eyeGroups: THREE.Object3D[] = [];
  let pupils: { obj: THREE.Object3D; base: number }[] = [];
  const sphere = track(new THREE.SphereGeometry(1, 32, 24));
  const arcGeo = track(new THREE.TorusGeometry(0.11, 0.026, 12, 28, Math.PI));
  const browGeo = track(new THREE.CapsuleGeometry(0.026, 0.17, 6, 10));

  function buildFace(mood: Mood) {
    while (face.children.length) face.remove(face.children[0]);

    eyeGroups = [];
    pupils = [];

    [-1, 1].forEach((side) => {
      const x = side * 0.27;
      const y = 0.92;
      const eye = new THREE.Group();

      if (mood === "cheer" || mood === "sleepy") {
        const arc = new THREE.Mesh(arcGeo, inkMat);

        if (mood === "sleepy") arc.rotation.z = Math.PI;
        eye.add(arc);
        onFace(eye, x, mood === "sleepy" ? y + 0.03 : y - 0.02, 0.09);
      } else {
        const sclera = new THREE.Mesh(sphere, whiteMat);

        sclera.scale.set(0.2, 0.22, 0.1);
        eye.add(sclera);

        const look = mood === "worried" ? side * -0.025 : 0.02;
        const iris = new THREE.Group();

        iris.position.set(look, mood === "worried" ? -0.03 : -0.01, 0.08);

        const disc = new THREE.Mesh(sphere, irisMat);

        disc.scale.set(0.105, 0.11, 0.03);
        iris.add(disc);

        const pupil = new THREE.Mesh(sphere, inkMat);

        pupil.scale.set(0.06, 0.065, 0.03);
        pupil.position.z = 0.018;
        iris.add(pupil);

        const glint = new THREE.Mesh(sphere, glintMat);

        glint.scale.set(0.022, 0.022, 0.01);
        glint.position.set(0.032, 0.04, 0.05);
        iris.add(glint);
        eye.add(iris);
        pupils.push({ obj: iris, base: look });
        onFace(eye, x, y, 0.09);
        eyeGroups.push(eye);
      }

      /* worried, sad brows: the inner ends go up */
      const holder = new THREE.Group();
      const brow = new THREE.Mesh(browGeo, browMat);
      const tilt = mood === "worried" ? -0.5 : mood === "cheer" ? 0.15 : -0.18;

      brow.rotation.z = Math.PI / 2 + side * tilt;
      holder.add(brow);
      onFace(holder, x, y + (mood === "worried" ? 0.27 : 0.25), 0.08);
    });
  }

  function rebuild(m: Mood) {
    const spin = root.rotation.y;

    root.rotation.y = 0;
    root.updateMatrixWorld(true);
    buildFace(m);
    root.rotation.y = spin;
  }

  function pose(m: Mood) {
    target.rest = m === "happy" ? 1 : 0;
    target.up = m === "cheer" ? 1 : 0;
    target.down = m === "worried" || m === "sleepy" ? 1 : 0;
  }

  let mood: Mood = startMood;

  pose(mood);
  mix = { ...target };
  buildTrunk(0);
  rebuild(mood);

  let pop = 0;

  function setMood(next: Mood) {
    if (next === mood) return;

    mood = next;
    pose(mood);
    rebuild(mood);
    pop = 1;
  }

  /* ---------- size and loop ---------- */

  function resize() {
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);

    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  resize();

  const observer = new ResizeObserver(resize);

  observer.observe(host);

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clock = new THREE.Clock();
  let frame = 0;
  let lastT = 0;
  let nextBlink = 2.5;
  let blinkUntil = 0;
  let stopped = false;

  function tick() {
    if (stopped) return;

    frame = requestAnimationFrame(tick);

    if (document.hidden) return;

    const t = reduce ? 0 : clock.getElapsedTime();
    const dt = Math.min(0.05, t - lastT);

    lastT = t;
    pop = Math.max(0, pop - dt * 2.2);

    const squash = 0.012 * Math.sin(t * 2) + 0.07 * pop * Math.sin(pop * 9);

    root.scale.set(1 - squash * 0.6, 1 + squash, 1 - squash * 0.6);
    root.position.y = 0.015 * Math.sin(t * 2 + 1) + 0.07 * pop;
    root.rotation.y = 0.14 * Math.sin(t * 0.65);

    const ease = reduce ? 1 : Math.min(1, dt * 7);

    mix.rest += (target.rest - mix.rest) * ease;
    mix.up += (target.up - mix.up) * ease;
    mix.down += (target.down - mix.down) * ease;
    buildTrunk(Math.sin(t * 2.2) * (mood === "cheer" ? 2 : 1));

    ears.forEach(({ pivot, side }) => {
      pivot.rotation.z = side * -(0.12 + 0.06 * Math.sin(t * 1.6 + side) + (mood === "cheer" ? 0.15 : 0));
    });
    tuft.rotation.z = 0.05 * Math.sin(t * 1.9);

    armR.rotation.z = mood === "cheer" ? 2.6 + 0.3 * Math.sin(t * 8) : 0.14 + 0.03 * Math.sin(t * 2);
    armL.rotation.z = mood === "cheer" ? -2.6 - 0.3 * Math.sin(t * 8 + 1) : -0.14;

    if (t > nextBlink) {
      blinkUntil = t + 0.13;
      nextBlink = t + 2.6 + Math.random() * 2.4;
    }

    const closed = t < blinkUntil ? 0.08 : 1;

    eyeGroups.forEach((eye) => {
      eye.scale.y = closed;
    });
    pupils.forEach((p) => {
      p.obj.position.x = p.base + 0.03 * Math.sin(t * 0.8);
    });

    renderer.render(scene, camera);
  }

  tick();

  return {
    setMood,
    stop() {
      stopped = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      disposables.forEach((d) => d.dispose());
      renderer.domElement.remove();
    },
  };
}
