/**
 * Fondo fluido: dos pasadas de WebGL2. La primera calcula la forma a baja
 * resolución; la segunda le da color, entre los dos tonos del tema, con un grano fino.
 */

export type FluidScheme = 'light' | 'dark'

/** Lo que cambia entre temas. Colores en OKLab. */
const SCHEMES = {
  dark: {
    base: [0.200258445, -0.0442080004, 0.0354258273],
    secondary: [0.100258445, -0.0442080004, 0.0354258273],
    seed: [79.3138796, 68.2873859],
    scale: 0.3,
    stretch: -0.5,
    balance: 0.25,
    grain: 0.03,
    time: 923.173,
    drift: { start: 51.5958, speed: 0.15 },
  },
  light: {
    base: [0.837657575, -0.0655323803, 0.0563039852],
    secondary: [1, 0, 0],
    seed: [181.713856, 197.011577],
    scale: 1,
    stretch: 0,
    balance: 0.5,
    grain: 0.05,
    time: 292.158,
    drift: { start: 13.0353, speed: 0.1 },
  },
} as const

const VERTEX_SHADER = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

const FIELD_SHADER = `#version 300 es
precision highp float;
precision highp int;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uSeed;
uniform float uScale;
const float WARP = 1.0;
uniform float uStretch;
uniform vec2 uDrift;

out float outValue;

vec2 hash(ivec2 cell) {
  uvec2 v = uvec2(cell) * 1664525u + 1013904223u;
  v.x += v.y * 1664525u;
  v.y += v.x * 1664525u;
  v ^= v >> 16u;
  v.x += v.y * 1664525u;
  v.y += v.x * 1664525u;
  v ^= v >> 16u;
  return vec2(v) / 4294967295.0;
}

float corner(ivec2 cell, vec2 offset) {
  vec2 h = hash(cell);
  float angle = 6.2831853 * h.x + uTime * (h.y * 2.0 - 1.0);
  return dot(vec2(cos(angle), sin(angle)), offset);
}

float noise(vec2 p) {
  ivec2 i = ivec2(floor(p));
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(corner(i, f), corner(i + ivec2(1, 0), f - vec2(1, 0)), u.x),
    mix(corner(i + ivec2(0, 1), f - vec2(0, 1)), corner(i + ivec2(1), f - vec2(1)), u.x),
    u.y
  );
}

// Una sola octava: el fondo no lleva detalle fino.
float wave(vec2 p) {
  return 0.6 * noise(p);
}

float fluid(vec2 p) {
  vec2 q = vec2(wave(p), wave(p + vec2(5.2, 1.3)));
  vec2 r = vec2(
    wave(p + WARP * q + vec2(1.7, 9.2)),
    wave(p + WARP * q + vec2(8.3, 2.8))
  );
  return wave(p + WARP * r);
}

void main() {
  float unit = min(uResolution.x, uResolution.y);
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / unit;

  p -= uDrift;
  p *= vec2(exp2(-1.2 * uStretch), exp2(1.2 * uStretch));

  outValue = fluid(p * uScale * 2.0 + uSeed);
}`

const COLOR_SHADER = `#version 300 es
precision highp float;
precision highp int;

uniform highp sampler2D uField;
uniform vec2 uResolution;
uniform vec3 uBase;
uniform vec3 uSecondary;
const float SOFTNESS = 1.0;
uniform float uBalance;
uniform float uGrain;
uniform float uGrainSize;
uniform int uGrainFrame;

out vec4 outColor;

float field(vec2 uv) {
  vec2 size = vec2(textureSize(uField, 0));
  vec2 p = uv * size - 0.5;
  vec2 f = fract(p);
  p -= f;
  vec2 f2 = f * f;
  vec2 f3 = f2 * f;
  vec2 w0 = (1.0 - f) * (1.0 - f) * (1.0 - f) / 6.0;
  vec2 w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0;
  vec2 w3 = f3 / 6.0;
  vec2 low = w0 + w1;
  vec2 high = 1.0 - low;
  vec2 a = (p - 0.5 + w1 / low) / size;
  vec2 b = (p + 1.5 + w3 / high) / size;
  return mix(
    mix(texture(uField, b).r, texture(uField, vec2(a.x, b.y)).r, low.x),
    mix(texture(uField, vec2(b.x, a.y)).r, texture(uField, a).r, low.x),
    low.y
  );
}

float random(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}

float grain(ivec2 cell) {
  uvec3 v = uvec3(cell, uGrainFrame) * 1664525u + 1013904223u;
  v.x += v.y * v.z;
  v.y += v.z * v.x;
  v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z;
  v.y += v.z * v.x;
  return (float(v.x >> 8u) + float(v.y >> 8u)) / 16777215.0 - 1.0;
}

vec3 oklabToSrgb(vec3 c) {
  float l = c.x + 0.3963377774 * c.y + 0.2158037573 * c.z;
  float m = c.x - 0.1055613458 * c.y - 0.0638541728 * c.z;
  float s = c.x - 0.0894841775 * c.y - 1.2914855480 * c.z;
  vec3 lms = vec3(l * l * l, m * m * m, s * s * s);
  vec3 rgb = clamp(vec3(
    dot(lms, vec3(4.0767416621, -3.3077115913, 0.2309699292)),
    dot(lms, vec3(-1.2684380046, 2.6097574011, -0.3413193965)),
    dot(lms, vec3(-0.0041960863, -0.7034186147, 1.7076147010))
  ), 0.0, 1.0);
  return mix(12.92 * rgb, 1.055 * pow(rgb, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, rgb));
}

void main() {
  float value = field(gl_FragCoord.xy / uResolution) + uBalance * 0.3;

  float slope = length(vec2(dFdx(value), dFdy(value)));
  float edge = max(SOFTNESS * 0.5, max(slope, 1e-5));
  float amount = smoothstep(-edge, edge, value);

  vec3 lab = mix(uBase, uSecondary, amount);
  lab.x += uGrain * 0.15 * grain(ivec2(gl_FragCoord.xy / uGrainSize));

  vec3 color = oklabToSrgb(vec3(clamp(lab.x, 0.0, 1.0), lab.yz));
  color += (random(gl_FragCoord.xy) - 0.5) / 255.0;
  outColor = vec4(color, 1.0);
}`

/** Píxeles de la forma: es tan difusa que con pocos se ve igual al ampliarla. */
const FIELD_PIXELS = 40000
/** El movimiento es lento: 30 imágenes por segundo bastan y dejan libre la GPU. */
const FRAME_MS = 1000 / 30

type Uniforms = Record<string, WebGLUniformLocation | null>

/**
 * Dibuja el fondo en el canvas y devuelve la función que lo detiene y libera la
 * GPU. Sin WebGL2 no dibuja nada y queda a la vista el fondo liso de la página.
 */
export function startFluidBackground(
  canvas: HTMLCanvasElement,
  scheme: FluidScheme,
): () => void {
  const theme = SCHEMES[scheme]
  const context = canvas.getContext('webgl2', { antialias: false })
  if (
    !context?.getExtension('EXT_color_buffer_float') &&
    !context?.getExtension('EXT_color_buffer_half_float')
  ) {
    return () => {}
  }
  const gl: WebGL2RenderingContext = context

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)')
  const listeners = new AbortController()
  let fieldWidth = 1
  let fieldHeight = 1
  let field: { program: WebGLProgram; uniforms: Uniforms; buffer: WebGLFramebuffer }
  let color: { program: WebGLProgram; uniforms: Uniforms }
  let lastFrame = 0
  let frameId = 0
  let time: number = theme.time
  let seconds = 0
  let grainSize = 1
  const rhythm = { from: 0.5, to: 0.5, elapsed: 0, change: 0, hold: 0 }

  function createProgram(source: string) {
    const program = gl.createProgram()
    for (const [type, code] of [
      [gl.VERTEX_SHADER, VERTEX_SHADER],
      [gl.FRAGMENT_SHADER, source],
    ] as const) {
      const shader = gl.createShader(type)
      if (!shader) continue
      gl.shaderSource(shader, code)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    const uniforms: Uniforms = {}
    const count: number = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) ?? 0
    for (let i = 0; i < count; i += 1) {
      const info = gl.getActiveUniform(program, i)
      if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name)
    }
    return { program, uniforms }
  }

  function setup() {
    field = { ...createProgram(FIELD_SHADER), buffer: gl.createFramebuffer() }
    color = createProgram(COLOR_SHADER)
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    resize()
    gl.bindFramebuffer(gl.FRAMEBUFFER, field.buffer)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0)
    play()
  }

  // La forma, lo más costoso, se calcula a menor resolución.
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas
    const ratio = Math.min(devicePixelRatio, 2)
    const fieldRatio = Math.min(ratio, Math.sqrt(FIELD_PIXELS / Math.max(1, width * height)))
    const scaled = (side: number, by: number) => Math.max(1, Math.round(side * by))
    canvas.width = scaled(width, ratio)
    canvas.height = scaled(height, ratio)
    fieldWidth = scaled(width, fieldRatio)
    fieldHeight = scaled(height, fieldRatio)
    grainSize = Math.max(1, Math.round(ratio))
    gl.texImage2D(
      gl.TEXTURE_2D, 0, gl.R16F, fieldWidth, fieldHeight, 0, gl.RED, gl.HALF_FLOAT, null,
    )
  }

  function draw() {
    gl.bindFramebuffer(gl.FRAMEBUFFER, field.buffer)
    gl.viewport(0, 0, fieldWidth, fieldHeight)
    gl.useProgram(field.program)
    gl.uniform2f(field.uniforms.uResolution!, fieldWidth, fieldHeight)
    gl.uniform1f(field.uniforms.uTime!, time)
    gl.uniform2f(field.uniforms.uDrift!, 0, theme.drift.start + seconds * theme.drift.speed)
    gl.uniform2fv(field.uniforms.uSeed!, theme.seed)
    gl.uniform1f(field.uniforms.uScale!, theme.scale)
    gl.uniform1f(field.uniforms.uStretch!, theme.stretch)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.useProgram(color.program)
    gl.uniform2f(color.uniforms.uResolution!, canvas.width, canvas.height)
    gl.uniform3fv(color.uniforms.uBase!, theme.base)
    gl.uniform3fv(color.uniforms.uSecondary!, theme.secondary)
    gl.uniform1f(color.uniforms.uBalance!, theme.balance)
    gl.uniform1f(color.uniforms.uGrain!, theme.grain)
    gl.uniform1f(color.uniforms.uGrainSize!, grainSize)
    gl.uniform1i(color.uniforms.uGrainFrame!, Math.floor(seconds * 12))
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  // Velocidad irregular: alterna entre ritmos al azar con transiciones suaves.
  function nextRhythm(delta: number) {
    rhythm.elapsed += delta
    if (rhythm.elapsed >= rhythm.change + rhythm.hold) {
      rhythm.from = rhythm.to
      do rhythm.to = Math.random()
      while (Math.abs(rhythm.to - rhythm.from) < 0.35)
      rhythm.elapsed = 0
      rhythm.change = 1 + Math.random() * 2
      rhythm.hold = 1 + Math.random() * 3
    }
    const t = Math.min(rhythm.elapsed / rhythm.change, 1)
    return rhythm.from + (rhythm.to - rhythm.from) * t * t * (3 - 2 * t)
  }

  // Con la pestaña oculta el navegador detiene requestAnimationFrame.
  function frame(now: number) {
    frameId = requestAnimationFrame(frame)
    // Margen de 2 ms: sin él, a 60 Hz se saltaría una imagen de más
    if (now - lastFrame < FRAME_MS - 2) return
    const delta = Math.min(Math.max(now - lastFrame, 0) / 1000, 0.1)
    lastFrame = now
    time += delta * (1.5 + 1.5 * nextRhythm(delta))
    seconds += delta
    draw()
  }

  // Con prefers-reduced-motion, una imagen fija.
  function play() {
    cancelAnimationFrame(frameId)
    lastFrame = performance.now()
    frameId = requestAnimationFrame(reducedMotion.matches ? draw : frame)
  }

  const { signal } = listeners
  reducedMotion.addEventListener('change', play, { signal })
  canvas.addEventListener(
    'webglcontextlost',
    (event) => {
      event.preventDefault()
      cancelAnimationFrame(frameId)
    },
    { signal },
  )
  canvas.addEventListener('webglcontextrestored', setup, { signal })
  setup()
  const observer = new ResizeObserver(() => {
    resize()
    draw()
  })
  observer.observe(canvas)

  return () => {
    cancelAnimationFrame(frameId)
    observer.disconnect()
    listeners.abort()
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
}
