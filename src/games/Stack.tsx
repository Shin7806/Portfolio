import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { sfx } from '../lib/sound';
import { Cheer } from './cheer';
import { Stage, block, damp, open3D, painted } from './set';
import type { GameProps } from './types';

type Sheet = { x: number; z: number; w: number; d: number; skin: number };
type Scrap = { mesh: THREE.Mesh; go: THREE.Vector3; spin: THREE.Vector3 };
const THICK = 0.26, BASE = 3, NEAR = 0.075;
/** Real laminate finishes: the face, its marks and the board under it. */
const skins: { top: string; mark: string; kind: 'wood' | 'stone' | 'plain' | 'line' | 'terrazzo'; rough: number }[] = [
  { top: '#A87850', mark: '#7F5434', kind: 'wood', rough: 0.55 }, { top: '#EFE9DD', mark: '#B9AF9F', kind: 'stone', rough: 0.18 }, { top: '#26334A', mark: '#31415C', kind: 'plain', rough: 0.4 },
  { top: '#B5563C', mark: '#93402A', kind: 'line', rough: 0.5 }, { top: '#5F3A26', mark: '#3E2315', kind: 'wood', rough: 0.45 }, { top: '#8FAE98', mark: '#A2BEAA', kind: 'plain', rough: 0.6 },
  { top: '#D8B467', mark: '#B8924A', kind: 'line', rough: 0.3 }, { top: '#ECE7F0', mark: '#B9644C', kind: 'terrazzo', rough: 0.25 }, { top: '#2C2E36', mark: '#70757F', kind: 'stone', rough: 0.15 }, { top: '#DCAE82', mark: '#B98556', kind: 'wood', rough: 0.55 },
];
const paintSkin = (skin: (typeof skins)[number]) => painted(512, 512, g => {
  let seed = 11; const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647; g.fillStyle = skin.top; g.fillRect(0, 0, 512, 512); g.strokeStyle = g.fillStyle = skin.mark;
  if (skin.kind === 'wood') { for (let y = -30; y < 540; y += 3.2) { g.globalAlpha = 0.1 + rand() * 0.42; g.lineWidth = 0.6 + rand() * 2.1; g.beginPath(); for (let x = 0; x <= 512; x += 16) { const knot = Math.exp(-(((x - 300) / 90) ** 2)) * Math.exp(-(((y - 260) / 70) ** 2)); g.lineTo(x, y + Math.sin(x * 0.012 + y * 0.018) * 9 + knot * (y < 260 ? -26 : 26)); } g.stroke(); } g.globalAlpha = 0.5; g.beginPath(); g.ellipse(300, 260, 17, 7, 0, 0, 7); g.fill(); }
  if (skin.kind === 'stone') for (let i = 0; i < 15; i++) { g.globalAlpha = 0.12 + rand() * 0.6; g.lineWidth = 0.6 + rand() ** 3 * 7; g.beginPath(); let x = rand() * 620 - 60, y = -10; g.moveTo(x, y); while (y < 530) { x += (rand() - 0.42) * 52; y += 14 + rand() * 24; g.lineTo(x, y); } g.stroke(); }
  if (skin.kind === 'line') for (let x = 0; x < 512; x += 16) { g.globalAlpha = 0.85; g.fillRect(x, 0, 5, 512); }
  if (skin.kind === 'terrazzo') for (let i = 0; i < 260; i++) { g.fillStyle = ['#B9644C', '#5F7B69', '#D9B45F', '#6E88A8', '#3A3D46'][i % 5]; g.beginPath(); const x = rand() * 512, y = rand() * 512, r = 3 + rand() * 11, a = rand() * 6; for (let k = 0; k < 5; k++) g.lineTo(x + Math.cos(a + k * 1.26) * r * (0.6 + rand() * 0.5), y + Math.sin(a + k * 1.26) * r * (0.6 + rand() * 0.5)); g.fill(); }
  g.globalAlpha = 0.05; for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? '#000' : '#fff'; g.fillRect(rand() * 512, rand() * 512, 1.5, 1.5); } g.globalAlpha = 1;
});
const skies = ['#C9D8E6', '#D9E4D6', '#EAD6C6', '#CFCBE6', '#F0C9BC', '#2B3350'];

/** Tower stacking with real sheets: laminate on ply, cut where it overhangs. Exact drops chain, and from the third in a row they grow the sheet back. */
export default function Stack({ onScore, onOver, over, demo }: GameProps) {
  const field = useRef<HTMLDivElement>(null), calls = useRef({ onScore, onOver, over });
  useEffect(() => { calls.current = { onScore, onOver, over }; });
  useEffect(() => open3D(field.current!, () => {
    const host = field.current!, cheer = new Cheer(host), view = new THREE.Vector3(1, 0.86, 1).normalize(); let need = 9; const stage = new Stage(host, { fov: 24, reach: 5.5, size: aspect => { need = Math.max(7.6 / aspect, 7.4); } }), { scene, camera, key } = stage;
    const faces = skins.map(skin => { const map = paintSkin(skin); map.wrapS = map.wrapT = THREE.RepeatWrapping; return new THREE.MeshPhysicalMaterial({ map, roughness: skin.rough, clearcoat: skin.rough < 0.32 ? 0.7 : 0.12, clearcoatRoughness: 0.2 }); });
    const ply = painted(64, 64, g => { ['#D9B68C', '#B98F62', '#E2C39B', '#A97F54', '#D9B68C', '#BC9264', '#E0C096'].forEach((colour, i) => { g.fillStyle = colour; g.fillRect(0, 5 + i * 8, 64, 8); }); g.fillStyle = '#4A3628'; g.fillRect(0, 0, 64, 5); g.fillRect(0, 60, 64, 4); g.globalAlpha = 0.12; for (let i = 0; i < 240; i++) { g.fillStyle = i % 2 ? '#000' : '#fff'; g.fillRect(Math.random() * 64, 5 + Math.random() * 54, 5, 1); } }); ply.wrapS = THREE.RepeatWrapping; const side = new THREE.MeshStandardMaterial({ map: ply, roughness: 0.85 });
    // The face is mapped from where the sheet lies, so a cut sheet keeps its grain.
    const slab = (s: Sheet) => { const shape = block(s.w, THICK, s.d, 0.018, 2), at = shape.attributes.position, face = shape.attributes.normal, uv = shape.attributes.uv; for (let i = 0; i < at.count; i++) if (Math.abs(face.getY(i)) > 0.6) uv.setXY(i, (at.getX(i) + s.x) / BASE + 0.5, (at.getZ(i) + s.z) / BASE + 0.5); else uv.setXY(i, (Math.abs(face.getX(i)) > 0.6 ? at.getZ(i) : at.getX(i)) / 1.4, at.getY(i) / THICK + 0.5); const mesh = new THREE.Mesh(shape, [side, side, faces[s.skin], faces[s.skin], side, side]); mesh.castShadow = mesh.receiveShadow = true; mesh.position.set(s.x, 0, s.z); return mesh; };
    // A pallet on a workshop floor.
    const wood = new THREE.MeshStandardMaterial({ color: '#B08A62', roughness: 0.9 }), pallet = new THREE.Group(); for (let i = -2; i <= 2; i++) { const plank = new THREE.Mesh(block(3.7, 0.1, 0.58, 0.02), wood); plank.position.set(0, -0.05, i * 0.77); pallet.add(plank); } for (const x of [-1.6, 0, 1.6]) { const beam = new THREE.Mesh(block(0.3, 0.34, 3.66, 0.02), wood); beam.position.set(x, -0.27, 0); pallet.add(beam); } pallet.traverse(node => { node.castShadow = node.receiveShadow = true; }); scene.add(pallet);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(40, 48), new THREE.MeshStandardMaterial({ color: '#D9DDE1', roughness: 0.75 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.44; ground.receiveShadow = true; scene.add(ground); stage.floor = -0.44;
    const sky = new THREE.Color(skies[0]), wantSky = new THREE.Color(skies[0]); scene.background = sky; scene.fog = new THREE.Fog(sky, 18, 46);
    const ring = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0, side: THREE.DoubleSide, toneMapped: false })); ring.rotation.x = -Math.PI / 2; scene.add(ring);
    const glow = (s: Sheet) => { const shape = new THREE.Shape(), hole = new THREE.Path(), w = s.w / 2, d = s.d / 2, o = 0.09; shape.moveTo(-w - o, -d - o).lineTo(w + o, -d - o).lineTo(w + o, d + o).lineTo(-w - o, d + o); hole.moveTo(-w, -d).lineTo(-w, d).lineTo(w, d).lineTo(w, -d); shape.holes.push(hole); ring.geometry.dispose(); ring.geometry = new THREE.ShapeGeometry(shape); };

    const pile: Sheet[] = [{ x: 0, z: 0, w: BASE, d: BASE, skin: 0 }], meshes = [slab(pile[0])]; meshes[0].position.y = THICK / 2; scene.add(meshes[0]);
    let scraps: Scrap[] = [], live: Sheet & { axis: 'x' | 'z'; dir: number }, mover: THREE.Mesh, height = 0, dead = false, streak = 0, pulse = 0, drop = 0, wide = need, time = 0, aim = 0;
    const spawn = () => { const top = pile.at(-1)!, axis = pile.length % 2 ? 'x' : 'z', dir = Math.floor(pile.length / 2) % 2 ? -1 : 1; live = { ...top, axis, dir, skin: pile.length % skins.length }; live[axis] = top[axis] - 4.1 * dir; mover = slab(live); scene.add(mover); aim = Math.random() < 0.82 ? 0.02 : 0.24 + Math.random() * 0.2; wantSky.set(skies[Math.floor(pile.length / 10) % skies.length]); };
    const fall = (s: Sheet, y: number, away: number, axis: 'x' | 'z') => { const mesh = slab(s); mesh.position.y = y; scene.add(mesh); const go = new THREE.Vector3(0, 0.4, 0), spin = new THREE.Vector3(); go[axis] = away * 1.5; spin[axis === 'x' ? 'z' : 'x'] = (axis === 'x' ? -away : away) * 2.6; spin.y = Math.random() - 0.5; scraps.push({ mesh, go, spin }); };
    const place = () => {
      if (dead) return; const top = pile.at(-1)!, { axis } = live, size = axis === 'x' ? 'w' : 'd', off = live[axis] - top[axis], lap = top[size] - Math.abs(off), y = pile.length * THICK + THICK / 2;
      scene.remove(mover); mover.geometry.dispose();
      if (lap <= 0.02) { fall(live, y, live.dir * 0.7, axis); dead = true; stage.slow = 0.25; stage.shake(0.6); cheer.streak(0); sfx.hit(); calls.current.onOver(pile.length - 1); return; }
      const near = Math.abs(off) < NEAR, spot = stage.where(live.x, y, live.z);
      if (near) {
        live[axis] = top[axis]; streak++; sfx.perfect(streak); let note = ''; if (streak >= 3) { const was = live.w + live.d; live.w = Math.min(BASE, live.w + 0.14); live.d = Math.min(BASE, live.d + 0.14); if (live.w + live.d > was) note = 'The sheet grows back'; }
        pulse = 1; glow(live); ring.position.set(live.x, y + THICK / 2 + 0.01, live.z); drop = -0.05; stage.shake(0.12 + Math.min(streak, 8) * 0.03); cheer.pop(['', 'Perfect', 'Double', 'Triple', 'On a roll', 'Flawless'][Math.min(streak, 5)] + (streak > 5 ? ` ×${streak}` : ''), 0.5, 0.2, Math.min(3, 1 + Math.floor(streak / 2)), note);
        for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) stage.burst(live.x + x * live.w / 2, y + 0.1, live.z + z * live.d / 2, ['#FFFFFF', skins[live.skin].top, '#FFD21F'], 3 + Math.min(streak, 7), { power: 1.7, size: 0.075, up: 1.8 });
      } else {
        streak = 0; const away = Math.sign(off), cut = top[size] - lap, piece: Sheet = { ...live }; live[size] = lap; live[axis] = top[axis] + off / 2; piece[size] = cut; piece[axis] = live[axis] + away * (lap + cut) / 2; fall(piece, y, away, axis); sfx.drop(); drop = -0.035; stage.shake(0.2);
        const edge = live[axis] + away * lap / 2; for (let i = 0; i < 9; i++) { const along = (Math.random() - 0.5) * (axis === 'x' ? live.d : live.w); stage.burst(axis === 'x' ? edge : live.x + along, y, axis === 'z' ? edge : live.z + along, ['#D9B68C', '#E9D3B4', '#B98F62'], 1, { power: 1, size: 0.05, up: 1 }); }
        if (lap / BASE < 0.16) cheer.pop('Careful', spot[0], spot[1] - 0.12, 1);
      }
      cheer.streak(streak, 1, 'perfect'); const kept: Sheet = { x: live.x, z: live.z, w: live.w, d: live.d, skin: live.skin }, mesh = slab(kept); mesh.position.y = y; scene.add(mesh); pile.push(kept); meshes.push(mesh); const n = pile.length - 1; calls.current.onScore(n); if (n % 10 === 0) cheer.pop(`${n} sheets`, 0.5, 0.36, 3); if (meshes.length > 60) { const old = meshes[meshes.length - 61]; if (old.visible && !dead) old.visible = false; } spawn();
    };
    spawn(); wide = need;
    stage.run((dt, real) => {
      time += dt; const top = pile.at(-1)!;
      if (!dead) { const speed = 3.5 + Math.min(4.3, pile.length * 0.088); live[live.axis] += live.dir * speed * dt; const off = (live[live.axis] - top[live.axis]) * live.dir; if (off > 4.1) live.dir *= -1; mover.position.set(live.x, pile.length * THICK + THICK / 2, live.z); if (demo && Math.abs(live[live.axis] - top[live.axis] + aim) < speed * dt * 0.7) { if (aim < 0.05) live[live.axis] = top[live.axis]; place(); } }
      drop = damp(drop, 0, 9, real); meshes.slice(-7).forEach((mesh, i, all) => { mesh.position.y = (meshes.length - all.length + i) * THICK + THICK / 2 + drop * (i + 1) / all.length; });
      pulse = Math.max(0, pulse - real * 1.9); (ring.material as THREE.MeshBasicMaterial).opacity = pulse; ring.scale.setScalar(1 + (1 - pulse) * 0.55); ring.visible = pulse > 0;
      for (const piece of scraps) { piece.go.y -= 9.5 * dt; piece.mesh.position.addScaledVector(piece.go, dt); piece.mesh.rotation.x += piece.spin.x * dt; piece.mesh.rotation.y += piece.spin.y * dt; piece.mesh.rotation.z += piece.spin.z * dt; if (piece.mesh.position.y < stage.floor + 0.14 && piece.go.y < 0) { piece.mesh.position.y = stage.floor + 0.14; piece.go.set(piece.go.x * 0.6, piece.go.y * -0.24, piece.go.z * 0.6); piece.spin.multiplyScalar(0.4); if (Math.abs(piece.go.y) < 0.5) { piece.go.set(0, 0, 0); piece.spin.set(0, 0, 0); piece.mesh.rotation.x = damp(piece.mesh.rotation.x, Math.round(piece.mesh.rotation.x / Math.PI) * Math.PI, 14, dt); piece.mesh.rotation.z = damp(piece.mesh.rotation.z, Math.round(piece.mesh.rotation.z / Math.PI) * Math.PI, 14, dt); } } }
      while (scraps.length > 26) { const old = scraps.shift()!; scene.remove(old.mesh); old.mesh.geometry.dispose(); }
      const tall = pile.length * THICK; if (dead) meshes.forEach(mesh => { mesh.visible = true; }); height = damp(height, dead ? tall / 2 : tall, 3.4, real); wide = damp(wide, dead ? Math.max(need, tall * 1.15 + 3.4) : need, 2.4, real); const far = wide / 2 / Math.tan(camera.fov * Math.PI / 360), turn = dead && !stage.still ? time * 0.1 : 0;
      camera.position.set(view.x * far, height + view.y * far * 0.86, view.z * far); camera.position.applyAxisAngle(new THREE.Vector3(0, 1, 0), dead ? turn % 6.28 : 0); camera.lookAt(0, height - 0.35, 0); key.position.set(-4.5, height + 9, 3.5); key.target.position.set(0, height - 1, 0); sky.lerp(wantSky, 1 - Math.exp(-real * 0.9)); (scene.fog as THREE.Fog).near = far * 0.95; (scene.fog as THREE.Fog).far = far * 2.3;
    });
    const press = (event: KeyboardEvent) => { if (calls.current.over || event.code !== 'Space' && event.code !== 'Enter') return; event.preventDefault(); if (!event.repeat) place(); }, tap = () => { if (!calls.current.over) place(); }; if (!demo) { addEventListener('keydown', press); host.addEventListener('pointerdown', tap); }
    return () => { removeEventListener('keydown', press); host.removeEventListener('pointerdown', tap); scraps = []; cheer.dispose(); stage.dispose(); };
  }), [demo]);
  return <div ref={field} className="field field-stack" />;
}
