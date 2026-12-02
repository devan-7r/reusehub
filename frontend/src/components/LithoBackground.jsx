import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

const OBJECT_URLS = {
  pavilion:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_083329_68b0ca3f-6258-4754-9fba-bd40cf713b1a.png&w=1200&q=90',
  dome:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_083327_11ed27de-4ed3-4b0e-84f7-b730a41b8777.png&w=1200&q=90',
  column:
    'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261127_083329_f17edee0-14be-4e87-9f31-f75cf8a6157b.png&w=1200&q=90',
};

const PALETTE = ['#d9b892', '#c47a52', '#e8cfae', '#a86848', '#f4ece2', '#c99a6e'];

const VERTEX_SHADER = /* glsl */ `
  attribute vec3 position2;
  attribute vec3 position3;
  attribute float opacity;
  attribute vec3 color;
  attribute float scale;

  uniform float uProgress;
  uniform float uIntro;
  uniform float uTime;
  uniform vec2 uCursor;

  varying float vOpacity;
  varying float vScale;
  varying vec3 vPos;
  varying vec3 vColor;
  varying float vVawe;

  void main() {
    float progress = uProgress * 1.999;
    float f = fract(progress);

    vec3 posA = mix(position, position2, step(1.0, progress));
    vec3 posB = mix(position2, position3, step(1.0, progress));
    vec3 mixed = mix(posA, posB, smoothstep(0.01, 0.99, f));

    float vawe = sin(smoothstep(0.1, 0.95, f) * 3.14159265);
    vawe = vawe * vawe * vawe;

    vec3 pos = mixed * (1.0 + vawe * 5.0);
    vec4 world = modelMatrix * vec4(pos, 1.0);
    world.xyz += normalize(normal) * vawe * 6.0 * scale;

    float sf = scale * 2.0 - 1.0;
    float off = scale * 10.0;
    float intensity = (0.05 + vawe * 0.2) * sf;
    world.x += sin(uTime * scale + off) * intensity;
    world.y += cos(uTime * scale + off) * intensity;

    vec2 diff = world.xy - uCursor;
    float near = 1.0 - smoothstep(0.0, 4.0, length(diff));
    world.xyz += normalize(vec3(diff, 1.0)) * near * (0.5 + vawe);

    float size = clamp(6.0 * scale, 2.0, 6.0);
    gl_PointSize = 1.45 * (size + (sin(uTime * 5.0 + off) * 0.5 + 0.5) * 1.9 * sf - 1.5 * vawe * sf) + near * 12.0;

    vOpacity = opacity;
    vScale = scale;
    vPos = world.xyz;
    vColor = color;
    vVawe = vawe;

    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uIntro;
  uniform float uTime;
  uniform float uOpacity;
  uniform vec3 uColorA;
  uniform vec3 uColorD;

  varying float vOpacity;
  varying float vScale;
  varying vec3 vPos;
  varying vec3 vColor;
  varying float vVawe;

  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 perm(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }

  float noise3D(vec3 p) {
    vec3 a = floor(p);
    vec3 d = p - a;
    d = d * d * (3.0 - 2.0 * d);

    vec4 b = a.xxyy + vec4(0.0, 1.0, 0.0, 1.0);
    vec4 k1 = perm(b.xyxy);
    vec4 k2 = perm(k1.xyxy + b.zzww);

    vec4 c = k2 + a.zzzz;
    vec4 k3 = perm(c);
    vec4 k4 = perm(c + 1.0);

    vec4 o1 = fract(k3 * (1.0 / 41.0));
    vec4 o2 = fract(k4 * (1.0 / 41.0));

    vec4 o3 = o2 * d.z + o1 * (1.0 - d.z);
    vec2 o4 = o3.yw * d.x + o3.xz * (1.0 - d.x);

    return o4.y * d.y + o4.x * (1.0 - d.y);
  }

  void main() {
    float strength = smoothstep(0.7, 0.8, 1.0 - 2.0 * distance(gl_PointCoord, vec2(0.5)));
    if (strength <= 0.001) discard;

    float pct = noise3D((vPos + uTime * 0.5) * 0.5) * 2.0 - 0.5;
    vec3 color = mix(uColorD, uColorA, pct);

    vec3 rgb = strength * color;
    float a = vScale * vOpacity * uIntro;
    a *= (1.0 - smoothstep(1.0, -3.0, vPos.z) * 0.8) * (1.0 - vVawe * 0.3);
    a *= uOpacity;

    gl_FragColor = vec4(rgb, a);
  }
`;

const GRAIN_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uResolution: { value: new THREE.Vector2(1, 1) },
    uSize: { value: 300 },
    dpr: { value: 1 },
    uIntro: { value: 0 },
    uTime: { value: 0 },
    uBg: { value: new THREE.Color('#120f0b') },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec2 uResolution;
    uniform float uSize;
    uniform float dpr;
    uniform float uIntro;
    uniform float uTime;
    uniform vec3 uBg;

    float random(vec2 st) {
      return fract(sin(dot(st.xy, vec2(12.9898, 78.233))) * 43758.5453123);
    }

    void main() {
      vec4 scene = texture2D(tDiffuse, gl_FragCoord.xy / uResolution);
      vec2 st = gl_FragCoord.xy / uResolution;
      float aspect = uResolution.y / uResolution.x;
      st.y *= aspect;

      vec2 ipos = floor(st * uSize);
      float dotMask = 1.0 - smoothstep(0.1, 0.3, length(ipos + 0.5 - st * uSize));
      dotMask = (dotMask / (dpr * dpr)) * random(ipos * (1.0 + fract(uTime) * 0.05));

      float tcp = max(scene.r, scene.g);
      vec2 center = vec2(0.5, 0.5 * aspect) * dpr;
      vec3 darkGrain = uBg + dotMask * 0.15 * max(0.0, dpr * dpr - length(center - st)) * uIntro;
      vec3 outCol = mix(uBg + scene.rgb, darkGrain, 1.0 - smoothstep(0.0, 0.2, tcp));

      gl_FragColor = vec4(outCol, 1.0);
    }
  `,
};

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

function fallbackPositions(shape, count) {
  const arr = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    let x = 0;
    let y = 0;
    let z = 0;
    if (shape === 'pavilion') {
      const part = Math.random();
      if (part < 0.45) {
        x = (Math.random() - 0.5) * 12;
        y = 1.6 + (Math.random() - 0.5) * 0.35;
        z = (Math.random() - 0.5) * 4;
      } else if (part < 0.75) {
        const col = Math.floor(Math.random() * 4);
        x = -4.2 + col * 2.8 + (Math.random() - 0.5) * 0.35;
        y = -1.2 + Math.random() * 2.8;
        z = (Math.random() - 0.5) * 2.5;
      } else {
        x = (Math.random() - 0.5) * 13;
        y = -1.45 + (Math.random() - 0.5) * 0.45;
        z = (Math.random() - 0.5) * 4.5;
      }
    } else if (shape === 'dome') {
      const rib = Math.floor(Math.random() * 20);
      const phi = (rib / 20) * Math.PI * 2;
      const theta = Math.random() * Math.PI * 0.5;
      const r = 5.4;
      x = r * Math.sin(theta) * Math.cos(phi);
      y = r * Math.cos(theta) - 2.2;
      z = r * Math.sin(theta) * Math.sin(phi) * 0.4;
    } else {
      const part = Math.random();
      if (part < 0.2) {
        x = (Math.random() - 0.5) * 3.2;
        y = 4.2 + (Math.random() - 0.5) * 1.1;
        z = (Math.random() - 0.5) * 1.5;
      } else if (part < 0.85) {
        const a = Math.random() * Math.PI * 2;
        x = Math.cos(a) * 1.1;
        y = -4.0 + Math.random() * 7.8;
        z = Math.sin(a) * 0.6;
      } else {
        x = (Math.random() - 0.5) * 3.4;
        y = -4.6 + (Math.random() - 0.5) * 0.9;
        z = (Math.random() - 0.5) * 1.6;
      }
    }
    arr[i * 3] = x;
    arr[i * 3 + 1] = y;
    arr[i * 3 + 2] = z;
  }
  return arr;
}

function imagePositions(img, shape, count) {
  const W = img.naturalWidth || img.width;
  const H = img.naturalHeight || img.height;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, W, H);
  const { data } = ctx.getImageData(0, 0, W, H);

  const total = W * H;
  const lum = new Float32Array(total);
  const mask = new Uint8Array(total);

  let minX = W;
  let maxX = 0;
  let minY = H;
  let maxY = 0;

  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const idx = y * W + x;
      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      lum[idx] = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      if (r - b > 20 && r > 80) {
        mask[idx] = 1;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) {
    return fallbackPositions(shape, count);
  }

  const R = Math.max(2, Math.round(W / 400));
  const tmp = new Float32Array(total);
  const bl = new Float32Array(total);
  const inv = 1 / (2 * R + 1);

  for (let y = 0; y < H; y++) {
    let sum = 0;
    const row = y * W;
    for (let dx = -R; dx <= R; dx++) {
      const cx = Math.min(Math.max(dx, 0), W - 1);
      sum += lum[row + cx];
    }
    tmp[row] = sum * inv;
    for (let x = 1; x < W; x++) {
      const addX = Math.min(x + R, W - 1);
      const remX = Math.max(x - R - 1, 0);
      sum += lum[row + addX] - lum[row + remX];
      tmp[row + x] = sum * inv;
    }
  }

  for (let x = 0; x < W; x++) {
    let sum = 0;
    for (let dy = -R; dy <= R; dy++) {
      const cy = Math.min(Math.max(dy, 0), H - 1);
      sum += tmp[cy * W + x];
    }
    bl[x] = sum * inv;
    for (let y = 1; y < H; y++) {
      const addY = Math.min(y + R, H - 1);
      const remY = Math.max(y - R - 1, 0);
      sum += tmp[addY * W + x] - tmp[remY * W + x];
      bl[y * W + x] = sum * inv;
    }
  }

  const pixels = [];
  const cdf = [];
  let acc = 0;

  for (let y = R + 1; y < H - R - 1; y++) {
    for (let x = R + 1; x < W - R - 1; x++) {
      const i = y * W + x;
      if (!mask[i]) continue;
      const edge = Math.abs(bl[i - R] - bl[i + R]) + Math.abs(bl[i - R * W] - bl[i + R * W]);
      const rim =
        !mask[i - 1] || !mask[i + 1] || !mask[i - W] || !mask[i + W] ? 1 : 0;
      const l = lum[i];
      const w = 0.06 + l * l * l * 0.5 + Math.min(edge * 30, 4) + rim * 3.5;
      acc += w;
      pixels.push(i);
      cdf.push(acc);
    }
  }

  if (!pixels.length) {
    return fallbackPositions(shape, count);
  }

  const bw = maxX - minX;
  const bh = maxY - minY;
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const s =
    shape === 'pavilion'
      ? 13 / bw
      : shape === 'dome'
        ? 12 / bw
        : 10.5 / bh;

  const out = new Float32Array(count * 3);
  for (let n = 0; n < count; n++) {
    const target = Math.random() * acc;
    let lo = 0;
    let hi = cdf.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    const idx = pixels[lo];
    const px = (idx % W) + (Math.random() - 0.5);
    const py = Math.floor(idx / W) + (Math.random() - 0.5);
    out[n * 3] = (px - cx) * s;
    out[n * 3 + 1] = -(py - cy) * s;
    out[n * 3 + 2] = (lum[idx] - 0.55) * 0.5 + (Math.random() - 0.5) * 0.18;
  }

  return out;
}

function getGrainSize(width) {
  if (width < 540) return 40;
  if (width < 768) return 80;
  if (width < 1020) return 120;
  if (width < 1400) return 200;
  return 300;
}

export default function LithoBackground() {
  const containerRef = useRef(null);

  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth <= 768;
    const count = isMobile ? 25000 : 60000;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const renderer = new THREE.WebGLRenderer({
      antialias: (window.devicePixelRatio || 1) < 2,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.position = 'fixed';
    renderer.domElement.style.inset = '0';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.pointerEvents = 'none';
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      200
    );
    camera.position.set(0, 0, reducedMotion ? 12 : 60);

    const composer = new EffectComposer(renderer);
    composer.setPixelRatio(dpr);
    composer.setSize(window.innerWidth, window.innerHeight);
    const renderPass = new RenderPass(scene, camera);
    const grainPass = new ShaderPass(GRAIN_SHADER);
    grainPass.uniforms.uResolution.value.set(
      window.innerWidth * dpr,
      window.innerHeight * dpr
    );
    grainPass.uniforms.uSize.value = getGrainSize(window.innerWidth);
    grainPass.uniforms.dpr.value = dpr;
    grainPass.uniforms.uIntro.value = reducedMotion ? 1 : 0;
    composer.addPass(renderPass);
    composer.addPass(grainPass);

    const sharedUniforms = {
      uOpacity: { value: isMobile ? 0.5 : 1 },
      uProgress: { value: 0 },
      uIntro: { value: reducedMotion ? 1 : 0 },
      uTime: { value: 0 },
      uCursor: { value: new THREE.Vector2(-10, -10) },
      uColorA: { value: new THREE.Color('#d9b892') },
      uColorD: { value: new THREE.Color('#c47a52') },
    };

    const raycaster = new THREE.Raycaster();
    const rayPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    rayPlane.position.z = 1;
    scene.add(rayPlane);

    // Desktop cursor glow sprite
    let glowSprite = null;
    if (!isMobile) {
      const discCanvas = document.createElement('canvas');
      discCanvas.width = 256;
      discCanvas.height = 256;
      const dCtx = discCanvas.getContext('2d');
      const grad = dCtx.createRadialGradient(128, 128, 0, 128, 128, 128);
      grad.addColorStop(0, 'rgba(244, 236, 226, 0.9)');
      grad.addColorStop(0.5, 'rgba(244, 236, 226, 0.35)');
      grad.addColorStop(1, 'rgba(244, 236, 226, 0)');
      dCtx.fillStyle = grad;
      dCtx.fillRect(0, 0, 256, 256);

      const tex = new THREE.CanvasTexture(discCanvas);
      glowSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: tex,
          transparent: true,
          opacity: 0.15,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      glowSprite.position.set(0, 0, 1);
      scene.add(glowSprite);
    }

    // Background 700 dust particles
    const dustCount = 700;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    const dustNorm = new Float32Array(dustCount * 3);
    const dustOp = new Float32Array(dustCount).fill(1);
    const dustCol = new Float32Array(dustCount * 3);
    const dustScale = new Float32Array(dustCount);

    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 20;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 20;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 20;

      const v = new THREE.Vector3(
        Math.random() - 0.5,
        Math.random() - 0.5,
        Math.random() - 0.5
      ).normalize();
      dustNorm[i * 3] = v.x;
      dustNorm[i * 3 + 1] = v.y;
      dustNorm[i * 3 + 2] = v.z;

      const c = new THREE.Color(PALETTE[i % PALETTE.length]);
      dustCol[i * 3] = c.r;
      dustCol[i * 3 + 1] = c.g;
      dustCol[i * 3 + 2] = c.b;

      dustScale[i] = Math.random() * 2;
    }

    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    dustGeo.setAttribute('position2', new THREE.BufferAttribute(dustPos, 3));
    dustGeo.setAttribute('position3', new THREE.BufferAttribute(dustPos, 3));
    dustGeo.setAttribute('normal', new THREE.BufferAttribute(dustNorm, 3));
    dustGeo.setAttribute('opacity', new THREE.BufferAttribute(dustOp, 1));
    dustGeo.setAttribute('color', new THREE.BufferAttribute(dustCol, 3));
    dustGeo.setAttribute('scale', new THREE.BufferAttribute(dustScale, 1));

    const dustMat = new THREE.ShaderMaterial({
      uniforms: {
        ...sharedUniforms,
        uProgress: { value: 0 },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: true,
      transparent: true,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Main 60,000-point cloud
    const geo = new THREE.BufferGeometry();
    const normals = new Float32Array(count * 3);
    const opacities = new Float32Array(count).fill(1);
    const colors = new Float32Array(count * 3);
    const scales = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const v = new THREE.Vector3(
        Math.random() - 0.5,
        Math.random() - 0.5,
        Math.random() - 0.5
      ).normalize();
      normals[i * 3] = v.x;
      normals[i * 3 + 1] = v.y;
      normals[i * 3 + 2] = v.z;

      const c = new THREE.Color(PALETTE[i % PALETTE.length]);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      scales[i] = Math.random();
    }

    const initialPos = fallbackPositions('pavilion', count);
    const initialDome = fallbackPositions('dome', count);
    const initialCol = fallbackPositions('column', count);

    geo.setAttribute('position', new THREE.BufferAttribute(initialPos, 3));
    geo.setAttribute('position2', new THREE.BufferAttribute(initialDome, 3));
    geo.setAttribute('position3', new THREE.BufferAttribute(initialCol, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    geo.setAttribute('opacity', new THREE.BufferAttribute(opacities, 1));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('scale', new THREE.BufferAttribute(scales, 1));

    const cloudMat = new THREE.ShaderMaterial({
      uniforms: sharedUniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: true,
      transparent: true,
    });

    const cloud = new THREE.Points(geo, cloudMat);
    scene.add(cloud);

    let disposed = false;

    // Load and sample the 3 architectural images
    Promise.allSettled([
      loadImage(OBJECT_URLS.pavilion),
      loadImage(OBJECT_URLS.dome),
      loadImage(OBJECT_URLS.column),
    ]).then(([pavRes, domeRes, colRes]) => {
      if (disposed) return;

      if (pavRes.status === 'fulfilled') {
        const pos = imagePositions(pavRes.value, 'pavilion', count);
        // Shuffle only position attribute for organic burst pairing
        for (let n = count - 1; n >= 1; n--) {
          const i = Math.floor(Math.random() * n);
          for (let k = 0; k < 3; k++) {
            const tmp = pos[n * 3 + k];
            pos[n * 3 + k] = pos[i * 3 + k];
            pos[i * 3 + k] = tmp;
          }
        }
        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      }
      if (domeRes.status === 'fulfilled') {
        geo.setAttribute(
          'position2',
          new THREE.BufferAttribute(imagePositions(domeRes.value, 'dome', count), 3)
        );
      }
      if (colRes.status === 'fulfilled') {
        geo.setAttribute(
          'position3',
          new THREE.BufferAttribute(imagePositions(colRes.value, 'column', count), 3)
        );
      }
    });

    const pointer = new THREE.Vector2(-0.85, -0.45);
    let targetGlowScale = 1;
    let currentGlowScale = 1;
    let introElapsed = reducedMotion ? 3 : 0;

    const onMouseMove = (e) => {
      pointer.x = (2 * e.clientX) / window.innerWidth - 1;
      pointer.y = -(2 * e.clientY) / window.innerHeight + 1;

      const target = e.target?.closest?.('a, button, [data-cursor]');
      targetGlowScale = target ? 0 : 1;
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const newDpr = Math.min(window.devicePixelRatio || 1, 2);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(newDpr);
      renderer.setSize(w, h);
      composer.setPixelRatio(newDpr);
      composer.setSize(w, h);
      grainPass.uniforms.uResolution.value.set(w * newDpr, h * newDpr);
      grainPass.uniforms.uSize.value = getGrainSize(w);
      grainPass.uniforms.dpr.value = newDpr;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = null;

    const animate = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();

      sharedUniforms.uTime.value = t;
      grainPass.uniforms.uTime.value = t;

      // Smooth intro camera pull (z: 60 -> 12) and uIntro (0 -> 1)
      if (!reducedMotion && introElapsed < 3) {
        introElapsed = Math.min(introElapsed + dt, 3);
        const p = 1 - Math.pow(1 - introElapsed / 3, 4); // power4.out
        sharedUniforms.uIntro.value = p;
        grainPass.uniforms.uIntro.value = p;
      }
      const targetZ = reducedMotion ? 12 : 60 - 48 * sharedUniforms.uIntro.value;

      // Scroll-driven morph & object path
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const scrollNorm = Math.min(Math.max((window.scrollY || 0) / maxScroll, 0), 1);

      sharedUniforms.uProgress.value +=
        (scrollNorm - sharedUniforms.uProgress.value) * (reducedMotion ? 1 : Math.min(dt * 5, 1));

      // Object path: (0, 2.45, 0) -> (0, -1.1, 0) -> (5.3, -0.4, 0)
      const mobileFactor = window.innerWidth <= 768 ? 0.5 : 1;
      const p2 = sharedUniforms.uProgress.value * 2;
      let ox = 0;
      let oy = 0;
      if (p2 <= 1) {
        const k = p2 * p2 * (3 - 2 * p2);
        oy = (2.45 + (-1.1 - 2.45) * k) * mobileFactor;
      } else {
        const k = (p2 - 1) * (p2 - 1) * (3 - 2 * (p2 - 1));
        ox = 5.3 * k * mobileFactor;
        oy = (-1.1 + (-0.4 + 1.1) * k) * mobileFactor;
      }
      cloud.position.set(ox, oy, 0);

      // Fit scale for short screens & phones
      const fitScale = Math.min(
        1,
        window.innerWidth / window.innerHeight / 1.25,
        window.innerHeight / 720
      );
      cloud.scale.setScalar(Math.max(fitScale, 0.45));

      // Idle sway
      if (!reducedMotion) {
        cloud.rotation.y = Math.sin(t * 0.5) * 0.15;
        cloud.rotation.z = Math.sin(-t * 0.5) * 0.15;
      }

      // Dust scroll rotation
      dustPoints.rotation.x = scrollNorm * Math.PI * 2;
      dustPoints.rotation.y = scrollNorm * Math.PI * 2;

      // Camera parallax
      camera.position.x += (pointer.x * 4 - camera.position.x) * Math.min(dt * 4, 1);
      camera.position.y += (pointer.y * 4 - camera.position.y) * Math.min(dt * 4, 1);
      camera.position.z += (targetZ - camera.position.z) * Math.min(dt * 4, 1);
      camera.lookAt(0, 0, 0);

      // Raycast cursor push
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObject(rayPlane);
      if (hits.length > 0) {
        const hit = hits[0].point;
        sharedUniforms.uCursor.value.x +=
          (hit.x - sharedUniforms.uCursor.value.x) * Math.min(dt * 4, 1);
        sharedUniforms.uCursor.value.y +=
          (hit.y - sharedUniforms.uCursor.value.y) * Math.min(dt * 4, 1);

        if (glowSprite) {
          glowSprite.position.x += (hit.x - glowSprite.position.x) * Math.min(dt * 6, 1);
          glowSprite.position.y += (hit.y - glowSprite.position.y) * Math.min(dt * 6, 1);
          currentGlowScale += (targetGlowScale - currentGlowScale) * Math.min(dt * 10, 1);
          glowSprite.scale.setScalar(currentGlowScale * 3.2);
        }
      }

      composer.render();
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      composer.dispose();
      renderer.dispose();
      geo.dispose();
      cloudMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#120f0b]"
      aria-hidden="true"
    />
  );
}
