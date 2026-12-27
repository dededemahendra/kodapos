import {
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Scene,
  ShapePath,
  WebGLRenderer,
} from 'three';
import { INK_LEFT, INK_RIGHT, LETTERS } from './wordmark-letters';

/** In font units, 1000 to the em. */
const DEPTH = 190;
const BEVEL = 9;
const CAP_HEIGHT = 710;
/** Where the top of the k sits in the box, matching the flat name. */
const TOP = 100;

const REST_PITCH = 0.2;
const INTRO_MS = 900;
const STAGGER_MS = 60;

function outline(path: string) {
  const shape = new ShapePath();
  for (const [, op, rest] of path.matchAll(/([MLQ])([^MLQ]+)/g)) {
    const [a = 0, b = 0, c = 0, d = 0] = (rest ?? '').trim().split(/\s+/).map(Number);
    if (op === 'M') shape.moveTo(a, b);
    else if (op === 'L') shape.lineTo(a, b);
    else shape.quadraticCurveTo(a, b, c, d);
  }
  return shape.toShapes();
}

const easeOut = (t: number) => 1 - (1 - t) ** 4;

export interface WordmarkScene {
  /** `box` is the flat name's frame; `gutter` and `rise` are how far the canvas passes it. */
  resize(box: { width: number; height: number }, gutter: number, rise: number): void;
  /** Pointer in px from the box's top left, or null when it has left. */
  point(at: { x: number; y: number } | null): void;
  /** Stops drawing while off screen. */
  setVisible(visible: boolean): void;
  dispose(): void;
}

/**
 * The name as solid letters, lit from above, with a light that follows the pointer.
 * One unit is one CSS px on the letters' front face, so they lie exactly over the flat
 * name. It draws only while something moves. Throws where WebGL is not available.
 */
export function createWordmarkScene(
  canvas: HTMLCanvasElement,
  { accent, intro }: { accent: string; intro: boolean }
): WordmarkScene {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new Scene();
  const camera = new PerspectiveCamera();
  const face = new MeshStandardMaterial({ color: '#3b3d43', roughness: 0.55, metalness: 0.2 });
  const side = new MeshStandardMaterial({ color: '#4a4d55', roughness: 0.4, metalness: 0.3 });

  // `word` tilts about its middle; the letters inside it are in font units.
  const word = new Group();
  const letters = LETTERS.map(({ x, path }) => {
    const geometry = new ExtrudeGeometry(outline(path), {
      depth: DEPTH,
      curveSegments: 10,
      bevelSize: BEVEL,
      bevelThickness: BEVEL,
      // Inward, so neighbours that nearly touch do not run into each other.
      bevelOffset: -BEVEL,
      bevelSegments: 3,
    });
    geometry.translate(x - (INK_LEFT + INK_RIGHT) / 2, -CAP_HEIGHT / 2, -DEPTH - BEVEL);
    geometry.computeBoundingBox();
    const box = geometry.boundingBox;
    const mesh = new Mesh(geometry, [face, side]);
    word.add(mesh);
    return { mesh, middle: box ? (box.min.x + box.max.x) / 2 : 0, lift: 0 };
  });
  scene.add(word);

  const key = new DirectionalLight('#ffffff', 2.6);
  key.position.set(-0.35, 1, 0.55);
  const lamp = new PointLight(new Color(accent), 0, 0, 1.4);
  scene.add(new HemisphereLight('#c9cede', '#1a1b1f', 1.5), key, lamp);

  let scale = 1;
  let width = 1;
  let height = 1;
  let frame = 0;
  let last = 0;
  let visible = false;
  let started = intro ? 0 : -1;
  let pointer: { x: number; y: number } | null = null;
  const now = { yaw: 0, pitch: REST_PITCH, glow: 0, x: 0, y: 0 };

  const draw = (time: number) => {
    frame = 0;
    const step = 1 - Math.exp(-Math.min(time - last, 50) / 140);
    last = time;
    let moving = false;
    const follow = (from: number, to: number, near: number) => {
      if (Math.abs(to - from) < near) return to;
      moving = true;
      return from + (to - from) * step;
    };

    const aim = pointer
      ? { x: pointer.x - width / 2, y: height / 2 - pointer.y }
      : { x: now.x, y: now.y };
    now.x = follow(now.x, aim.x, 0.5);
    now.y = follow(now.y, aim.y, 0.5);
    now.glow = follow(now.glow, pointer ? 1 : 0, 0.004);
    now.yaw = follow(now.yaw, pointer ? (aim.x / width) * 0.26 : 0, 0.0004);
    now.pitch = follow(now.pitch, REST_PITCH - (pointer ? (aim.y / height) * 0.1 : 0), 0.0004);
    word.rotation.set(now.pitch, now.yaw, 0);
    lamp.position.set(now.x, now.y, 260 * scale);
    // The falloff is per px, so a larger name needs a stronger lamp.
    lamp.intensity = now.glow * 24 * (260 * scale) ** 1.4;

    if (started === 0) started = time;
    letters.forEach((letter, i) => {
      const reach = Math.max(0, 1 - Math.abs(now.x / scale - letter.middle) / 700);
      letter.lift = follow(letter.lift, pointer ? reach * reach * 90 : 0, 0.3);
      const t = started < 0 ? 1 : (time - started - i * STAGGER_MS) / INTRO_MS;
      const arrived = easeOut(Math.min(1, Math.max(0, t)));
      if (t < 1) moving = true;
      letter.mesh.position.set(0, (arrived - 1) * 620, letter.lift);
      letter.mesh.rotation.x = (1 - arrived) * -0.9;
    });

    renderer.render(scene, camera);
    if (moving) wake();
  };
  const wake = () => {
    if (visible && frame === 0) frame = requestAnimationFrame(draw);
  };
  const restart = () => {
    if (frame === 0) last = performance.now();
    wake();
  };

  return {
    resize(box, gutter, rise) {
      width = box.width;
      height = box.height;
      scale = box.width / (INK_RIGHT - INK_LEFT);
      word.scale.setScalar(scale);
      // y is measured from the middle of the box.
      word.position.y = height / 2 - (TOP + CAP_HEIGHT / 2) * scale;

      const w = width + gutter * 2;
      const h = height + rise;
      const distance = width * 0.95;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = (Math.atan(h / 2 / distance) * 360) / Math.PI;
      camera.near = distance / 10;
      camera.far = distance * 3;
      camera.position.set(0, rise / 2, distance);
      camera.updateProjectionMatrix();
      // Resizing clears the canvas, so draw again at once.
      cancelAnimationFrame(frame);
      frame = 0;
      if (visible) draw(performance.now());
    },
    point(at) {
      if (at && !pointer && now.glow < 0.05) {
        // Comes on where the pointer is, not from where it last went out.
        now.x = at.x - width / 2;
        now.y = height / 2 - at.y;
      }
      pointer = at;
      restart();
    },
    setVisible(next) {
      visible = next;
      if (visible) restart();
      else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    dispose() {
      cancelAnimationFrame(frame);
      visible = false;
      for (const { mesh } of letters) mesh.geometry.dispose();
      face.dispose();
      side.dispose();
      renderer.dispose();
    },
  };
}
