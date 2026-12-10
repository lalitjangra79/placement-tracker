export const vertex = /* glsl */ `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

export const fragment = /* glsl */ `
precision highp float;

varying vec2 vUv;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uScroll;
uniform float uReveal;
uniform vec3 uPalette[3];
uniform sampler2D uTrace;

// Stable cell hash and smoothed value noise. Three octaves keep the field
// detailed without paying for high-frequency octaves on the GPU.
float hash(vec2 cell) {
  vec3 p = fract(vec3(cell.xyx) * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float noise(vec2 p) {
  vec2 cell = floor(p);
  vec2 local = fract(p);
  vec2 blend = local * local * (3.0 - 2.0 * local);
  return mix(
    mix(hash(cell), hash(cell + vec2(1.0, 0.0)), blend.x),
    mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0)), blend.x),
    blend.y
  );
}

float fbm(vec2 p) {
  return 0.58 * noise(p) + 0.26 * noise(p * 2.03 + 7.1) + 0.16 * noise(p * 4.07 - 3.8);
}

void main() {
  float aspect = uResolution.x / max(1.0, uResolution.y);
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
  float time = uTime * 0.21;
  vec2 warp = vec2(noise(p * 3.2 + time), noise(p * 3.2 + vec2(4.6, -time))) - 0.5;
  float field = fbm(p * 5.4 + warp * 2.1 + vec2(time, uScroll * 1.7));

  // Crop the photographic trace texture to the same cover fit as the fallback.
  const float traceAspect = 1600.0 / 960.0;
  vec2 fit = vec2(min(1.0, aspect / traceAspect), min(1.0, traceAspect / aspect));
  float trace = texture2D(uTrace, (vUv - 0.5) * fit + 0.5).r;

  // Orthogonal strokes are cell-aligned, with a noise field gating local
  // segments. The grid remains sharp while the material behind it drifts.
  vec2 grid = p * 22.0 + vec2(0.0, uScroll * 1.4);
  vec2 gap = abs(fract(grid) - 0.5);
  vec2 stripes = 1.0 - smoothstep(vec2(0.014), vec2(0.047), gap);
  vec2 cell = floor(grid);
  float gate = smoothstep(0.35, 0.65, field + hash(cell) * 0.17);
  float lines = max(stripes.x, stripes.y * 0.8) * gate;
  float node = (1.0 - smoothstep(0.048, 0.14, length(gap))) * step(0.77, hash(cell + 8.0));

  vec2 pointer = (uPointer - 0.5) * vec2(aspect, 1.0);
  float reveal = (1.0 - smoothstep(0.10, 0.61, distance(p, pointer))) * uReveal;
  vec3 pale = mix(uPalette[1], uPalette[0], clamp(0.54 + trace * 0.39 + (field - 0.5) * 0.21, 0.0, 1.0));
  vec3 surface = mix(pale, uPalette[1], reveal * 0.12 + lines * mix(0.16, 0.82, reveal));
  surface = mix(surface, uPalette[2], node * reveal * (0.76 + 0.20 * sin(time * 5.0 + hash(cell) * 6.28)));
  gl_FragColor = vec4(surface, 1.0);
}
`;
