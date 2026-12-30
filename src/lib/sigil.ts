/* The red tattoo on the contact card. It is one flow of ink, not a set of pieces: ribbons pour in from the top right corner, swell, split round drop-shaped gaps, meet again, and thin out together into a single long line. Fine threads peel off the ribbons and rejoin them. Everything comes from the short shader below. */
const corner = '#version 300 es\nin vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }';
const ink = `#version 300 es
precision highp float; out vec4 color; uniform vec2 size, mouse; uniform float t, twist, grown;
float join(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
void main() {
  // One unit is a fifth of the card's width, measured from its top left corner.
  float k = 5. / size.x; vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) * k, r = p - mouse;
  float a = twist * exp(-dot(r, r) * 1.5); p = mouse + mat2(cos(a), sin(a), -sin(a), cos(a)) * r;
  // The flow curls hard near the corner and calms down toward its tail.
  float calm = smoothstep(2.2, 4.6, p.x); vec2 q = p;
  q += calm * .44 * sin(q.yx * vec2(2.3, 1.75) + vec2(t * .21 + .6, 1.9 - t * .17)); q += calm * .2 * sin(q.yx * vec2(4.1, 3.6) + vec2(2.4 - t * .26, t * .23));
  // Along the flow, and across it from its middle line.
  float s = 5.4 - q.x, mid = .52 + .16 * sin(q.x * 1.9 - .5 + t * .16) - .08 * s, n = q.y - mid, fan = .31 * pow(smoothstep(3.7, -.3, s), 1.25), flow = 1e3;
  for (float i = -4.; i < 5.; i++) {
    // Neighbours lean toward each other in turn, so they touch, part and touch again. Every other one is only a thread.
    float lean = sin(s * 2.7 + i * 2.55 + t * .13) * .5 + sin(s * 1.3 - i * 1.3 - t * .1) * .34, swell = .5 + .5 * sin(s * 2.1 + i * 1.9 - t * .24), full = mod(i + 4., 2.) < .5 ? .034 : .1;
    float wide = .006 + full * swell * swell * swell * smoothstep(3.5, .9, s) + .012 * smoothstep(2.2, 3., s) * smoothstep(4., 3., s);
    flow = join(flow, abs(n - (i + lean) * fan) - wide, .045 * smoothstep(3.4, 1.2, s) + .004);
  }
  vec2 g = vec2(dFdx(flow), dFdy(flow)); float ribbon = clamp(.5 - flow / max(length(g), 1e-5), 0., 1.);
  float alpha = ribbon * smoothstep(3.95, 3.5, s) * smoothstep(0., .3, grown * 4.6 - s) * mix(.92, .66, smoothstep(1.8, 3.6, s));
  color = vec4(vec3(.87, .16, .19) * alpha, alpha);
}`;
export const FIELD_W = 500, FIELD_H = 240;

export class Tattoo {
  /** False where there is no WebGL. The card is then simply plain. */
  readonly ok: boolean = false; private gl: WebGL2RenderingContext | null; private at: Record<string, WebGLUniformLocation | null> = {};
  constructor(readonly canvas: HTMLCanvasElement, keep = false) {
    const gl = this.gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power', preserveDrawingBuffer: keep }); if (!gl) return;
    const program = gl.createProgram(); for (const [kind, text] of [[gl.VERTEX_SHADER, corner], [gl.FRAGMENT_SHADER, ink]] as const) { const shader = gl.createShader(kind)!; gl.shaderSource(shader, text); gl.compileShader(shader); gl.attachShader(program, shader); }
    gl.bindAttribLocation(program, 0, 'p'); gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return; gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const name of ['size', 'mouse', 't', 'twist', 'grown']) this.at[name] = gl.getUniformLocation(program, name); this.ok = true;
  }
  size(width: number) { this.canvas.width = Math.max(2, Math.round(width)); this.canvas.height = Math.round(this.canvas.width * FIELD_H / FIELD_W); }
  /** `t` is how far the liquid has flowed, `twist` how hard it is turned around `x`, `y` (in fifths of the width), `grown` 0 to 1 as it first runs in. */
  draw(t: number, x = 3.6, y = 0.6, twist = 0, grown = 1) {
    const { gl, at, canvas } = this; if (!gl || !this.ok) return; gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(at.size, canvas.width, canvas.height); gl.uniform2f(at.mouse, x, y); gl.uniform1f(at.t, t); gl.uniform1f(at.twist, twist); gl.uniform1f(at.grown, grown); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  dispose() { this.gl?.getExtension('WEBGL_lose_context')?.loseContext(); }
}

/** One still of the tattoo, for the picture of the card. */
export function stampTattoo(g: CanvasRenderingContext2D, width: number, t: number) {
  const tattoo = new Tattoo(document.createElement('canvas'), true); tattoo.size(width); tattoo.draw(t); if (tattoo.ok) g.drawImage(tattoo.canvas, 0, 0); tattoo.dispose();
}
