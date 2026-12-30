import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { sheets } from '../data/sheets';
import { projects } from '../data/projects';
import { logoPaths } from '../resume/data';
import { FACE } from '../lib/draw';
import { reducedMotion } from '../state/store';

const W = 1.5, H = 4.9, THICK = 0.05, PIVOT = 0.42, N = sheets.length + 1;
const { damp, clamp } = THREE.MathUtils;

function strip() {
  const r = 0.12, x = W / 2, s = new THREE.Shape();
  s.moveTo(-x + r, -PIVOT); s.lineTo(x - r, -PIVOT); s.absarc(x - r, -PIVOT + r, r, -Math.PI / 2, 0); s.lineTo(x, H - PIVOT - r); s.absarc(x - r, H - PIVOT - r, r, 0, Math.PI / 2); s.lineTo(-x + r, H - PIVOT); s.absarc(-x + r, H - PIVOT - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -PIVOT + r); s.absarc(-x + r, -PIVOT + r, r, Math.PI, Math.PI * 1.5);
  const eye = new THREE.Path(); eye.absarc(0, 0, 0.09, 0, Math.PI * 2, true); s.holes.push(eye);
  const geometry = new THREE.ExtrudeGeometry(s, { depth: THICK - 0.012, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 2, curveSegments: 14 }), uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / W + 0.5, (uv.getY(i) + PIVOT) / H);
  return geometry;
}

/** A sample book of the projects: nine strips of laminate on one rivet. It opens with the cursor and closes as the page scrolls away. */
export class Fan {
  onHover?: (index: number) => void;
  onPick?: (index: number) => void;
  scroll = 0;
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
  private book = new THREE.Group();
  private strips: { turn: THREE.Group; mesh: THREE.Mesh; lift: number }[] = [];
  private cover!: { canvas: HTMLCanvasElement; map: THREE.CanvasTexture; edge: THREE.MeshStandardMaterial };
  private open = 0; private aim = 0.5; private lean = { x: 0, y: 0 }; private pointer = new THREE.Vector2(9, 9); private inside = false; private hover = -1; private down = { x: 0, y: 0 };
  private ray = new THREE.Raycaster(); private raf = 0; private last = 0; private clock = 0; private dead = false; private active = true; private started = false;
  private still = reducedMotion(); private tall = false; private slow = 0; private ratio = Math.min(devicePixelRatio, 2);

  private printed: Promise<void>[] = [];

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.NoToneMapping; this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFShadowMap;
    const maker = new THREE.PMREMGenerator(this.renderer); this.scene.environment = maker.fromScene(new RoomEnvironment(), 0.04).texture; this.scene.environmentIntensity = 0.24; maker.dispose();
    const key = new THREE.DirectionalLight('#ffffff', 1.75); key.position.set(-4.5, 6.5, 8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 5; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.012; Object.assign(key.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -5, near: 1, far: 24 });
    this.scene.add(key, new THREE.AmbientLight('#ffffff', 0.6)); this.camera.position.z = 14;
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.2 })); wall.position.z = -0.5; wall.receiveShadow = true; this.scene.add(wall);

    const geometry = strip(), brown = new THREE.MeshStandardMaterial({ color: '#4A3428', roughness: 0.8 });
    for (let i = 0; i < N; i++) {
      const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = Math.round(512 * H / W); const map = new THREE.CanvasTexture(canvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
      const face = new THREE.MeshPhysicalMaterial({ map, roughness: 0.82, specularIntensity: 0.3 }), mesh = new THREE.Mesh(geometry, [face, brown]), turn = new THREE.Group();
      mesh.castShadow = mesh.receiveShadow = true; mesh.userData.index = i - 1; turn.position.z = (N - 1 - i) * (THICK + 0.012); turn.add(mesh); this.book.add(turn); this.strips.push({ turn, mesh, lift: 0 });
      if (i === 0) this.cover = { canvas, map, edge: brown }; else this.printed.push(this.print(i - 1, canvas, map));
    }
    const metal = new THREE.MeshStandardMaterial({ color: '#D8DCE1', metalness: 1, roughness: 0.3, envMapIntensity: 3 }), depth = N * (THICK + 0.012), post = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, depth + 0.08, 28), metal), cap = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.05, 40), metal);
    post.rotation.x = cap.rotation.x = Math.PI / 2; post.position.z = depth / 2; cap.position.z = depth + 0.045; cap.castShadow = true; this.book.add(post, cap); this.scene.add(this.book);
    this.resize(); addEventListener('resize', this.resize); addEventListener('pointermove', this.move, { passive: true }); canvas.addEventListener('pointerdown', this.press); canvas.addEventListener('click', this.click); document.addEventListener('visibilitychange', this.wake);
  }

  /** One strip: the project's colour, its picture at the top and its name running down the side. */
  private async print(index: number, canvas: HTMLCanvasElement, map: THREE.CanvasTexture) {
    const sheet = sheets[index], title = projects.find(item => item.id === sheet.id)!.title, g = canvas.getContext('2d')!, w = canvas.width, h = canvas.height;
    const draw = (image?: HTMLImageElement) => {
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = sheet.bg; g.fillRect(0, 0, w, h);
      if (image) { const box = w - 56, tall = box * 0.72, r = image.width / image.height, want = box / tall, sw = r > want ? image.height * want : image.width, sh = r > want ? image.height : image.width / want; g.save(); g.beginPath(); g.roundRect(28, 28, box, tall, 14); g.clip(); g.drawImage(image, (image.width - sw) / 2, 0, sw, sh, 28, 28, box, tall); g.restore(); }
      g.fillStyle = sheet.fg; g.textBaseline = 'alphabetic'; g.fontStretch = 'normal'; g.save(); g.translate(w - 40, 424); g.rotate(Math.PI / 2); g.font = `800 200px ${FACE}`; g.letterSpacing = '-9px'; const size = Math.min(200, 200 * 900 / g.measureText(title).width); g.font = `800 ${size}px ${FACE}`; g.letterSpacing = `${-size * 0.045}px`; g.fillText(title, 0, size * 0.73); g.restore();
      g.letterSpacing = '0px'; map.needsUpdate = true; if (!this.raf) this.wake();
    };
    await document.fonts.load(`800 60px ${FACE}`).catch(() => {}); draw();
    const image = new Image(); image.src = sheet.still; await image.decode().then(() => { if (!this.dead) draw(image); }, () => {});
  }
  /** The cover wears the visitor's ink, turned dark so it stands out from the page behind it. */
  setInk(ink: string) {
    const { canvas, map } = this.cover, g = canvas.getContext('2d')!, w = canvas.width, h = canvas.height; void document.fonts.load(`800 60px ${FACE}`).then(() => {
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#111214'; g.fillRect(0, 0, w, h); g.fillStyle = ink; g.save(); g.translate(56, 70); g.scale(1.5, 1.5); logoPaths.forEach(d => g.fill(new Path2D(d))); g.restore();
      g.fillStyle = '#FFFFFF'; g.font = `700 58px ${FACE}`; g.letterSpacing = '-2px'; ['Sample book', 'Dhruv Poddar', '2019 to 2026'].forEach((line, i) => { g.globalAlpha = i ? 0.62 : 1; g.fillText(line, 60, h - 470 + i * 70); }); g.globalAlpha = 1; g.letterSpacing = '0px'; map.needsUpdate = true; this.wake();
    });
  }

  private resize = () => {
    const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight; this.tall = w / h < 0.95;
    this.renderer.setPixelRatio(this.ratio); this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.wake();
  };
  private move = (event: PointerEvent) => {
    const box = this.canvas.getBoundingClientRect(); this.pointer.set((event.clientX - box.left) / box.width * 2 - 1, 1 - (event.clientY - box.top) / box.height * 2); this.inside = event.target === this.canvas && event.pointerType === 'mouse';
    if (event.pointerType === 'mouse') this.aim = clamp((event.clientX - box.left) / box.width, 0, 1); if (!this.inside) this.point(-1);
  };
  private press = (event: PointerEvent) => { this.down = { x: event.clientX, y: event.clientY }; };
  private click = (event: MouseEvent) => { if (Math.hypot(event.clientX - this.down.x, event.clientY - this.down.y) > 8) return; const box = this.canvas.getBoundingClientRect(); this.pointer.set((event.clientX - box.left) / box.width * 2 - 1, 1 - (event.clientY - box.top) / box.height * 2); const index = this.hit(); if (index > -2) this.onPick?.(Math.max(0, index)); };
  private hit() { this.ray.setFromCamera(this.pointer, this.camera); const found = this.ray.intersectObjects(this.strips.map(item => item.mesh), false)[0]; return found ? found.object.userData.index as number : -2; }
  private point(index: number) { if (index === this.hover) return; this.hover = index; this.canvas.style.cursor = index >= 0 ? 'pointer' : ''; }

  setActive(active: boolean) { if (active !== this.active) { this.active = active; this.wake(); } }
  /** Starts once every strip has its colour, name and picture, or after a second and a half on a slow line. */
  async start() { await Promise.race([Promise.all(this.printed), new Promise(done => setTimeout(done, 1500))]); await this.renderer.compileAsync(this.scene, this.camera).catch(() => {}); if (this.dead) return; this.started = true; this.wake(); }
  private wake = () => { cancelAnimationFrame(this.raf); this.raf = 0; if (this.dead || !this.started || !this.active || document.hidden) return; this.last = performance.now(); this.raf = requestAnimationFrame(this.frame); };
  private frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame); const dt = Math.min(0.05, Math.max(0, now - this.last) / 1000); this.last = now; this.clock += dt;
    if (this.clock > 2 && dt > 0.026) { if (++this.slow > 40 && this.ratio > 1) { this.ratio = Math.max(1, this.ratio - 0.35); this.slow = 0; this.resize(); return; } } else this.slow = Math.max(0, this.slow - 0.5);
    this.step(dt); this.renderer.render(this.scene, this.camera);
  };
  private step(dt: number) {
    const breathe = this.still ? 0 : Math.sin(this.clock * 0.55) * 0.02, away = clamp(this.scroll * 1.3, 0, 1), want = (0.86 + (this.aim - 0.5) * 0.22 + breathe) * (1 - away * 0.94);
    this.open = this.still ? want : damp(this.open, this.clock < 0.25 ? 0 : want, this.clock < 2 ? 2.6 : 4, dt);
    if (this.inside && away < 0.4) this.point(Math.max(-1, this.hit()));
    this.lean.x = damp(this.lean.x, this.still ? 0 : this.pointer.x < 2 ? this.pointer.x : 0, 3, dt); this.lean.y = damp(this.lean.y, this.still ? 0 : this.pointer.y < 2 ? this.pointer.y : 0, 3, dt);
    const view = 2 * 14 * Math.tan(THREE.MathUtils.degToRad(13)), wide = view * this.camera.aspect, spread = this.tall ? 1.5 : 1.95, from = this.tall ? 0.78 : 0.98, tablet = this.tall ? THREE.MathUtils.clamp((this.camera.aspect - 0.56) / 0.12, 0, 1) : 0; // An upright tablet: smaller and lower, so the name above stays clear.
    const short = this.canvas.clientWidth < 761 && this.canvas.clientHeight < 700 ? 1 : 0; // A short phone: smaller and higher, so the text below stays clear.
    this.book.scale.setScalar(this.tall ? Math.min(wide / 6.6, view / 11) * (1 - tablet * 0.15) * (1 - short * 0.13) : Math.min(wide / 9.6, view / 6.9));
    this.book.position.set(this.tall ? wide * 0.02 : wide * 0.165, (this.tall ? -view * (0.13 + tablet * 0.078 - short * 0.058) : -view * 0.41) + away * view * 0.12, 0);
    this.book.rotation.set(-0.2 - this.lean.y * 0.06, -0.14 + this.lean.x * 0.1, 0);
    this.strips.forEach((item, i) => {
      const t = i / (N - 1); item.lift = damp(item.lift, this.hover === i - 1 && this.hover >= 0 ? 1 : 0, 9, dt);
      item.turn.rotation.z = (from - t * spread) * this.open + (1 - this.open) * 0.08; item.mesh.position.y = item.lift * 0.42; item.mesh.position.z = item.lift * 0.02;
    });
    this.onHover?.(this.hover);
  }
  dispose() {
    this.dead = true; cancelAnimationFrame(this.raf); removeEventListener('resize', this.resize); removeEventListener('pointermove', this.move); this.canvas.removeEventListener('pointerdown', this.press); this.canvas.removeEventListener('click', this.click); document.removeEventListener('visibilitychange', this.wake);
    this.scene.traverse(object => { const mesh = object as THREE.Mesh; mesh.geometry?.dispose(); ([] as THREE.Material[]).concat(mesh.material ?? []).forEach(material => { (material as THREE.MeshPhysicalMaterial).map?.dispose(); material.dispose(); }); }); this.renderer.dispose();
  }
}
