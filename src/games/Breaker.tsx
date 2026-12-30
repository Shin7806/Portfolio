import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { posts } from '../data/archive-posts';
import { sfx } from '../lib/sound';
import { get, set } from '../state/store';
import { Cheer } from './cheer';
import { Stage, block, damp, open3D, painted } from './set';
import type { GameProps } from './types';

/* The rules run on a flat 720 by 880 field; the scene shows it a hundredth of the size, with y turned up. */
const W = 720, H = 880, COLS = 12, ROWS = 10, BW = W / COLS, BH = 50, PADDLE_Y = 816, N = COLS * ROWS, LOOSE = 70, TAIL = 16;
type Brick = { x: number; y: number; alive: boolean };
type Ball = { x: number; y: number; vx: number; vy: number; stuck: boolean; mesh: THREE.Group; trail: [number, number][] };
type Kind = 'wide' | 'multi' | 'life';
type Drop = { x: number; y: number; kind: Kind; mesh: THREE.Group };
type Loose = { at: THREE.Vector3; go: THREE.Vector3; turn: THREE.Euler; spin: THREE.Vector3; life: number };
/** Only posters close to the frame's own shape, so each fills it from rail to rail. */
const order = ['CgoYIxuLGhE', 'CsGNQLXt0kA', 'DMmO8WTpRVC', 'ChRYLNCrR_u', 'Ci4OedhrS72', 'C7ntbmdPTCr'].map(code => posts.find(post => post.post === code)!), X = (x: number) => (x - W / 2) / 100, Y = (y: number) => (H / 2 - y) / 100;
const gifts: Record<Kind, [colour: string, name: string]> = { wide: ['#3FAE6A', 'Wide paddle'], multi: ['#FFB21F', 'Three balls'], life: ['#F26A8D', 'Extra ball'] };
/** Bricks broken without touching the paddle, before the ball catches fire and goes straight through. */
const FIRE = 7;

/** Breakout in a lit frame. The wall is a glossy mosaic of a poster; knocking it down shows the real one hanging behind. */
export default function Breaker({ onScore, onOver, over, demo }: GameProps) {
  const field = useRef<HTMLDivElement>(null), calls = useRef({ onScore, onOver, over });
  useEffect(() => { calls.current = { onScore, onOver, over }; });
  useEffect(() => open3D(field.current!, () => {
    const host = field.current!, cheer = new Cheer(host); let far = 18; const stage = new Stage(host, { fov: 28, reach: 6.5, size: aspect => { far = Math.max(9.7, 8.1 / aspect) / 2 / Math.tan(14 * Math.PI / 180); } }), { scene, camera, key } = stage, spot = new THREE.Object3D(), tone = new THREE.Color();
    scene.background = new THREE.Color('#17191F'); key.position.set(-4.4, 6, 9); key.intensity = 2; stage.fill.intensity = 0.6; stage.floor = -5.2;
    // The frame: a dark back board, metal rails, and the poster on the board.
    const board = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshStandardMaterial({ color: '#23262E', roughness: 0.9 })); board.position.z = -0.42; board.receiveShadow = true; scene.add(board);
    const metal = new THREE.MeshPhysicalMaterial({ color: '#AEB4BE', metalness: 1, roughness: 0.26, clearcoat: 0.4 }); for (const [x, y, w, h] of [[-3.73, 0, 0.2, 9], [3.73, 0, 0.2, 9], [0, 4.52, 7.66, 0.2]]) { const rail = new THREE.Mesh(block(w, h, 0.62, 0.07), metal); rail.position.set(x, y, 0); rail.castShadow = rail.receiveShadow = true; scene.add(rail); }
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(7.3, 8.84), new THREE.MeshStandardMaterial({ color: '#777', roughness: 0.75 })); poster.position.set(0, 0, -0.36); poster.receiveShadow = true; scene.add(poster); const print = poster.material as THREE.MeshStandardMaterial;
    // While the wall stands, a veil fades the poster to a quiet print, deepest where the ball and paddle are.
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(7.3, 8.84), new THREE.MeshBasicMaterial({ map: painted(4, 256, (g, w, h) => { const down = g.createLinearGradient(0, 0, 0, h); down.addColorStop(0, 'rgba(38,42,52,.26)'); down.addColorStop(0.6, 'rgba(34,38,48,.4)'); down.addColorStop(1, 'rgba(24,27,35,.72)'); g.fillStyle = down; g.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false, toneMapped: false })); veil.position.z = -0.35; scene.add(veil);
    const enamel = () => new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.22 }), shape = block(BW / 100 - 0.045, BH / 100 - 0.045, 0.34, 0.07, 3), wall = new THREE.InstancedMesh(shape, enamel(), N), loose = new THREE.InstancedMesh(shape, enamel(), LOOSE); wall.castShadow = wall.receiveShadow = loose.castShadow = true; wall.frustumCulled = loose.frustumCulled = false; scene.add(wall, loose);
    const flying: Loose[] = Array.from({ length: LOOSE }, () => ({ at: new THREE.Vector3(), go: new THREE.Vector3(), turn: new THREE.Euler(), spin: new THREE.Vector3(), life: 0 })); let nextLoose = 0; spot.scale.setScalar(0); spot.updateMatrix(); flying.forEach((_, i) => { loose.setMatrixAt(i, spot.matrix); loose.setColorAt(i, tone.set('#fff')); });
    const trail = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), TAIL * 6); trail.frustumCulled = false; for (let i = 0; i < TAIL * 6; i++) trail.setColorAt(i, tone.set('#fff')); scene.add(trail);
    const paddle = new THREE.Group(), bar = new THREE.Mesh(block(1.32, 0.17, 0.42, 0.085, 4), metal), mark = new THREE.Mesh(block(0.34, 0.03, 0.43, 0.014), new THREE.MeshStandardMaterial({ color: '#FF5B33', emissive: '#FF5B33', emissiveIntensity: 0.7 })); mark.position.y = 0.075; bar.castShadow = mark.castShadow = true; paddle.add(bar, mark); paddle.position.y = Y(PADDLE_Y + 8); scene.add(paddle);
    const lamp = new THREE.PointLight('#FFFFFF', 5, 5, 1.6); scene.add(lamp); const ballSkin = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.12, clearcoat: 1, emissive: '#FFFFFF', emissiveIntensity: 0.35 });
    const makeBall = (from: Partial<Ball> = {}): Ball => { const mesh = new THREE.Group(), body = new THREE.Mesh(new THREE.SphereGeometry(0.1, 28, 20), ballSkin); body.castShadow = true; mesh.add(body); scene.add(mesh); return { x: px, y: PADDLE_Y - 14, vx: 0, vy: 0, stuck: true, ...from, mesh, trail: [] }; };
    const signs = Object.fromEntries((Object.keys(gifts) as Kind[]).map(kind => [kind, painted(128, 64, (g, w, h) => { g.fillStyle = '#fff'; if (kind === 'wide') { g.beginPath(); g.roundRect(24, 26, 80, 12, 6); g.fill(); g.beginPath(); g.moveTo(8, 32); g.lineTo(24, 18); g.lineTo(24, 46); g.moveTo(120, 32); g.lineTo(104, 18); g.lineTo(104, 46); g.fill(); } if (kind === 'multi') for (const x of [32, 64, 96]) { g.beginPath(); g.arc(x, h / 2, 11, 0, 7); g.fill(); } if (kind === 'life') { g.fillRect(w / 2 - 6, 12, 12, 40); g.fillRect(w / 2 - 20, 26, 40, 12); } })])) as Record<Kind, THREE.CanvasTexture>;
    const makeDrop = (x: number, y: number, kind: Kind): Drop => { const mesh = new THREE.Group(), pill = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.24, 8, 20), new THREE.MeshPhysicalMaterial({ color: gifts[kind][0], roughness: 0.2, clearcoat: 1, emissive: gifts[kind][0], emissiveIntensity: 0.25 })), sign = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.2), new THREE.MeshBasicMaterial({ map: signs[kind], transparent: true })); pill.rotation.z = Math.PI / 2; pill.castShadow = true; sign.position.z = 0.16; mesh.add(pill, sign); mesh.position.set(X(x), Y(y), 0.3); scene.add(mesh); return { x, y, kind, mesh }; };
    const lights = Array.from({ length: 5 }, (_, i) => { const dot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), ballSkin); dot.position.set(-3.35 + i * 0.24, -4.22, 0.1); scene.add(dot); return dot; });

    const width = 132; let level = get().posters.length % order.length, bricks: Brick[] = [], balls: Ball[] = [], drops: Drop[] = [], tints: string[] = [], px = W / 2, target = W / 2, was = px, wide = 0, lives = 3, broken = 0, combo = 0, fire = 0, speed = 470, clear = 0, dead = false, left = false, right = false, gone = false, bump = 0, light = 0, time = 0, wobble = 0;
    const load = () => {
      const post = order[level % order.length], image = new Image(); tints = []; light = 0; bricks = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) bricks.push({ x: c * BW, y: r * BH, alive: true });
      bricks.forEach((_, i) => wall.setColorAt(i, tone.set('#5B6577'))); wall.instanceColor!.needsUpdate = true; image.src = `${post.slides[0].base}-1200.webp`;
      image.onload = () => {
        if (gone) return; const shape = W / H, wide = Math.min(image.naturalWidth, image.naturalHeight * shape), tall = wide / shape, art = painted(1024, Math.round(1024 / shape), (g, w, h) => g.drawImage(image, (image.naturalWidth - wide) / 2, (image.naturalHeight - tall) / 2, wide, tall, 0, 0, w, h)); print.map?.dispose(); print.map = art; print.needsUpdate = true;
        // One flat, brighter colour per brick, taken from the art behind it.
        const tiny = document.createElement('canvas'); tiny.width = COLS; tiny.height = ROWS; const mix = tiny.getContext('2d')!; mix.imageSmoothingQuality = 'high'; mix.drawImage(art.image as HTMLCanvasElement, 0, 0, 1024, 1024 / shape * ROWS * BH / H, 0, 0, COLS, ROWS); const data = mix.getImageData(0, 0, COLS, ROWS).data;
        tints = bricks.map((_, i) => { tone.setRGB(data[i * 4] / 255, data[i * 4 + 1] / 255, data[i * 4 + 2] / 255, THREE.SRGBColorSpace); const tint = { h: 0, s: 0, l: 0 }; tone.getHSL(tint); tone.setHSL(tint.h, Math.min(0.86, tint.s * 1.25 + 0.03), 0.16 + tint.l * 0.6 + ((i * 7) % 5) * 0.012); wall.setColorAt(i, tone); return `#${tone.getHexString()}`; }); wall.instanceColor!.needsUpdate = true;
      };
    };
    const serve = () => { balls.forEach(ball => scene.remove(ball.mesh)); balls = [makeBall()]; combo = 0; fire = 0; cheer.hint(demo ? '' : matchMedia('(pointer: coarse)').matches ? 'Tap to launch' : 'Click, tap or press Space to launch'); };
    const launch = () => balls.forEach(ball => { if (ball.stuck) { ball.stuck = false; const a = (Math.random() - 0.5) * 0.7; ball.vx = Math.sin(a) * speed; ball.vy = -Math.cos(a) * speed; sfx.jump(); cheer.hint(''); } });
    const smash = (i: number, ball: Ball) => {
      const brick = bricks[i], own = tints[i] ?? '#8A93A3'; brick.alive = false; broken++; combo++; sfx.brick(combo); calls.current.onScore(broken); stage.shake(fire > 0 ? 0.34 : 0.17); const x = X(brick.x + BW / 2), y = Y(brick.y + BH / 2);
      const piece = flying[nextLoose]; piece.at.set(x, y, 0); piece.go.set(ball.vx / 210 + Math.random() - 0.5, -ball.vy / 330 + 0.9, 3.2 + Math.random() * 2.6); piece.turn.set(0, 0, 0); piece.spin.set(Math.random() * 10 - 5, Math.random() * 10 - 5, Math.random() * 8 - 4); piece.life = 2.4; loose.setColorAt(nextLoose, tone.set(own)); loose.instanceColor!.needsUpdate = true; nextLoose = (nextLoose + 1) % LOOSE;
      stage.burst(x, y, 0.2, [own, own, '#FFFFFF'], fire > 0 ? 9 : 6, { power: 2.4, size: 0.1 }); const at = stage.where(x, y, 0.3);
      if (combo === FIRE) { fire = 4.5; sfx.win(); cheer.pop('On fire', at[0], at[1], 3, 'The ball goes straight through'); } else if (combo > FIRE && combo % 5 === 0) cheer.pop(`${combo} in a row`, at[0], at[1], 2); else if (combo === 4) cheer.pop('Nice', at[0], at[1], 1);
      if (broken % 50 === 0) cheer.pop(`${broken} bricks`, 0.5, 0.45, 3);
      if (Math.random() < 0.13) drops.push(makeDrop(brick.x + BW / 2, brick.y + BH / 2, Math.random() < 0.46 ? 'multi' : Math.random() < 0.85 ? 'wide' : 'life'));
      if (bricks.every(item => !item.alive)) { clear = 3.2; balls.forEach(item => scene.remove(item.mesh)); drops.forEach(item => scene.remove(item.mesh)); balls = []; drops = []; combo = 0; fire = 0; sfx.win(); const post = order[level % order.length]; cheer.pop('Poster revealed', 0.5, 0.8, 3, post.title); if (!demo && !get().posters.includes(post.id)) set({ posters: [...get().posters, post.id] }); }
    };
    const step = (dt: number) => {
      if (clear > 0) { clear -= dt; if (clear <= 0) { level++; speed = Math.min(760, speed + 55); load(); serve(); } return; }
      if (demo) { const low = balls.filter(ball => ball.vy > 0).sort((a, b) => b.y - a.y)[0]; if (balls.some(ball => ball.stuck) && time > 0.6) launch(); if (low) target = low.x + Math.sin(time * 1.7) * 42; }
      if (left) target -= 780 * dt; if (right) target += 780 * dt; const w = wide > 0 ? width * 1.6 : width; wide -= dt; fire -= dt; target = Math.min(W - w / 2, Math.max(w / 2, target)); px += (target - px) * (1 - Math.exp(-30 * dt));
      for (const ball of balls) {
        if (ball.stuck) { ball.x = px; ball.y = PADDLE_Y - 14; continue; } const steps = Math.ceil(Math.hypot(ball.vx, ball.vy) * dt / 7);
        for (let i = 0; i < steps; i++) {
          ball.x += ball.vx * dt / steps; ball.y += ball.vy * dt / steps; const side = (x: number, y: number) => { sfx.tap(); stage.burst(X(x), Y(y), 0.1, ['#FFFFFF', '#FFD9A0'], 3, { power: 1.3, size: 0.045, life: 0.4 }); };
          if (ball.x < 10) { ball.x = 10; ball.vx = Math.abs(ball.vx); side(0, ball.y); } if (ball.x > W - 10) { ball.x = W - 10; ball.vx = -Math.abs(ball.vx); side(W, ball.y); } if (ball.y < 10) { ball.y = 10; ball.vy = Math.abs(ball.vy); side(ball.x, 0); }
          if (ball.vy > 0 && ball.y > PADDLE_Y - 11 && ball.y < PADDLE_Y + 14 && Math.abs(ball.x - px) < w / 2 + 9) { const a = Math.max(-1, Math.min(1, (ball.x - px) / (w / 2))) * 1.05, v = Math.min(860, speed + broken * 0.7); ball.vx = Math.sin(a) * v; ball.vy = -Math.cos(a) * v; ball.y = PADDLE_Y - 12; if (fire <= 0) combo = 0; bump = 1; sfx.drop(); stage.burst(X(ball.x), Y(PADDLE_Y - 8), 0.1, ['#FFFFFF', '#FF5B33'], 4, { power: 1.4, size: 0.05, life: 0.4 }); }
          const c = Math.floor(ball.x / BW), r = Math.floor(ball.y / BH);
          for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
            const index = (r + dr) * COLS + c + dc, brick = bricks[index]; if (!brick?.alive || c + dc < 0 || c + dc >= COLS || r + dr < 0) continue; const nx = Math.max(brick.x, Math.min(ball.x, brick.x + BW)), ny = Math.max(brick.y, Math.min(ball.y, brick.y + BH)), ox = ball.x - nx, oy = ball.y - ny; if (ox * ox + oy * oy > 81) continue;
            if (fire <= 0) { if (Math.abs(ox) > Math.abs(oy)) ball.vx = Math.abs(ball.vx) * Math.sign(ox || -ball.vx); else ball.vy = Math.abs(ball.vy) * Math.sign(oy || -ball.vy); }
            smash(index, ball); if (clear > 0) return; dr = 2; break;
          }
        }
        ball.trail.unshift([ball.x, ball.y]); ball.trail.length = Math.min(TAIL, ball.trail.length);
      }
      const lost = balls.filter(ball => ball.y >= H + 20); lost.forEach(ball => scene.remove(ball.mesh)); balls = balls.filter(ball => ball.y < H + 20);
      if (!balls.length && clear <= 0) { if (!demo) lives--; stage.shake(0.8); sfx.hit(); drops.forEach(item => scene.remove(item.mesh)); drops = []; wide = 0; if (lives <= 0) { dead = true; stage.slow = 0.3; calls.current.onOver(broken); } else { cheer.pop(lives === 1 ? 'Last ball' : 'Missed', 0.5, 0.62, 1); serve(); } }
      for (const drop of drops) { drop.y += 190 * dt; if (drop.y > PADDLE_Y - 16 && drop.y < PADDLE_Y + 22 && Math.abs(drop.x - px) < w / 2 + 16) { const { kind } = drop; cheer.pop(gifts[kind][1], ...stage.where(X(drop.x), Y(drop.y) + 0.7, 0), 2); stage.burst(X(drop.x), Y(drop.y), 0.3, [gifts[kind][0], '#FFFFFF'], 14, { power: 2 }); drop.y = H + 99; sfx.coin(); if (kind === 'wide') wide = 12; if (kind === 'life') lives = Math.min(5, lives + 1); if (kind === 'multi') { const from = balls.find(ball => !ball.stuck); if (from && balls.length < 6) for (const turn of [-0.45, 0.45]) balls.push(makeBall({ x: from.x, y: from.y, stuck: false, vx: from.vx * Math.cos(turn) - from.vy * Math.sin(turn), vy: from.vx * Math.sin(turn) + from.vy * Math.cos(turn) })); } } }
      drops.filter(drop => drop.y >= H + 30).forEach(drop => scene.remove(drop.mesh)); drops = drops.filter(drop => drop.y < H + 30);
    };
    load(); serve();
    stage.run((dt, real) => {
      time += dt; if (!dead) step(dt); cheer.streak(combo, fire > 0 ? fire / 4.5 : Math.min(1, combo / FIRE), fire > 0 ? 'on fire' : 'in a row');
      bricks.forEach((brick, i) => { spot.position.set(X(brick.x + BW / 2), Y(brick.y + BH / 2), 0); spot.rotation.set(0, 0, 0); spot.scale.setScalar(brick.alive ? 1 : 0); spot.updateMatrix(); wall.setMatrixAt(i, spot.matrix); }); wall.instanceMatrix.needsUpdate = true;
      flying.forEach((piece, i) => { if (piece.life <= 0) return; piece.life -= dt; piece.go.y -= 9.8 * dt; piece.at.addScaledVector(piece.go, dt); piece.turn.x += piece.spin.x * dt; piece.turn.y += piece.spin.y * dt; piece.turn.z += piece.spin.z * dt; spot.position.copy(piece.at); spot.rotation.copy(piece.turn); spot.scale.setScalar(piece.life <= 0 ? 0 : Math.min(1, piece.life * 2)); spot.updateMatrix(); loose.setMatrixAt(i, spot.matrix); }); loose.instanceMatrix.needsUpdate = true;
      const hot = fire > 0; ballSkin.color.set(hot ? '#FF8A3D' : '#FFFFFF'); ballSkin.emissive.set(hot ? '#FF5A1F' : '#FFFFFF'); ballSkin.emissiveIntensity = hot ? 1.6 : 0.35; lamp.color.set(hot ? '#FF7A33' : '#FFFFFF'); lamp.intensity = damp(lamp.intensity, hot ? 26 : 5, 6, real); balls.forEach(ball => { ball.mesh.position.set(X(ball.x), Y(ball.y), 0.05); ball.mesh.scale.setScalar(hot ? 1.3 : 1); }); if (balls[0]) lamp.position.set(X(balls[0].x), Y(balls[0].y), 0.9);
      for (let i = 0; i < TAIL * 6; i++) { const spotAt = balls[Math.floor(i / TAIL)]?.trail[i % TAIL], size = spotAt ? (1 - (i % TAIL) / TAIL) * (hot ? 1.5 : 1) : 0; spot.rotation.set(0, 0, 0); spot.position.set(spotAt ? X(spotAt[0]) : 0, spotAt ? Y(spotAt[1]) : 0, 0); spot.scale.setScalar(size); spot.updateMatrix(); trail.setMatrixAt(i, spot.matrix); trail.setColorAt(i, tone.set(hot ? '#FF6A2A' : '#BFD2FF')); } trail.instanceMatrix.needsUpdate = trail.instanceColor!.needsUpdate = true;
      for (const drop of drops) { drop.mesh.position.set(X(drop.x), Y(drop.y), 0.3); drop.mesh.rotation.z = Math.sin(time * 5 + drop.x) * 0.2; }
      bump = Math.max(0, bump - real * 6); const lean = (px - was) / Math.max(real, 0.001) / 9000; was = px; paddle.position.x = X(px); paddle.position.y = Y(PADDLE_Y + 8) - bump * 0.07; paddle.rotation.z = damp(paddle.rotation.z, -lean * 0.8, 12, real); wobble = damp(wobble, wide > 0 ? 1.6 : 1, 10, real); bar.scale.x = wobble; paddle.visible = clear <= 0; lights.forEach((dot, i) => { dot.visible = i < lives && !demo; });
      light = damp(light, clear > 0 ? 1 : 0, 3, real); print.color.setScalar(0.88 + light * 0.12); (veil.material as THREE.MeshBasicMaterial).opacity = 1 - light; const sway = stage.still ? 0 : X(px) * 0.09; camera.position.set(sway, -2.1 + light * 2.5, far * (1 - light * 0.08)); camera.lookAt(sway * 0.4, -0.04 + light * 0.4, 0);
    });
    const aim = (event: PointerEvent) => { const box = host.getBoundingClientRect(), a = new THREE.Vector3((event.clientX - box.left) / box.width * 2 - 1, -0.8, 0.5).unproject(camera).sub(camera.position), k = -camera.position.z / a.z; target = (camera.position.x + a.x * k) * 100 + W / 2; };
    const down = (event: PointerEvent) => { if (calls.current.over) return; if (event.pointerType === 'mouse' || !balls.some(ball => ball.stuck)) aim(event); launch(); };
    const press = (event: KeyboardEvent) => { const on = event.type === 'keydown'; if (calls.current.over) return; if (['ArrowLeft', 'KeyA'].includes(event.code)) left = on; else if (['ArrowRight', 'KeyD'].includes(event.code)) right = on; else if (event.code === 'Space') { if (on) launch(); } else return; event.preventDefault(); };
    if (!demo) { addEventListener('pointermove', aim); host.addEventListener('pointerdown', down); addEventListener('keydown', press); addEventListener('keyup', press); }
    return () => { gone = true; removeEventListener('pointermove', aim); host.removeEventListener('pointerdown', down); removeEventListener('keydown', press); removeEventListener('keyup', press); cheer.dispose(); stage.dispose(); };
  }), [demo]);
  return <div ref={field} className="field field-breaker" />;
}
