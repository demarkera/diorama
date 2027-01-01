/** The far views of surroundings.ts with a city in them: its roofs from its own streets, and all of it from as high as a tower. */
import * as THREE from 'three';
import { chance } from './glow.js';
import { airOf, BEHIND, farHouse, farSkin } from './models/farSkin.js';

/** Drawn on a canvas that goes round, 1024 wide and 128 high; the ground line is at 108. */
type Draw = (ctx: CanvasRenderingContext2D) => void;

/**
 * Two rows of steep roofs with chimneys and thin smoke, and here and there a tower, as one sees them along the streets of a
 * great city; white lamps, and few warm windows. Not in colors: red is how dark, green white light, blue warm light.
 */
export const roofs: Draw = (ctx) => {
  const pen = ctx;
  const round = (x: number, half: number, draw: (x: number) => void) => { draw(x); if (x < half) draw(x + 1024); if (x > 1024 - half) draw(x - 1024); };
  const shape = (...all: [number, number][]) => { pen.beginPath(); for (const [x, y] of all) pen.lineTo(x, y); pen.fill(); };
  const house = (x: number, wide: number, wall: number, steep: number, seed: number) => {
    const [l, r, eaves] = [x - wide / 2, x + wide / 2, 108 - wall];
    pen.fillRect(l, eaves, wide, wall + 4);
    // Half of them show their gable, half the slope of the roof.
    if (seed % 2) shape([l - 1.5, eaves + 1], [x, eaves - steep], [r + 1.5, eaves + 1]);
    else shape([l - 1.5, eaves + 1], [l + 2, eaves - steep * 0.8], [r - 2, eaves - steep * 0.8], [r + 1.5, eaves + 1]);
    if (seed % 3) pen.fillRect(x + wide * 0.22, eaves - steep * 0.95, 2.6, steep * 0.6);
  };
  // Smoke first: it comes from behind the roofs, and leans with the wind.
  pen.fillStyle = 'rgb(150,0,0)';
  for (let i = 0; i < 16; i++) {
    const [x, from] = [40 + chance(i, 93) * 900, 84 - chance(i, 94) * 16];
    for (let n = 0; n < 34; n++) {
      pen.globalAlpha = 0.085 * (1 - n / 34);
      pen.beginPath();
      pen.arc(x + n * 0.75 + Math.sin(n * 0.3 + i) * 2.4, from - n * 1.7, 1.1 + n * 0.13, 0, Math.PI * 2);
      pen.fill();
    }
  }
  pen.globalAlpha = 1;
  for (const [dark, many, high, seed] of [[125, 74, 30, 70], [220, 62, 19, 80]] as const) {
    // Each row melts into the haze at its foot.
    const melts = pen.createLinearGradient(0, 108 - high, 0, 109);
    melts.addColorStop(0, `rgb(${dark},0,0)`);
    melts.addColorStop(0.45, `rgb(${dark},0,0)`);
    melts.addColorStop(1, 'rgb(0,0,0)');
    pen.fillStyle = melts;
    if (high > 20) for (let i = 0; i < 7; i++) round((i + 0.2 + chance(i, 91) * 0.6) * (1024 / 7), 20, (x) => {
      const top = 108 - 44 - chance(i, 92) * 16;
      pen.fillRect(x - 5, top, 10, 108 - top);
      shape([x - 6.5, top + 1], [x, top - 22], [x + 6.5, top + 1]);
    });
    for (let i = 0; i < many; i++) round((i + chance(i, seed)) * (1024 / many), 20, (x) => house(x, 13 + chance(i, seed + 1) * 9, high * (0.45 + chance(i, seed + 2) * 0.5), 9 + chance(i, seed + 3) * 9, Math.floor(chance(i, seed + 4) * 100)));
  }
  pen.fillStyle = 'rgb(0,0,0)';
  pen.fillRect(0, 108, 1024, 20);
  pen.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 130; i++) {
    const warm = i % 6 === 0;
    const [x, y, r] = [chance(i, 95) * 1012 + 6, 103 - chance(i, 96) ** 1.6 * 28, (warm ? 0.8 : 0.9) + chance(i, 97) ** 3 * 0.9];
    const of = (a: number) => (warm ? `rgba(0,0,255,${a})` : `rgba(0,255,0,${a})`);
    const shine = pen.createRadialGradient(x, y, 0, x, y, r * 5);
    shine.addColorStop(0, of(0.55));
    shine.addColorStop(0.25, of(0.15));
    shine.addColorStop(1, of(0));
    pen.fillStyle = shine;
    pen.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
    pen.fillStyle = of(1);
    pen.fillRect(x - r / 2, y - r / 2, r, r * (warm ? 1.4 : 1));
  }
  pen.globalCompositeOperation = 'source-over';
};
/** Low cloud at the horizon, seen from very high: soft heaps. */
export const clouds: Draw = (ctx) => {
  ctx.clearRect(0, 0, 1024, 128);
  for (let i = 0; i < 150; i++) {
    const deep = chance(i, 101);
    const [x, y, r] = [chance(i, 102) * 1024, 62 + deep * 40, 12 + chance(i, 103) * 24];
    for (const at of [x, x - 1024, x + 1024]) {
      if (at < -60 || at > 1084) continue;
      ctx.save();
      ctx.translate(at, y);
      ctx.scale(1.9, 0.42);
      const puff = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
      puff.addColorStop(0, 'rgba(255,255,255,0.42)');
      puff.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = puff;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      ctx.restore();
    }
  }
  // It thins out upward and downward.
  const thin = ctx.createLinearGradient(0, 0, 0, 128);
  for (const [at, a] of [[0, 0], [0.38, 0.1], [0.6, 1], [0.7, 0.95], [1, 0]] as const) thin.addColorStop(at, `rgba(0,0,0,${a})`);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.fillStyle = thin;
  ctx.fillRect(0, 0, 1024, 128);
  ctx.globalCompositeOperation = 'source-over';
};
/** Fills a band from this line down to the ground: `dark` at its top, only haze at its foot. */
function haze(ctx: CanvasRenderingContext2D, dark: number, top: number, line: (x: number) => number) {
  const melts = ctx.createLinearGradient(0, top, 0, 110);
  melts.addColorStop(0, `rgb(${dark},0,0)`);
  melts.addColorStop(1, 'rgb(0,0,0)');
  ctx.fillStyle = melts;
  ctx.beginPath();
  ctx.moveTo(0, 112);
  for (let x = 0; x <= 1024; x += 4) ctx.lineTo(x, line(x));
  ctx.lineTo(1024, 112);
  ctx.fill();
}
/** Whole waves round the ring, so that it meets itself at the seam. */
const wave = (x: number, seed: number, most: number) => [1, 2, 3].reduce((y, k) => y + Math.sin((x / 1024) * Math.PI * 2 * Math.round(1 + chance(k, seed) * most * k) + chance(k, seed + 1) * 7) / k, 0) / 1.9;
/** A plain without an end: three long swells that are hardly there, a hedge, few trees that stand alone, and far apart two steeples. Drawn as a `city`: only how dark it is, the haze gives the color. */
export const plain: Draw = (ctx) => {
  const swells = [[26, 92, 5, 111], [44, 98, 3.5, 114], [66, 103, 2, 117]] as const;
  for (const [dark, mid, high, seed] of swells) haze(ctx, dark, mid - high, (x) => mid + wave(x, seed, 3) * high);
  const foot = (x: number) => 98 + wave(x, 114, 3) * 3.5;
  ctx.fillStyle = 'rgb(84,0,0)';
  for (let i = 0; i < 130; i++) {
    // A hedge with gaps, along the second swell.
    const x = chance(i, 141) * 1024;
    if (Math.sin((x / 1024) * Math.PI * 10) < 0.1) continue;
    ctx.beginPath();
    ctx.ellipse(x, foot(x) + 0.6, 2 + chance(i, 142) * 3, 0.8 + chance(i, 143) * 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 9; i++) {
    const [x, tall] = [24 + ((i + chance(i, 144) * 0.7) / 9) * 980, 7 + chance(i, 145) * 6];
    ctx.fillStyle = 'rgb(104,0,0)';
    ctx.fillRect(x - 0.5, foot(x) - tall * 0.6, 1, tall * 0.6 + 1);
    for (let k = 0; k < 7; k++) {
      ctx.beginPath();
      ctx.arc(x + (chance(i * 9 + k, 146) - 0.5) * tall * 0.55, foot(x) - tall * (0.6 + chance(i * 9 + k, 147) * 0.35), 1.2 + chance(k, 148) * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = 'rgb(76,0,0)';
  for (const x of [330, 790]) {
    // A steeple and three roofs.
    const y = 93;
    ctx.fillRect(x - 1.3, y - 7, 2.6, 9);
    ctx.beginPath(); ctx.moveTo(x - 1.9, y - 7); ctx.lineTo(x, y - 14); ctx.lineTo(x + 1.9, y - 7); ctx.fill();
    for (const [dx, w] of [[-8, 6], [4, 7], [12, 5]] as const) { ctx.beginPath(); ctx.moveTo(x + dx - 0.8, y - 1); ctx.lineTo(x + dx + w / 2, y - 4.5); ctx.lineTo(x + dx + w + 0.8, y - 1); ctx.lineTo(x + dx + w, y + 2); ctx.lineTo(x + dx, y + 2); ctx.fill(); }
  }
  ctx.fillStyle = 'rgb(0,0,0)';
  ctx.fillRect(0, 108, 1024, 20);
};
/** Slim towers of glass, as rain that froze on its way up, in two rows: one face in the light and one in the dark, a bright edge between them. Their white lights go up in them; they are out in a quiet place. */
export const glassTowers: Draw = (ctx) => {
  const round = (x: number, half: number, draw: (x: number) => void) => { draw(x); if (x < half) draw(x + 1024); if (x > 1024 - half) draw(x - 1024); };
  for (const [dark, many, high, seed] of [[70, 30, 74, 121], [128, 17, 96, 131]] as const) for (let i = 0; i < many; i++) round(((i + chance(i, seed) * 0.8) / many) * 1024, 14, (x) => {
    const [tall, half] = [high * (0.4 + chance(i, seed + 1) ** 1.6 * 0.6), 2.4 + chance(i, seed + 2) * 3.6];
    const [top, tip, edge] = [108 - tall, x + (chance(i, seed + 3) - 0.5) * half * 1.4, x + (chance(i, seed + 4) - 0.3) * half];
    const face = (much: number, ...all: [number, number][]) => {
      const melts = ctx.createLinearGradient(0, top, 0, 119);
      melts.addColorStop(0, `rgb(${dark * much},0,0)`);
      melts.addColorStop(0.55, `rgb(${dark * much * 0.7},0,0)`);
      melts.addColorStop(1, `rgb(${dark * much * 0.3},0,0)`);
      ctx.fillStyle = melts;
      ctx.beginPath();
      for (const [a, b] of all) ctx.lineTo(a, b);
      ctx.fill();
    };
    // The broken tip leans to one side.
    const low = top + half * (1.2 + chance(i, seed + 5) * 1.6);
    face(0.45, [x - half, 119], [x - half * 0.62, low], [tip, top], [edge, 119]);
    face(1, [edge, 119], [tip, top], [x + half * 0.62, low + half * 0.8], [x + half, 119]);
    ctx.globalCompositeOperation = 'lighter';
    // The edge has a little light of the sky (blue is a light that stays), and drops of light hang along it.
    const line = (color: string, wide: number, from: number, to: number) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = wide;
      const at = (k: number): [number, number] => [edge + (tip - edge) * k, 108 - tall * k];
      ctx.beginPath(); ctx.moveTo(...at(from)); ctx.lineTo(...at(to)); ctx.stroke();
    };
    line('rgba(0,120,0,0.55)', 0.7, 0.25, 1);
    for (let k = 0; k < 3; k++) { const a = 0.3 + chance(i * 3 + k, seed + 6) * 0.6; line('rgba(0,255,0,0.8)', 1.1, a, a + 0.05); }
    ctx.globalCompositeOperation = 'source-over';
  });
};
/** White lamps of a drawing that go out or on softly, in about two seconds. */
function lampsOf(uniforms: Record<string, THREE.IUniform>) {
  let on = 1;
  let last = 0;
  uniforms.uLamps = { value: 1 };
  return {
    set(is: boolean) { on = is ? 1 : 0; },
    /** Once in each picture. */
    burn() {
      const now = performance.now() / 1000;
      const by = last ? Math.min(1, (now - last) * 1.8) : 1;
      last = now;
      uniforms.uLamps!.value += (on - uniforms.uLamps!.value) * by;
    },
  };
}

/** The skin of a ring that is drawn with `city`. */
export function citySkin(map: THREE.Texture, ink: string, day: boolean) {
  const uniforms: Record<string, THREE.IUniform> = { uHaze: { value: new THREE.Color() }, uInk: { value: new THREE.Color(ink).getRGB(new THREE.Color(), THREE.SRGBColorSpace) } };
  const lamps = lampsOf(uniforms);
  const material = new THREE.MeshBasicMaterial({ map, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = `uniform vec3 uHaze, uInk; uniform float uLamps;\n${shader.fragmentShader
      .replace('#include <map_fragment>', '')
      .replace('#include <fog_fragment>', `
        vec4 seen = texture2D(map, vMapUv);
        float solid = max(seen.a, 0.001);
        vec3 light = vec3(0.86, 0.94, 1.0) * seen.g * uLamps + vec3(1.0, 0.68, 0.34) * seen.b;
        gl_FragColor = vec4((uHaze * (solid - seen.r) + uInk * seen.r + light * ${day ? '0.3' : '0.9'}) / solid, seen.a);`)}`;
  };
  material.customProgramCacheKey = () => `city ring ${day}`;
  return { material, lamps, watch(ring: THREE.Mesh) { ring.onBeforeRender = (_r, scene) => { airOf(scene, uniforms.uHaze!.value as THREE.Color); lamps.burn(); }; } };
}

/** The island on its picture, in dots from the middle of 1024. */
const ISLAND = 430;
/** Where the shore is, on that way from the middle. */
const shoreAt = (a: number) => ISLAND * (1 + 0.06 * Math.sin(a * 3 + 1) + 0.05 * Math.sin(a * 5 + 2) + 0.02 * Math.sin(a * 13));
/** Broad ways go from the middle to the shore. */
const WAYS = 11;

/**
 * The plan of a city on an island, as from a tower: blocks between streets, broad ways, squares, a canal, black water
 * round it. Not in colors: red is how light a roof or a stone is, green how much a lamp shines there, blue how warm its color is.
 */
function cityPlan(): HTMLCanvasElement {
  const size = 1024;
  const c = Object.assign(document.createElement('canvas'), { width: size, height: size });
  const pen = c.getContext('2d')!;
  pen.fillStyle = 'rgb(0,0,0)';
  pen.fillRect(0, 0, size, size);
  pen.translate(size / 2, size / 2);
  pen.beginPath();
  for (let i = 0; i <= 180; i++) { const a = (i / 180) * Math.PI * 2; pen.lineTo(Math.cos(a) * shoreAt(a), Math.sin(a) * shoreAt(a)); }
  pen.fillStyle = 'rgb(70,10,70)';
  pen.fill();
  pen.lineWidth = 3;
  pen.strokeStyle = 'rgb(150,40,60)';
  pen.stroke();
  for (let i = 0; i < WAYS; i++) {
    const a = ((i + 0.5) / WAYS) * Math.PI * 2;
    pen.lineWidth = 5;
    pen.strokeStyle = 'rgb(120,40,60)';
    pen.beginPath(); pen.moveTo(0, 0); pen.lineTo(Math.cos(a) * shoreAt(a), Math.sin(a) * shoreAt(a)); pen.stroke();
  }
  let n = 0;
  for (let r = 60; r < ISLAND * 1.12; r += 8.5) {
    const around = Math.round((r * Math.PI * 2) / 12);
    for (let i = 0; i < around; i++, n++) {
      const a = ((i + chance(Math.round(r), 110)) / around) * Math.PI * 2;
      const at = r + 7 * Math.sin(a * 9 + r * 0.03) + (chance(n, 118) - 0.5) * 2;
      const way = Math.abs((((a / (Math.PI * 2)) * WAYS) % 1) - 0.5) * ((Math.PI * 2) / WAYS) * r;
      if (at + 6 > shoreAt(a) || way < 7 || chance(n, 111) < 0.1) continue;
      pen.save();
      pen.rotate(a);
      pen.translate(at, 0);
      pen.rotate((chance(n, 112) - 0.5) * 0.5);
      const [w, h] = [5 + chance(n, 113) * 2.6, 7 + chance(n, 114) * 4];
      const [light, warm] = [44 + chance(n, 115) * 60, 40 + chance(n, 119) * 160];
      pen.fillStyle = `rgb(${light},0,${warm})`;
      pen.fillRect(-w / 2, -h / 2, w, h);
      // The slope that looks away is lighter: the sky is on it.
      pen.fillStyle = `rgb(${light * 1.7},0,${warm})`;
      pen.fillRect(0, -h / 2, w / 2, h);
      pen.restore();
    }
  }
  // Pools of light: a row along each broad way, and here and there in the streets.
  pen.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 1100; i++) {
    const along = i % 2;
    const a = along ? ((Math.floor(chance(i, 125) * WAYS) + 0.5) / WAYS) * Math.PI * 2 : chance(i, 125) * Math.PI * 2;
    const r = (along ? 0.15 + 0.83 * chance(i, 126) : Math.sqrt(chance(i, 126)) * 0.95) * shoreAt(a);
    const wide = 5 + chance(i, 127) * 7;
    const [x, y] = [Math.cos(a) * r, Math.sin(a) * r];
    const pool = pen.createRadialGradient(x, y, 0, x, y, wide);
    pool.addColorStop(0, 'rgba(0,255,0,0.5)');
    pool.addColorStop(1, 'rgba(0,255,0,0)');
    pen.fillStyle = pool;
    pen.fillRect(x - wide, y - wide, wide * 2, wide * 2);
  }
  pen.globalCompositeOperation = 'source-over';
  return c;
}

/**
 * What lies deep below a place: the plan, drawn on the inside of a wide funnel in the way that it looks from up there,
 * so that it goes to the horizon although the eye ends near. `out`: where the horizon stands.
 */
export function deepBelow(out: number, night: boolean, keep: <T extends { dispose(): void }>(t: T) => T) {
  const object = new THREE.Group();
  /** The eye over the floor; how deep the city lies (in steps of its own); how far from the middle half of the funnel reaches. */
  const [EYE, DEEP, HALF] = [4, 38, 60];
  const map = keep(new THREE.CanvasTexture(cityPlan()));
  map.anisotropy = 8;
  /** Dots of the plan to one step on the ground below. */
  const dots = 1.7;
  const uniforms: Record<string, THREE.IUniform> = { uHaze: { value: new THREE.Color() } };
  const lamps = lampsOf(uniforms);
  const rgb = (color: string) => `vec3(${new THREE.Color(color).toArray().map((v) => v.toFixed(5)).join(', ')})`;
  const [cool, warm, water, shine] = night ? ['#4a587e', '#5e4c62', '#05080f', '#b9cdf0'] : ['#8d8f98', '#a87a66', '#40525f', '#6f7478'];
  const skin = keep(new THREE.MeshBasicMaterial({ map, fog: false, side: THREE.DoubleSide }));
  skin.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = `varying vec2 vOut;\n${shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOut = position.xz;')}`;
    shader.fragmentShader = `varying vec2 vOut; uniform vec3 uHaze; uniform float uLamps;\n${shader.fragmentShader
      .replace('#include <map_fragment>', `float r = length(vOut);
        float far = ${HALF.toFixed(1)} * r / max(0.01, ${out.toFixed(2)} - r);
        vec2 plan = clamp(vOut / max(r, 0.001) * far * ${(dots / 1024).toFixed(6)}, -0.499, 0.499);
        vec4 seen = texture2D(map, plan + 0.5);
        diffuseColor.rgb = ${rgb(water)} + mix(${rgb(cool)}, ${rgb(warm)}, seen.b) * seen.r * ${night ? '0.8' : '2.2'} + ${rgb(shine)} * seen.g * ${night ? '0.34 * uLamps' : '0.3'};`)
      .replace('#include <fog_fragment>', `
        gl_FragColor.rgb = mix(gl_FragColor.rgb, uHaze, ${night ? '0.04' : '0.12'} + ${night ? '0.96' : '0.88'} * smoothstep(${night ? '70.0, 520.0' : '20.0, 480.0'}, far));`)}`;
  };
  skin.customProgramCacheKey = () => `below ${out} ${night}`;
  const steep = (DEEP * out) / HALF;
  const funnel = new THREE.Mesh(keep(new THREE.ConeGeometry(out, steep, 48, 1, true).rotateX(Math.PI).translate(0, EYE - steep / 2, 0)), skin);
  funnel.onBeforeRender = (_r, scene) => { airOf(scene, uniforms.uHaze!.value as THREE.Color); lamps.burn(); };
  object.add(funnel);

  // The houses that are near enough to be more than a picture; none stands in a broad way.
  const spots: { a: number; far: number; seed: number }[] = [];
  for (let i = 0; spots.length < 1300 && i < 5000; i++) {
    const a = chance(i, 131) * Math.PI * 2;
    const far = 62 + chance(i, 132) ** 0.8 * 190;
    const way = Math.abs((((a / (Math.PI * 2)) * WAYS) % 1) - 0.5) * ((Math.PI * 2) / WAYS) * far;
    if (far * dots + 8 < shoreAt(a) && way > 5) spots.push({ a, far, seed: i });
  }
  const walls = farSkin({ low: night ? 0.03 : 0.16, high: night ? 0.36 : 0.6, from: -9, top: 1 });
  const one = new THREE.Object3D();
  const tone = new THREE.Color();
  const roof: [number, number, number] = night ? [0.9, 0.9, 1.05] : [1.05, 0.72, 0.58];
  const row = (shape: THREE.BufferGeometry, all: typeof spots, high: (seed: number) => number, wide: number) => {
    const houses = keep(new THREE.InstancedMesh(keep(shape), walls.material, all.length));
    all.forEach(({ a, far, seed }, i) => {
      const r = (out * far) / (HALF + far);
      // As large as it looks from up there.
      const large = (r / far) * (3 + chance(seed, 133) * 2);
      one.position.set(Math.cos(a) * r, EYE - (DEEP * (out - r)) / HALF - 0.1, Math.sin(a) * r);
      one.rotation.y = -a - Math.PI / 2 + (chance(seed, 134) - 0.5) * 0.7;
      one.scale.set(large * wide, large * high(seed), large * wide * 0.8);
      one.updateMatrix();
      houses.setMatrixAt(i, one.matrix);
      houses.setColorAt(i, tone.set((night ? ['#454b66', '#4f4860', '#3a4258'] : ['#aba39c', '#b8a48e', '#979aa0'])[seed % 3]!).multiplyScalar(0.75 + chance(seed, 136) * 0.45));
    });
    walls.watch(houses);
    object.add(houses);
  };
  keep(walls.material);
  row(farHouse(roof), spots.slice(48), (seed) => 0.45 + chance(seed, 135) * 0.35, 1);
  // Few towers, with pointed roofs.
  row(farHouse(roof, true), spots.slice(0, 48), (seed) => 1.3 + chance(seed, 135) * 0.9, 0.55);

  // Its lamps, as points, because a drawn one would be a smear. Most stand along the broad ways; each seventh is a warm window.
  const [at, light]: [number[], number[]] = [[], []];
  for (let i = 0; i < 1500; i++) {
    const free = i % 3 > 0;
    const a = free ? chance(i, 121) * Math.PI * 2 : ((Math.floor(chance(i, 121) * WAYS) + 0.5) / WAYS) * Math.PI * 2 + (chance(i, 124) < 0.5 ? 0.012 : -0.012);
    const far = ((free ? 0.18 + 0.78 * Math.sqrt(chance(i, 122)) : 0.15 + 0.85 * chance(i, 122)) * shoreAt(a)) / dots;
    const r = (out * far) / (HALF + far);
    at.push(Math.cos(a) * r, EYE - (DEEP * (out - r)) / HALF + 0.55, Math.sin(a) * r);
    light.push((0.5 + chance(i, 123) * 0.5) * (night ? 1 : 0.25) * (1 - far / 420), i % 7 === 0 ? 1 : 0);
  }
  const points = keep(new THREE.BufferGeometry());
  points.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
  points.setAttribute('light', new THREE.Float32BufferAttribute(light, 2));
  const lights = new THREE.Points(points, keep(new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'attribute vec2 light; uniform float uLamps; varying vec4 vLight; void main() { vLight = vec4(mix(vec3(0.84, 0.92, 1.0), vec3(1.0, 0.68, 0.32), light.y), light.x * mix(uLamps, 1.0, light.y)); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = 1.8 + light.x * 3.0; }',
    fragmentShader: 'varying vec4 vLight; void main() { gl_FragColor = vec4(vLight.rgb, vLight.a * smoothstep(1.0, 0.25, length(gl_PointCoord * 2.0 - 1.0))); }',
  })));
  lights.renderOrder = BEHIND.light;
  object.add(lights);
  return { object, lamps };
}

