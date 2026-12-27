/**
 * Slats of light behind the closing card, turning slowly, brighter near the pointer.
 * Adapted from "Gradient Blinds CTA Banner" by @dev.brijosh on 21st.dev, cut down to
 * the settings used here.
 */
const SLAT_WIDTH = 64;
const MAX_SLATS = 18;
const MAX_WAVES = 4;
const INTRO_SECONDS = 1.8;
const RIPPLE_SECONDS = 1.6;

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;

uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uTime;
uniform float uSlats;
uniform float uHover;
uniform float uIntro;
uniform vec4 uWaves[${MAX_WAVES}];

out vec4 outColor;

const float ANGLE = 0.35;
const float RADIUS = 0.55;
/* The dark of the card, and --primary with a little less and a little more light. */
const vec3 DARK = vec3(0.043, 0.051, 0.086);
const vec3 INDIGO = vec3(0.330, 0.372, 0.740);
const vec3 PALE = vec3(0.560, 0.600, 0.880);

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

vec2 slatSpace(vec2 uv) {
  float aspect = uResolution.x / uResolution.y;
  vec2 p = uv * 2.0 - 1.0;
  p.x *= aspect;
  float c = cos(ANGLE);
  float s = sin(ANGLE);
  p = mat2(c, -s, s, c) * p;
  p.x /= aspect;
  return p * 0.5 + 0.5;
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / uResolution;
  vec2 p = slatSpace(uv);
  /* Dimmer on the left, under the words. */
  float base = mix(0.34, 0.86, smoothstep(0.1, 0.9, p.x));

  float phase = p.x * uSlats;
  float slat = floor(phase);
  float s = phase - slat;
  float soft = clamp(uSlats * 1.25 / min(uResolution.x, uResolution.y), 0.001, 0.12);
  float seam = 1.0 - smoothstep(0.0, soft, min(s, 1.0 - s));
  float across = mix(s, 0.5, seam);

  float spot = (1.0 - 2.0 * length(uv - uMouse / uResolution) / RADIUS) * 0.75;
  float reach = RADIUS * min(uResolution.x, uResolution.y);
  vec2 toLight = uMouse - frag;
  float near = exp(-dot(toLight, toLight) / (reach * reach));

  float tilt = 0.175 * sin(uTime * 0.9 + slat * 0.55) * (0.6 + 0.4 * sin(uTime * 0.37 + slat * 0.21));
  tilt += uHover * near * 0.42;
  float pulse = 0.0;
  for (int i = 0; i < ${MAX_WAVES}; i++) {
    vec4 wave = uWaves[i];
    float age = uTime - wave.z;
    if (wave.w <= 0.0 || age < 0.0 || age > ${RIPPLE_SECONDS.toFixed(2)}) continue;
    float life = age / ${RIPPLE_SECONDS.toFixed(2)};
    vec2 origin = slatSpace(wave.xy / uResolution);
    float front = age * max(uSlats, 4.0) * 0.95;
    float k = (abs(slat + 0.5 - origin.x * uSlats) - front) / (0.8 + life * 1.2);
    float along = (p.y - origin.y) / (0.42 + life * 0.5);
    float ring = exp(-k * k - along * along) * (1.0 - life) * (1.0 - life) * smoothstep(0.0, 0.2, age);
    tilt += ring * 0.9;
    pulse += ring;
  }
  pulse = min(pulse, 1.0);
  tilt -= (1.0 - smoothstep(0.0, 1.0, clamp(uIntro * 1.5 - uv.x * 0.5, 0.0, 1.0))) * 1.2;

  float calm = 1.0 - 0.6 * clamp(spot, 0.0, 1.0);
  float ramp = pow(clamp(across, 0.0, 1.0), exp(tilt * 0.9)) * (1.0 - 0.3 * pulse * calm);
  float crease = 0.19 * smoothstep(0.62, 1.0, ramp);
  float edge = (across - 0.035) / 0.07;
  float sheen = 0.4 * exp(-edge * edge) * (0.3 + 0.7 * near) * (1.0 - seam);

  /* Worked out as one amount of light and coloured last, so the hue never drifts to neon. */
  float light = base - ramp - crease + (spot > 0.0 ? spot * 0.75 : spot) + pulse * 0.28 * calm;
  light = clamp(light + sheen * 0.45, 0.0, 1.2) * smoothstep(0.0, 0.65, uIntro);
  vec3 col = mix(DARK, INDIGO, smoothstep(0.0, 0.85, light));
  col = mix(col, PALE, 0.55 * smoothstep(0.7, 1.2, light));
  col += (hash(frag) - 0.5) * 0.02;
  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

function link(gl: WebGL2RenderingContext) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('No shader');
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? 'Shader did not link');
  }
  return program;
}

/**
 * Fills `canvas`, which covers `card`, and listens to the pointer over the card. Draws
 * only while on screen; with `still`, one picture and no movement. Returns the clean-up.
 * Throws where WebGL 2 is not available.
 */
export function createBlinds(canvas: HTMLCanvasElement, card: HTMLElement, still: boolean) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false });
  if (!gl) throw new Error('No WebGL 2');
  const program = link(gl);
  const vao = gl.createVertexArray();
  const at = (name: string) => gl.getUniformLocation(program, name);
  const uniforms = {
    resolution: at('uResolution'),
    mouse: at('uMouse'),
    time: at('uTime'),
    slats: at('uSlats'),
    hover: at('uHover'),
    intro: at('uIntro'),
    waves: at('uWaves'),
  };

  let width = 1;
  let height = 1;
  let ratio = 1;
  let time = 0;
  let intro = still ? 1 : 0;
  let hover = 0;
  let frame = 0;
  let last = 0;
  let visible = false;
  let nextWave = 0;
  let pointer: { x: number; y: number } | null = null;
  const waves = new Float32Array(MAX_WAVES * 4);
  // As fractions of the card. It rests clear of the words: to their right, or above on phones.
  const rest = () => ({ x: 0.74, y: width < 640 ? 0.16 : 0.45 });
  const light = { x: 0.74, y: 0.45 };

  const draw = () => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program);
    gl.bindVertexArray(vao);
    gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
    gl.uniform2f(uniforms.mouse, light.x * canvas.width, (1 - light.y) * canvas.height);
    gl.uniform1f(uniforms.time, time);
    gl.uniform1f(uniforms.slats, Math.max(4, Math.min(MAX_SLATS, Math.floor(width / SLAT_WIDTH))));
    gl.uniform1f(uniforms.hover, hover);
    gl.uniform1f(uniforms.intro, intro);
    gl.uniform4fv(uniforms.waves, waves);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const tick = (now: number) => {
    const step = Math.min((now - last) / 1000, 0.05);
    last = now;
    time += step;
    intro = Math.min(1, intro + step / INTRO_SECONDS);
    const home = rest();
    const target = pointer
      ? // Stops short of the words, or the picture beside them would go dark.
        { x: Math.max(0.45, pointer.x / width), y: pointer.y / height }
      : {
          x: home.x + 0.1 * Math.sin(time * 0.23),
          y: home.y + 0.1 * Math.sin(time * 0.31 + 0.7),
        };
    // Quick under the pointer, slow on the way back to rest.
    const ease = 1 - Math.exp(-step / (pointer ? 0.14 : 0.7));
    light.x += (target.x - light.x) * ease;
    light.y += (target.y - light.y) * ease;
    hover += ((pointer ? 1 : 0) - hover) * (1 - Math.exp(-step / 0.35));
    draw();
    frame = requestAnimationFrame(tick);
  };

  const place = (event: PointerEvent) => {
    const box = card.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') pointer = place(event);
  };
  const leave = () => {
    pointer = null;
  };
  const press = (event: PointerEvent) => {
    const { x, y } = place(event);
    waves.set([x * ratio, (height - y) * ratio, time, 1], nextWave * 4);
    nextWave = (nextWave + 1) % MAX_WAVES;
  };

  const resize = new ResizeObserver(() => {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    // Soft shapes, so more pixels than this would only cost battery.
    ratio = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    if (time === 0) Object.assign(light, rest());
    draw();
  });
  resize.observe(canvas);

  const view = new IntersectionObserver(([entry]) => {
    const next = Boolean(entry?.isIntersecting);
    if (next === visible) return;
    visible = next;
    cancelAnimationFrame(frame);
    if (!visible) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  });
  if (!still) {
    view.observe(card);
    card.addEventListener('pointermove', move);
    card.addEventListener('pointerleave', leave);
    card.addEventListener('pointerdown', press);
  }

  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    view.disconnect();
    card.removeEventListener('pointermove', move);
    card.removeEventListener('pointerleave', leave);
    card.removeEventListener('pointerdown', press);
    // The context itself stays: React may mount again on the same canvas.
    gl.deleteVertexArray(vao);
    gl.deleteProgram(program);
  };
}
