import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/* The app's friend: a small fluffy person in a hooded mango-yellow suit,
   with a green sprout on the hood (growth). The fur is real shell fur, lit like a studio toy render.
   Its face follows the user's real month. */

export type Mood = "happy" | "cheer" | "worried" | "sleepy";

export type FriendHandle = {
  setMood: (mood: Mood) => void;
  stop: () => void;
};

const INK = 0x1a1412;
const FUR = 0xffaa1c;
const SKIN = 0xc98862;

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

export function createFriend(host: HTMLElement, startMood: Mood = "happy"): FriendHandle {
  const lowEnd = (navigator.hardwareConcurrency || 4) <= 4;
  const SHELLS = lowEnd ? 12 : 20;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.style.cssText = "width:100%;height:100%;display:block";
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  scene.environment = envTex;
  scene.environmentIntensity = 0.5;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);

  camera.position.set(0, 0.45, 8.2);
  camera.lookAt(0, 0.22, 0);

  scene.add(new THREE.HemisphereLight(0xfff6e6, 0xffd9b0, 0.55));

  const key = new THREE.DirectionalLight(0xfff0dc, 2.6);

  key.position.set(2.5, 3.5, 5);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0xffe2b5, 1.8);

  rim.position.set(-3, 2.5, -3);
  scene.add(rim);

  const fill = new THREE.DirectionalLight(0xffd6e0, 0.5);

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
    const v = Math.random() * 255;

    img.data.set([v, v, v, 255], i * 4);
  }

  ng.putImageData(img, 0, 0);

  const noise = track(new THREE.CanvasTexture(nc));

  noise.wrapS = THREE.RepeatWrapping;
  noise.wrapT = THREE.RepeatWrapping;
  noise.minFilter = THREE.LinearMipmapLinearFilter;

  const furMat = track(
    new THREE.MeshStandardMaterial({ color: FUR, roughness: 0.92, metalness: 0 })
  );
  const furUniforms = {
    uNoise: { value: noise },
    uScale: { value: new THREE.Vector2(26, 18) },
    uLen: { value: 0.1 },
  };

  furMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, furUniforms);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nattribute float aShell;\nvarying float vShell;\nvarying vec2 vFurUv;\nuniform float uLen;"
      )
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvShell = aShell;\nvFurUv = uv;\ntransformed += normal * uLen * aShell;\ntransformed.y -= uLen * aShell * aShell * 0.5;"
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying float vShell;\nvarying vec2 vFurUv;\nuniform sampler2D uNoise;\nuniform vec2 uScale;"
      )
      .replace(
        "#include <color_fragment>",
        "#include <color_fragment>\ndiffuseColor.rgb *= mix(0.6, 1.06, vShell);"
      )
      .replace(
        "#include <alphatest_fragment>",
        "#include <alphatest_fragment>\nif (vShell > 0.001) { float fur = texture2D(uNoise, vFurUv * uScale).r; if (fur < vShell * 0.92) discard; }"
      );
  };

  const identity = new THREE.Matrix4();

  function fur(geo: THREE.BufferGeometry): THREE.InstancedMesh {
    const shells = new Float32Array(SHELLS);

    for (let i = 0; i < SHELLS; i += 1) shells[i] = i / (SHELLS - 1);

    geo.setAttribute("aShell", new THREE.InstancedBufferAttribute(shells, 1));
    track(geo);

    const mesh = new THREE.InstancedMesh(geo, furMat, SHELLS);

    for (let i = 0; i < SHELLS; i += 1) mesh.setMatrixAt(i, identity);

    mesh.frustumCulled = false;

    return mesh;
  }

  /* ---------- the figure ---------- */

  const root = new THREE.Group();

  scene.add(root);

  root.add(fur(ellipsoid(0.86, 0.84, 0.74, [0, -0.55, 0])));

  const hood = fur(ellipsoid(0.95, 0.88, 0.86, [0, 0.62, 0]));

  root.add(hood);

  const skinMat = track(
    new THREE.MeshPhysicalMaterial({
      color: SKIN,
      roughness: 0.5,
      sheen: 0.6,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color(0xf0b890),
    })
  );
  const faceGeo = track(ellipsoid(0.56, 0.47, 0.34, [0, 0.58, 0.66], [48, 36]));
  const faceSkin = new THREE.Mesh(faceGeo, skinMat);

  root.add(faceSkin);

  const makeArm = (side: 1 | -1) => {
    const pivot = new THREE.Group();

    pivot.position.set(side * 0.86, -0.05, 0.05);

    const arm = fur(ellipsoid(0.21, 0.36, 0.21, [side * 0.06, -0.3, 0], [32, 24]));

    pivot.add(arm);
    pivot.rotation.z = side * 0.3;
    root.add(pivot);

    return pivot;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);

  [-1, 1].forEach((side) => {
    root.add(fur(ellipsoid(0.27, 0.15, 0.36, [side * 0.38, -1.3, 0.22], [32, 24])));
  });

  /* sprout on the hood */
  const leafMat = track(
    new THREE.MeshPhysicalMaterial({ color: 0x3fb56a, roughness: 0.5, clearcoat: 0.3 })
  );
  const sprout = new THREE.Group();

  sprout.position.set(0, 1.44, 0);
  root.add(sprout);

  const stem = new THREE.Mesh(
    track(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, -0.05, 0),
          new THREE.Vector3(0.02, 0.1, 0),
          new THREE.Vector3(0, 0.26, 0.01),
        ]),
        12,
        0.028,
        10
      )
    ),
    leafMat
  );

  sprout.add(stem);

  const leafGeo = track(new THREE.SphereGeometry(1, 32, 20));
  const leaves = [-1, 1].map((side) => {
    const pivot = new THREE.Group();

    pivot.position.set(0, 0.26, 0.01);

    const leaf = new THREE.Mesh(leafGeo, leafMat);

    leaf.scale.set(0.23, 0.05, 0.12);
    leaf.position.set(side * 0.19, 0, 0);
    pivot.add(leaf);
    sprout.add(pivot);

    return { pivot, side };
  });

  /* contact shadow */
  const shadowTex = track(
    radial([
      [0, "rgba(60,35,10,0.42)"],
      [0.55, "rgba(60,35,10,0.18)"],
      [1, "rgba(60,35,10,0)"],
    ])
  );
  const shadow = new THREE.Mesh(
    track(new THREE.CircleGeometry(1.4, 48)),
    track(new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }))
  );

  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.44;
  shadow.scale.set(1.15, 0.8, 1);
  scene.add(shadow);

  /* ---------- the face (rebuilt for every mood) ---------- */

  const inkMat = track(
    new THREE.MeshPhysicalMaterial({ color: INK, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 })
  );
  const mouthMat = track(new THREE.MeshPhysicalMaterial({ color: 0x3a1418, roughness: 0.4 }));
  const tongueMat = track(new THREE.MeshPhysicalMaterial({ color: 0xff7b8a, roughness: 0.5 }));
  const whiteMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const blushTex = track(
    radial([
      [0, "rgba(255,110,130,0.9)"],
      [0.6, "rgba(255,110,130,0.4)"],
      [1, "rgba(255,110,130,0)"],
    ])
  );
  const blushMat = track(
    new THREE.MeshBasicMaterial({ map: blushTex, transparent: true, depthWrite: false })
  );

  const face = new THREE.Group();

  root.add(face);

  const ray = new THREE.Raycaster();
  const front = new THREE.Vector3(0, 0, 1);

  function onFace(obj: THREE.Object3D, x: number, y: number, lift = 0.008) {
    ray.set(new THREE.Vector3(x, y, 5), new THREE.Vector3(0, 0, -1));

    const hit = ray.intersectObject(faceSkin)[0];

    if (!hit || !hit.face) return;

    const n = hit.face.normal.clone().transformDirection(faceSkin.matrixWorld);

    obj.position.copy(hit.point).addScaledVector(n, lift);
    obj.quaternion.setFromUnitVectors(front, n);
    face.add(obj);
  }

  let eyeMeshes: THREE.Object3D[] = [];
  const eyeGeo = track(new THREE.SphereGeometry(1, 28, 20));
  const arcGeo = track(new THREE.TorusGeometry(0.06, 0.016, 12, 28, Math.PI));
  const browGeo = track(new THREE.CapsuleGeometry(0.011, 0.08, 6, 10));
  const blushGeo = track(new THREE.CircleGeometry(0.09, 32));

  function buildFace(mood: Mood) {
    while (face.children.length) face.remove(face.children[0]);

    eyeMeshes = [];

    [-1, 1].forEach((side) => {
      const x = side * 0.2;
      const y = 0.62;
      const eye = new THREE.Group();

      if (mood === "cheer" || mood === "sleepy") {
        const arc = new THREE.Mesh(arcGeo, inkMat);

        if (mood === "sleepy") arc.rotation.z = Math.PI;
        eye.add(arc);
        onFace(eye, x, mood === "sleepy" ? y + 0.03 : y - 0.02, 0.01);
      } else {
        const big = mood === "worried" ? 1.12 : 1;
        const ball = new THREE.Mesh(eyeGeo, inkMat);

        ball.scale.set(0.06 * big, 0.08 * big, 0.038);
        eye.add(ball);

        const glint = new THREE.Mesh(eyeGeo, whiteMat);

        glint.scale.set(0.015, 0.015, 0.008);
        glint.position.set(0.017, 0.027, 0.032);
        eye.add(glint);
        onFace(eye, x, y, 0.012);
        eyeMeshes.push(ball);
      }

      if (mood === "worried") {
        const holder = new THREE.Group();
        const brow = new THREE.Mesh(browGeo, inkMat);

        brow.rotation.z = Math.PI / 2 + side * -0.42;
        holder.add(brow);
        onFace(holder, x, y + 0.14, 0.008);
      }

      const blush = new THREE.Mesh(blushGeo, blushMat);

      blush.scale.set(1.3, 0.85, 1);
      onFace(blush, side * 0.36, 0.5, 0.005);
    });

    const mouth = new THREE.Group();

    if (mood === "cheer") {
      const s = new THREE.Shape();

      s.moveTo(-0.08, 0);
      s.lineTo(0.08, 0);
      s.absarc(0, 0, 0.08, 0, -Math.PI, true);
      mouth.add(new THREE.Mesh(track(new THREE.ShapeGeometry(s, 24)), mouthMat));

      const tongue = new THREE.Mesh(track(new THREE.CircleGeometry(0.04, 24)), tongueMat);

      tongue.scale.set(1.2, 0.8, 1);
      tongue.position.set(0, -0.06, 0.002);
      mouth.add(tongue);
      onFace(mouth, 0, 0.43, 0.01);
    } else if (mood === "sleepy") {
      const o = new THREE.Mesh(eyeGeo, mouthMat);

      o.scale.set(0.028, 0.024, 0.015);
      mouth.add(o);
      onFace(mouth, 0, 0.4, 0.01);
    } else {
      const bend = mood === "worried" ? 0.045 : -0.08;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-0.07, 0, 0),
        new THREE.Vector3(0, bend, 0),
        new THREE.Vector3(0.07, 0, 0)
      );

      mouth.add(new THREE.Mesh(track(new THREE.TubeGeometry(curve, 24, 0.014, 10)), inkMat));
      onFace(mouth, 0, mood === "worried" ? 0.4 : 0.44, 0.01);
    }
  }

  function rebuild(m: Mood) {
    const spin = root.rotation.y;

    root.rotation.y = 0;
    root.updateMatrixWorld(true);
    buildFace(m);
    root.rotation.y = spin;
  }

  let mood: Mood = startMood;

  rebuild(mood);

  let pop = 0;

  function setMood(next: Mood) {
    if (next === mood) return;

    mood = next;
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

    const squash = 0.014 * Math.sin(t * 2) + 0.08 * pop * Math.sin(pop * 9);

    root.scale.set(1 - squash * 0.6, 1 + squash, 1 - squash * 0.6);
    root.position.y = 0.02 * Math.sin(t * 2 + 1) + 0.08 * pop;
    root.rotation.y = 0.16 * Math.sin(t * 0.65);

    sprout.rotation.z = 0.09 * Math.sin(t * 1.7);
    leaves.forEach(({ pivot, side }) => {
      pivot.rotation.z = side * (0.42 + 0.08 * Math.sin(t * 2.4 + side));
    });

    armR.rotation.z =
      mood === "cheer" ? 2.5 + 0.35 * Math.sin(t * 9) : 0.3 + (mood === "happy" ? 0.12 * Math.sin(t * 2.2) : 0);
    armL.rotation.z = mood === "cheer" ? -2.5 - 0.35 * Math.sin(t * 9 + 1) : -0.3;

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
