import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/* Ankur (অঙ্কুর, "sprout"): the friend who lives in the app.
   A soft, clay-like seedling with a face that follows the user's real month.
   Everything is built from simple shapes and lit like a studio toy render. */

export type Mood = "happy" | "cheer" | "worried" | "sleepy";

export type AnkurHandle = {
  setMood: (mood: Mood) => void;
  stop: () => void;
};

const INK = 0x14181a;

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

export function createAnkur(host: HTMLElement, startMood: Mood = "happy"): AnkurHandle {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.display = "block";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  scene.environment = envTex;
  scene.environmentIntensity = 0.4;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);

  camera.position.set(0, 0.35, 6.6);
  camera.lookAt(0, 0.18, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xbfe9d2, 0.45));

  const key = new THREE.DirectionalLight(0xfff3e0, 2.4);

  key.position.set(2.5, 3.5, 4.5);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x9fe7ff, 1.6);

  rim.position.set(-3, 2, -3);
  scene.add(rim);

  const fill = new THREE.DirectionalLight(0xffd9e6, 0.6);

  fill.position.set(-3, 0, 3);
  scene.add(fill);

  const disposables: { dispose: () => void }[] = [renderer, pmrem, envTex];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);

    return item;
  };

  /* ---------- materials ---------- */

  const clay = (color: number, sheen: number) =>
    track(
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.58,
        sheen: 1,
        sheenRoughness: 0.45,
        sheenColor: new THREE.Color(sheen),
        clearcoat: 0.18,
        clearcoatRoughness: 0.55,
      })
    );

  const bodyMat = track(
    new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      roughness: 0.58,
      sheen: 1,
      sheenRoughness: 0.45,
      sheenColor: new THREE.Color(0x9ff0c4),
      clearcoat: 0.18,
      clearcoatRoughness: 0.55,
    })
  );
  const limbMat = clay(0x1f9f62, 0x9fe8c2);
  const leafMat = clay(0x8fdc6f, 0xe6ffd0);
  const stemMat = clay(0x4fa85a, 0xbfe8b8);
  const inkMat = track(
    new THREE.MeshPhysicalMaterial({ color: INK, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 })
  );
  const mouthMat = track(new THREE.MeshPhysicalMaterial({ color: 0x3a1418, roughness: 0.4 }));
  const tongueMat = track(new THREE.MeshPhysicalMaterial({ color: 0xff7b8a, roughness: 0.5 }));
  const whiteMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));

  const blushTex = track(
    radial([
      [0, "rgba(255,120,150,0.85)"],
      [0.6, "rgba(255,120,150,0.35)"],
      [1, "rgba(255,120,150,0)"],
    ])
  );
  const blushMat = track(
    new THREE.MeshBasicMaterial({ map: blushTex, transparent: true, depthWrite: false })
  );

  const shadowTex = track(
    radial([
      [0, "rgba(20,40,30,0.38)"],
      [0.55, "rgba(20,40,30,0.16)"],
      [1, "rgba(20,40,30,0)"],
    ])
  );

  /* ---------- body ---------- */

  const bodyGeo = track(new THREE.SphereGeometry(1, 96, 72));
  const pos = bodyGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const low = new THREE.Color(0x159a5a);
  const high = new THREE.Color(0x4fcf86);
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const widen = 1 + 0.1 * -y;

    pos.setXYZ(i, x * widen * 1.04, y * (y < 0 ? 0.88 : 1) * 0.98, z * widen * 0.92);
    tmp.copy(low).lerp(high, (y + 1) / 2);
    colors.set([tmp.r, tmp.g, tmp.b], i * 3);
  }

  bodyGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  bodyGeo.computeVertexNormals();

  const root = new THREE.Group();

  scene.add(root);

  const body = new THREE.Mesh(bodyGeo, bodyMat);

  root.add(body);
  body.updateMatrixWorld(true);

  /* contact shadow */
  const shadow = new THREE.Mesh(
    track(new THREE.CircleGeometry(1.25, 48)),
    track(new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }))
  );

  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.93;
  shadow.scale.set(1.1, 0.8, 1);
  scene.add(shadow);

  /* arms and feet */
  const limbGeo = track(new THREE.SphereGeometry(1, 32, 24));
  const makeArm = (side: 1 | -1) => {
    const pivot = new THREE.Group();

    pivot.position.set(side * 1.0, 0.06, 0.04);

    const arm = new THREE.Mesh(limbGeo, limbMat);

    arm.scale.set(0.15, 0.27, 0.15);
    arm.position.set(side * 0.05, -0.2, 0);
    pivot.add(arm);
    pivot.rotation.z = side * 0.35;
    root.add(pivot);

    return pivot;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);

  [-1, 1].forEach((side) => {
    const foot = new THREE.Mesh(limbGeo, limbMat);

    foot.scale.set(0.24, 0.11, 0.3);
    foot.position.set(side * 0.34, -0.84, 0.16);
    root.add(foot);
  });

  /* sprout */
  const sprout = new THREE.Group();

  sprout.position.set(0, 0.9, 0);
  root.add(sprout);

  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.015, 0.14, 0),
    new THREE.Vector3(0, 0.27, 0.01),
  ]);
  const stem = new THREE.Mesh(track(new THREE.TubeGeometry(stemCurve, 12, 0.03, 10)), stemMat);

  sprout.add(stem);

  const leafGeo = track(new THREE.SphereGeometry(1, 32, 20));
  const leaves = [-1, 1].map((side) => {
    const pivot = new THREE.Group();

    pivot.position.set(0, 0.27, 0.01);

    const leaf = new THREE.Mesh(leafGeo, leafMat);

    leaf.scale.set(0.24, 0.05, 0.12);
    leaf.position.set(side * 0.2, 0, 0);
    pivot.add(leaf);
    pivot.rotation.z = side * 0.42;
    sprout.add(pivot);

    return { pivot, side };
  });

  /* ---------- face (rebuilt for every mood) ---------- */

  const face = new THREE.Group();

  root.add(face);

  const ray = new THREE.Raycaster();
  const up = new THREE.Vector3(0, 0, 1);

  function onBody(obj: THREE.Object3D, x: number, y: number, lift = 0.01) {
    ray.set(new THREE.Vector3(x, y, 5), new THREE.Vector3(0, 0, -1));

    const hit = ray.intersectObject(body)[0];

    if (!hit || !hit.face) return;

    const n = hit.face.normal.clone().transformDirection(body.matrixWorld);

    obj.position.copy(hit.point).addScaledVector(n, lift);
    obj.quaternion.setFromUnitVectors(up, n);
    face.add(obj);
  }

  let eyeMeshes: THREE.Object3D[] = [];
  const eyeGeo = track(new THREE.SphereGeometry(1, 28, 20));
  const arcGeo = track(new THREE.TorusGeometry(0.075, 0.02, 12, 28, Math.PI));
  const browGeo = track(new THREE.CapsuleGeometry(0.014, 0.1, 6, 10));
  const blushGeo = track(new THREE.CircleGeometry(0.1, 32));

  function buildFace(mood: Mood) {
    while (face.children.length) {
      face.remove(face.children[0]);
    }

    eyeMeshes = [];

    [-1, 1].forEach((side) => {
      const x = side * 0.31;
      const y = 0.14;
      const eye = new THREE.Group();

      if (mood === "cheer" || mood === "sleepy") {
        const arc = new THREE.Mesh(arcGeo, inkMat);

        if (mood === "sleepy") arc.rotation.z = Math.PI;
        eye.add(arc);
        onBody(eye, x, mood === "sleepy" ? y + 0.03 : y - 0.02, 0.012);
      } else {
        const big = mood === "worried" ? 1.1 : 1;
        const ball = new THREE.Mesh(eyeGeo, inkMat);

        ball.scale.set(0.078 * big, 0.108 * big, 0.05);
        eye.add(ball);

        const glint = new THREE.Mesh(eyeGeo, whiteMat);

        glint.scale.set(0.022, 0.022, 0.01);
        glint.position.set(0.026, 0.04, 0.046);
        eye.add(glint);
        onBody(eye, x, y, 0.014);
        eyeMeshes.push(ball);
      }

      if (mood === "worried") {
        const brow = new THREE.Mesh(browGeo, inkMat);
        const holder = new THREE.Group();

        brow.rotation.z = Math.PI / 2;
        holder.rotation.z = 0;
        holder.add(brow);
        brow.rotation.z = Math.PI / 2 + side * -0.42;
        onBody(holder, x, y + 0.2, 0.01);
      }

      const blush = new THREE.Mesh(blushGeo, blushMat);

      blush.scale.set(1.3, 0.9, 1);
      onBody(blush, side * 0.56, -0.08, 0.006);
    });

    /* mouth */
    const mouth = new THREE.Group();

    if (mood === "cheer") {
      const s = new THREE.Shape();

      s.moveTo(-0.1, 0);
      s.lineTo(0.1, 0);
      s.absarc(0, 0, 0.1, 0, -Math.PI, true);

      const open = new THREE.Mesh(track(new THREE.ShapeGeometry(s, 24)), mouthMat);

      mouth.add(open);

      const tongue = new THREE.Mesh(track(new THREE.CircleGeometry(0.05, 24)), tongueMat);

      tongue.scale.set(1.2, 0.8, 1);
      tongue.position.set(0, -0.075, 0.003);
      mouth.add(tongue);
      onBody(mouth, 0, -0.03, 0.012);
    } else if (mood === "sleepy") {
      const o = new THREE.Mesh(eyeGeo, mouthMat);

      o.scale.set(0.035, 0.03, 0.02);
      mouth.add(o);
      onBody(mouth, 0, -0.06, 0.012);
    } else {
      const bend = mood === "worried" ? 0.055 : -0.1;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-0.09, 0, 0),
        new THREE.Vector3(0, bend, 0),
        new THREE.Vector3(0.09, 0, 0)
      );
      const line = new THREE.Mesh(track(new THREE.TubeGeometry(curve, 24, 0.017, 10)), inkMat);

      mouth.add(line);
      onBody(mouth, 0, mood === "worried" ? -0.08 : -0.02, 0.012);
    }
  }

  let mood: Mood = startMood;

  buildFace(mood);

  let pop = 0;

  function setMood(next: Mood) {
    if (next === mood) return;

    mood = next;
    buildFace(mood);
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

    const squash = 0.018 * Math.sin(t * 2) + 0.09 * pop * Math.sin(pop * 9);

    body.scale.set(1 - squash * 0.6, 1 + squash, 1 - squash * 0.6);
    root.position.y = 0.02 * Math.sin(t * 2 + 1) + 0.08 * pop;
    root.rotation.y = 0.2 * Math.sin(t * 0.65);
    face.scale.copy(body.scale);

    sprout.rotation.z = 0.09 * Math.sin(t * 1.7);
    leaves.forEach(({ pivot, side }) => {
      pivot.rotation.z = side * (0.42 + 0.08 * Math.sin(t * 2.4 + side));
    });

    armR.rotation.z = mood === "cheer" ? 2.5 + 0.35 * Math.sin(t * 9) : 0.35 + (mood === "happy" ? 0.1 * Math.sin(t * 2.2) : 0);
    armL.rotation.z = mood === "cheer" ? -2.5 - 0.35 * Math.sin(t * 9 + 1) : -0.35;

    if (t > nextBlink) {
      blinkUntil = t + 0.13;
      nextBlink = t + 2.6 + Math.random() * 2.4;
    }

    const closed = t < blinkUntil ? 0.08 : 1;

    eyeMeshes.forEach((eye) => {
      eye.scale.y = (eye.userData.base ??= eye.scale.y) * closed;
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
