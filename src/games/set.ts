import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { reducedMotion } from '../state/store';

type Bit = { at: THREE.Vector3; go: THREE.Vector3; turn: THREE.Vector3; spin: THREE.Vector3; life: number; size: number };
const BITS = 260;
export const damp = (from: number, to: number, rate: number, dt: number) => from + (to - from) * (1 - Math.exp(-rate * dt));
/** Rounded slab, shared by most things in the games. */
export const block = (w: number, h: number, d: number, r = 0.06, steps = 3) => new RoundedBoxGeometry(w, h, d, steps, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
/** A picture painted once on a canvas and used as a texture. */
export function painted(w: number, h: number, paint: (g: CanvasRenderingContext2D, w: number, h: number) => void, colour = true) { const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h; paint(canvas.getContext('2d')!, w, h); const map = new THREE.CanvasTexture(canvas); if (colour) map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; return map; }

/** The stage the 3D games share: a renderer with soft shadows and room reflections, a key light, debris, camera shake and slow motion. */
export class Stage {
  readonly renderer: THREE.WebGLRenderer; readonly scene = new THREE.Scene(); readonly camera: THREE.PerspectiveCamera; readonly key = new THREE.DirectionalLight('#FFF4E4', 2.2); readonly fill = new THREE.HemisphereLight('#FFFFFF', '#8A8178', 0.5); readonly still = reducedMotion();
  /** 1 is normal speed. Set it lower and it recovers by itself. */
  slow = 1; floor = -99; private jolt = 0; private bits: Bit[] = []; private cloud: THREE.InstancedMesh; private next = 0; private frame = 0; private last = 0; private fit: ResizeObserver; private spot = new THREE.Object3D();
  constructor(readonly host: HTMLElement, { fov = 30, reach = 8, size = () => {} }: { fov?: number; reach?: number; size?: (aspect: number) => void } = {}) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); this.renderer.toneMapping = THREE.NeutralToneMapping; this.renderer.toneMappingExposure = 0.94; this.renderer.shadowMap.enabled = true; this.renderer.shadowMap.type = THREE.PCFShadowMap; host.prepend(this.renderer.domElement);
    const maker = new THREE.PMREMGenerator(this.renderer); this.scene.environment = maker.fromScene(new RoomEnvironment(), 0.03).texture; this.scene.environmentIntensity = 0.34; maker.dispose();
    this.camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 200); this.key.castShadow = true; this.key.shadow.mapSize.set(2048, 2048); this.key.shadow.radius = 4; this.key.shadow.bias = -0.0004; this.key.shadow.normalBias = 0.02; Object.assign(this.key.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 0.5, far: 60 }); this.scene.add(this.key, this.key.target, this.fill);
    this.cloud = new THREE.InstancedMesh(block(1, 1, 1, 0.16, 2), new THREE.MeshStandardMaterial({ roughness: 0.42 }), BITS); this.cloud.frustumCulled = false; this.cloud.castShadow = true; this.spot.scale.setScalar(0); this.spot.updateMatrix(); for (let i = 0; i < BITS; i++) { this.cloud.setMatrixAt(i, this.spot.matrix); this.cloud.setColorAt(i, new THREE.Color('#fff')); this.bits.push({ at: new THREE.Vector3(), go: new THREE.Vector3(), turn: new THREE.Vector3(), spin: new THREE.Vector3(), life: 0, size: 0 }); } this.scene.add(this.cloud);
    const resize = () => { const w = host.clientWidth || 2, h = host.clientHeight || 2; this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); this.renderer.setSize(w, h, false); this.camera.aspect = w / h; size(w / h); this.camera.updateProjectionMatrix(); }; this.fit = new ResizeObserver(resize); this.fit.observe(host); resize();
  }
  /** Throws `n` pieces of debris out from a point. */
  burst(x: number, y: number, z: number, colours: string[], n: number, { power = 3, size = 0.1, up = 1.4, life = 0.9 } = {}) {
    if (this.still) n = Math.ceil(n / 4); for (let i = 0; i < n; i++) { const bit = this.bits[this.next], a = Math.random() * 6.28, v = power * (0.3 + Math.random() * 0.8); bit.at.set(x, y, z); bit.go.set(Math.cos(a) * v, Math.sin(a) * v * 0.7 + up * Math.random() * 1.6, (Math.random() - 0.3) * v); bit.turn.set(a, a * 2, 0); bit.spin.set(Math.random() * 14 - 7, Math.random() * 14 - 7, Math.random() * 14 - 7); bit.life = life * (0.6 + Math.random() * 0.7); bit.size = size * (0.5 + Math.random() * 0.9); this.cloud.setColorAt(this.next, new THREE.Color(colours[i % colours.length])); this.next = (this.next + 1) % BITS; } this.cloud.instanceColor!.needsUpdate = true;
  }
  shake(much: number) { if (!this.still) this.jolt = Math.min(1, Math.max(this.jolt, much)); }
  /** Where a point in the scene is on the field, in shares of it. */
  where(x: number, y: number, z: number): [number, number] { const v = new THREE.Vector3(x, y, z).project(this.camera); return [v.x / 2 + 0.5, 0.5 - v.y / 2]; }
  run(step: (dt: number, real: number) => void) {
    this.last = performance.now(); const home = new THREE.Vector3();
    const loop = (now: number) => {
      this.frame = requestAnimationFrame(loop); const real = Math.min(0.033, Math.max(0.0001, (now - this.last) / 1000)); this.last = now; this.slow = Math.min(1, this.slow + real * 0.9); const dt = real * this.slow; step(dt, real);
      this.bits.forEach((bit, i) => { if (bit.life <= 0) return; bit.life -= dt; bit.go.y -= 9.5 * dt; bit.at.addScaledVector(bit.go, dt); if (bit.at.y < this.floor + bit.size / 2 && bit.go.y < 0) { bit.at.y = this.floor + bit.size / 2; bit.go.y *= -0.42; bit.go.x *= 0.7; bit.go.z *= 0.7; bit.spin.multiplyScalar(0.6); } bit.turn.addScaledVector(bit.spin, dt); this.spot.position.copy(bit.at); this.spot.rotation.set(bit.turn.x, bit.turn.y, bit.turn.z); this.spot.scale.setScalar(bit.life <= 0 ? 0 : bit.size * Math.min(1, bit.life * 4)); this.spot.updateMatrix(); this.cloud.setMatrixAt(i, this.spot.matrix); }); this.cloud.instanceMatrix.needsUpdate = true;
      this.jolt = Math.max(0, this.jolt - real * 2.8); home.copy(this.camera.position); const k = this.jolt ** 2 * 0.34; if (k > 0) { this.camera.position.x += (Math.random() - 0.5) * k; this.camera.position.y += (Math.random() - 0.5) * k; } this.renderer.render(this.scene, this.camera); this.camera.position.copy(home);
    };
    this.frame = requestAnimationFrame(loop);
  }
  dispose() { cancelAnimationFrame(this.frame); this.fit.disconnect(); this.scene.traverse(node => { const mesh = node as THREE.Mesh; mesh.geometry?.dispose(); (Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : []).forEach(material => { Object.values(material).forEach(value => { if (value instanceof THREE.Texture) value.dispose(); }); material.dispose(); }); }); this.scene.environment?.dispose(); this.renderer.dispose(); this.renderer.forceContextLoss(); this.renderer.domElement.remove(); }
}
/** Starts a 3D game, or says plainly why it cannot. */
export function open3D(host: HTMLElement, make: () => () => void) { try { return make(); } catch (error) { console.info('No 3D here:', error); const note = document.createElement('p'); note.className = 'field-note'; note.textContent = 'This game needs 3D graphics, and this browser has them turned off.'; host.append(note); return () => note.remove(); } }
