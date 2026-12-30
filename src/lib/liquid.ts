/** A picture or gradient that moves like liquid under the cursor. A small hidden map remembers where the cursor pushed and lets it drift and fade; the visible shader reads that map as `push(uv)`. */
const corner = '#version 300 es\nin vec2 p; out vec2 uv; void main() { uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }';
const head = '#version 300 es\nprecision highp float; in vec2 uv; out vec4 color; uniform sampler2D map; uniform vec2 size; uniform float t; vec2 push(vec2 at) { return texture(map, at).xy; }\n';
const brush = '#version 300 es\nprecision highp float; in vec2 uv; out vec4 color; uniform sampler2D map; uniform vec2 mouse, speed; uniform float aspect, fade; void main() { vec2 was = texture(map, uv).xy; vec2 v = texture(map, uv - was * .022).xy * fade; vec2 d = uv - mouse; d.x *= aspect; v = mix(v, speed, smoothstep(.26, .0, length(d)) * min(1., length(speed) * 6.) * .5); color = vec4(v, 0., 1.); }';
const MAP = 128;

export class Liquid {
  readonly ok: boolean;
  /** How much is still moving, 0 when the surface is at rest. */
  energy = 0;
  private gl: WebGL2RenderingContext | null; private view?: WebGLProgram; private flow?: WebGLProgram; private maps: { tex: WebGLTexture; box: WebGLFramebuffer }[] = []; private picture?: WebGLTexture;
  private mouse = { x: 0.5, y: 0.5, vx: 0, vy: 0, at: 0 }; private spots = new Map<string, WebGLUniformLocation | null>();

  constructor(private canvas: HTMLCanvasElement, fragment: string) {
    const gl = this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' }); this.ok = false; if (!gl) return;
    const make = (code: string) => { const program = gl.createProgram(); for (const [kind, text] of [[gl.VERTEX_SHADER, corner], [gl.FRAGMENT_SHADER, code]] as const) { const shader = gl.createShader(kind)!; gl.shaderSource(shader, text); gl.compileShader(shader); gl.attachShader(program, shader); } gl.bindAttribLocation(program, 0, 'p'); gl.linkProgram(program); return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : undefined; };
    this.view = make(head + fragment); this.flow = make(brush); if (!this.view || !this.flow) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const half = gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float');
    for (let i = 0; i < 2; i++) { const tex = this.texture(), box = gl.createFramebuffer(); gl.texImage2D(gl.TEXTURE_2D, 0, half ? gl.RGBA16F : gl.RGBA, MAP, MAP, 0, gl.RGBA, half ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, box); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); this.maps.push({ tex, box }); }
    // Without half-float maps the surface still draws, it just does not follow the cursor.
    if (!half) this.flow = undefined; this.ok = true;
  }
  private texture() { const gl = this.gl!, tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE); for (const at of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, at, gl.LINEAR); return tex; }
  private spot(program: WebGLProgram, name: string) { const key = `${program === this.view}${name}`; if (!this.spots.has(key)) this.spots.set(key, this.gl!.getUniformLocation(program, name)); return this.spots.get(key)!; }
  /** The cursor, in page pixels. */
  move(x: number, y: number) { const box = this.canvas.getBoundingClientRect(), nx = (x - box.left) / box.width, ny = 1 - (y - box.top) / box.height, now = performance.now(), gap = Math.max(8, now - this.mouse.at); const limit = (n: number) => Math.max(-1, Math.min(1, n)); if (gap < 120) { this.mouse.vx = limit((nx - this.mouse.x) / gap * 160); this.mouse.vy = limit((ny - this.mouse.y) / gap * 160); this.energy = 1; } this.mouse.x = nx; this.mouse.y = ny; this.mouse.at = now; }
  show(source: TexImageSource) { const gl = this.gl!; gl.activeTexture(gl.TEXTURE1); if (this.picture) gl.bindTexture(gl.TEXTURE_2D, this.picture); else this.picture = this.texture(); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source); }
  size(width: number, height: number) { this.canvas.width = Math.max(2, Math.round(width)); this.canvas.height = Math.max(2, Math.round(height)); }
  draw(dt: number, time: number, colours: Record<string, number[]> = {}) {
    const gl = this.gl!, { mouse } = this; if (!this.ok || !this.view) return;
    if (this.flow && this.energy > 0.004) {
      const [from, to] = this.maps, fade = Math.exp(-dt * 1.9); gl.useProgram(this.flow); gl.bindFramebuffer(gl.FRAMEBUFFER, to.box); gl.viewport(0, 0, MAP, MAP); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, from.tex);
      gl.uniform2f(this.spot(this.flow, 'mouse'), mouse.x, mouse.y); gl.uniform2f(this.spot(this.flow, 'speed'), mouse.vx, mouse.vy); gl.uniform1f(this.spot(this.flow, 'aspect'), this.canvas.width / this.canvas.height); gl.uniform1f(this.spot(this.flow, 'fade'), fade); gl.drawArrays(gl.TRIANGLES, 0, 3); this.maps.reverse();
      const calm = Math.exp(-dt * 9); mouse.vx *= calm; mouse.vy *= calm; this.energy *= fade;
    }
    gl.useProgram(this.view); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.maps[0].tex);
    gl.uniform1i(this.spot(this.view, 'map'), 0); gl.uniform1i(this.spot(this.view, 'picture'), 1); gl.uniform2f(this.spot(this.view, 'size'), this.canvas.width, this.canvas.height); gl.uniform1f(this.spot(this.view, 't'), time); for (const name in colours) gl.uniform3fv(this.spot(this.view, name), colours[name]); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  dispose() { this.gl?.getExtension('WEBGL_lose_context')?.loseContext(); }
}
