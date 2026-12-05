#!/usr/bin/env node
/**
 * Builds the landing "studio plates".
 *
 *   node scripts/image-optimization/generate-hero-plate.mjs      (npm run hero)
 *
 * ---------------------------------------------------------------------------
 * The problem, and why the first two attempts at it failed
 * ---------------------------------------------------------------------------
 *
 * The master is a 5464 x 8192 portrait: a figure on a stool in a dark studio,
 * lit by one key, with a real cyclorama curving from wall to floor. The hero
 * is the whole viewport. A 2:3 photograph cannot fill a 16:9 viewport without
 * either losing the figure's head and feet to the crop or gaining background
 * it was never shot with. The figure has to stay whole, so the desktop plate
 * has to gain background.
 *
 * Attempt one replicated the photograph's edge pixels outward. A column of a
 * photograph carries vertical structure -- the backdrop's own soft light
 * banding -- and repeating a column sideways turns that structure into long
 * horizontal streaks the width of the plate.
 *
 * Attempt two synthesised the backdrop instead, from a 2 x 20 pixel
 * measurement of the frame's margins scaled up to the full canvas. That fixed
 * the streaks and introduced three new faults, all of them visible in the
 * delivered plate:
 *
 *   - twenty rows stretched over 1080px is a 54px step per sample. Cubic
 *     interpolation turns steps into ramps, and a dark near-flat field full of
 *     wide ramps reads as horizontal banding. The straight horizon across the
 *     whole plate was the wall-to-floor curve collapsed into one of those
 *     steps.
 *   - two columns can only produce a left-to-right ramp, so the field had no
 *     vignette while the photograph sitting on it did. The mismatch drew a
 *     rectangle around the photograph -- the brighter patch behind the figure.
 *   - the field had no grain at all. The photograph has grain. Real texture
 *     beside none is the most reliable way there is to make a composite look
 *     composited, and no amount of feathering hides it.
 *
 * ---------------------------------------------------------------------------
 * What this version does
 * ---------------------------------------------------------------------------
 *
 * It separates the two things a studio backdrop is made of and rebuilds them
 * from different sources, because they need opposite treatment:
 *
 *   LIGHT is low-frequency. It must be smooth, continuous, and must agree
 *   exactly with the photograph at the join. It is measured from the master's
 *   own margins -- 512 rows, Gaussian-smoothed, left and right kept separate
 *   so the lateral falloff survives -- and extended outward with a raised
 *   cosine, which leaves the boundary at value 1 with zero gradient. There is
 *   no step at the join, so nothing has to be smeared to hide one.
 *
 *   TEXTURE is high-frequency, and the surround gets none of the
 *   photograph's. Lifting a real strip of backdrop and tiling it was tried,
 *   mirrored so it could not seam, and it is still wrong: two textures that do
 *   not quite agree is exactly what reads as patchwork, and a mirror is a
 *   repeat whatever is done to hide it. What the surround gets instead is
 *   neutral grain, isotropic and identical everywhere, at the amplitude
 *   measured from the photograph's own backdrop at the plate's own scale.
 *   There is nothing in it that can form a patch, an echo or an edge, and it
 *   is still enough to dither the encoder.
 *
 *   plate = measured light field + neutral grain at the measured amplitude
 *
 * The grain earns its place twice: it is why the extension reads as a
 * photographed wall rather than a CSS gradient, and it dithers the encoder's
 * quantisation, which is what stops AVIF banding a large, dark, nearly flat
 * area.
 *
 * ---------------------------------------------------------------------------
 * The two plates
 * ---------------------------------------------------------------------------
 *
 *   landing-wide   16:9. Desktop and landscape tablet. The figure is 94% of
 *                  the plate height at 66% across, which is the composition
 *                  that was approved -- this script changed how the surround
 *                  is built, not where the figure stands.
 *
 *   landing-tall   0.59:1. Phones. The photograph is the WHOLE master at the
 *                  full width of the plate: nothing cropped, nothing invented
 *                  at the sides. The only synthesised region is a strip of
 *                  floor below it, which is both the easiest part of a
 *                  cyclorama to continue and the part the foot fade removes
 *                  anyway. A phone therefore sees the original photograph.
 *
 * A short fade at the foot of each plate hands the studio floor over to the
 * page's ivory section without drawing a line across it.
 */

import sharp from 'sharp';
import { mkdir, writeFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, SOURCE_DIR } from './config.mjs';

const OUTPUT_DIR = path.join(ROOT, 'public', 'images', 'hero');
const MANIFEST = path.join(ROOT, 'src', 'data', 'generated', 'hero-plate.ts');
const PUBLIC_PREFIX = '/images/hero';

/** The landing photograph. Matches `heroPhotographId` in src/data/photographs.ts. */
const SOURCE = 'Main landing image.jpg';

/**
 * The hero is encoded well above the gallery's settings.
 *
 * It is one image, it is the largest thing on the page, it is the first thing
 * anyone sees, and it is a dark near-flat field -- the hardest case there is
 * for a lossy encoder. The gallery's AVIF q58 put visible blocking into the
 * shadows of a 1920px plate and brought it in at 20 KB, which is not a
 * trade-off worth having on the one image the site is judged by.
 */
const FORMATS = [
  { id: 'avif', ext: 'avif', options: { quality: 72, effort: 7, chromaSubsampling: '4:4:4' } },
  { id: 'webp', ext: 'webp', options: { quality: 92, effort: 6, smartSubsample: false } },
  {
    id: 'jpeg',
    ext: 'jpg',
    options: { quality: 92, mozjpeg: true, chromaSubsampling: '4:4:4', progressive: true },
  },
];

const PLATES = [
  {
    id: 'landing-wide',
    aspect: 16 / 9,
    /** Share of the plate height the photograph occupies. */
    scale: 0.94,
    /** Where the photograph's centre sits horizontally, 0-1. */
    anchorX: 0.66,
    /** Where its centre sits vertically, 0-1. */
    anchorY: 0.52,
    /** Cross-fade width at each edge, as a share of the photograph. */
    feather: { x: 0.1, top: 0.07, bottom: 0.07 },
    widths: [1280, 1600, 1920, 2560, 3200],
  },
  {
    id: 'landing-tall',
    aspect: 0.59,
    // No `scale`: the photograph is laid in at the full width of the plate, so
    // its height follows from the master's own ratio and the only room left
    // over is below it. See buildPlate().
    fullWidth: true,
    anchorX: 0.5,
    anchorY: 0,
    // Nothing to feather at the sides or the top, because the photograph
    // reaches all three edges. Only the floor below it is a join.
    feather: { x: 0, top: 0, bottom: 0.06 },
    widths: [480, 640, 768, 960, 1170, 1440],
  },
];

/** Rows in the measured light profile. */
const PROFILE_ROWS = 512;
/** Columns sampled across the master when measuring. */
const PROFILE_COLS = 128;
/** Share of the frame width treated as pure backdrop at every height. */
const MARGIN = 0.12;
/** Gaussian sigma for the profile, as a share of the frame height. */
const PROFILE_SIGMA = 0.045;
/** Depth and reach of the outward light falloff beyond the photograph. */
const FALLOFF = { x: { amp: 0.36, range: 0.5 }, y: { amp: 0.24, range: 0.5 } };
/**
 * Sigma, as a share of the frame height, of the SECOND vertical profile.
 *
 * The measured profile carries the cyclorama's wall-to-floor curve, which is
 * correct right beside the photograph and wrong a long way from it: held at
 * full strength across 2560px it draws one dead-straight horizon the width of
 * the plate, which is the band that was still visible in the centre-left. The
 * field crossfades from the measured profile at the join to this much flatter
 * one further out, so the horizon dissolves instead of running on forever.
 */
const FLAT_SIGMA = 0.42;
/** Distance over which that crossfade happens, as a share of the canvas width. */
const FLATTEN_RANGE = 0.1;
/** Share of the master's width sampled to measure its backdrop noise. */
const NOISE_PATCH = 0.14;
/**
 * The pool of shadow a figure standing on a floor casts around itself.
 *
 * The photograph has one. The extension, built from a vertical profile and a
 * corner falloff, has no idea the figure is there -- so without this the floor
 * is uniformly lit from the frame's edge to the far corner and the figure ends
 * up standing on nothing. A single wide, very soft ellipse centred under the
 * feet puts the ground back. It is deliberately shallow: this is depth, not a
 * vignette, and anything deeper starts drawing its own shape.
 */
const GROUND = { amp: 0.1, rx: 0.52, ry: 0.2, dropY: 0.02 };

const bytes = (n) =>
  n < 1024 * 1024 ? (n / 1024).toFixed(1) + ' KB' : (n / (1024 * 1024)).toFixed(2) + ' MB';

/**
 * A one-dimensional Gaussian over an RGB column, in place.
 *
 * This is what replaces the old 20-row bucketing. Bucketing and smoothing both
 * discard the backdrop's fine horizontal light banding -- which has to go, or
 * it gets stretched the width of the plate -- but a bucket leaves a staircase
 * behind and a Gaussian does not, and it was the staircase that was visible.
 */
function smoothColumn(values, rows, sigma) {
  const radius = Math.max(1, Math.ceil(sigma * 3));
  const kernel = new Float64Array(radius * 2 + 1);
  let total = 0;
  for (let i = -radius; i <= radius; i += 1) {
    const w = Math.exp(-(i * i) / (2 * sigma * sigma));
    kernel[i + radius] = w;
    total += w;
  }
  for (let i = 0; i < kernel.length; i += 1) kernel[i] /= total;

  const out = new Float64Array(values.length);
  for (let y = 0; y < rows; y += 1) {
    for (let c = 0; c < 3; c += 1) {
      let sum = 0;
      for (let k = -radius; k <= radius; k += 1) {
        // Clamp at the ends: the backdrop continues past the frame, it does
        // not fold back on itself.
        const yy = Math.min(rows - 1, Math.max(0, y + k));
        sum += values[yy * 3 + c] * kernel[k + radius];
      }
      out[y * 3 + c] = sum;
    }
  }
  values.set(out);
}

/**
 * Measures the studio's light from the master's own margins.
 *
 * The left and right twelfths of the frame are pure backdrop at every height,
 * including the rows the figure occupies, so averaging each of them row by row
 * gives the true tone of that room at that height on that side. Keeping the
 * two sides separate is what gives the field a lateral falloff -- averaging
 * them together, as the previous version effectively did, is what flattened it
 * and left the photograph looking like a brighter rectangle pasted on.
 */
async function measureLight(sourcePath) {
  const { data } = await sharp(sourcePath)
    .rotate()
    .toColourspace('srgb')
    // Downsampling with a proper filter IS the averaging: every output pixel
    // is a weighted mean of ~43 x 16 master pixels, so a stray dark hair at
    // the frame edge cannot move a row.
    .resize(PROFILE_COLS, PROFILE_ROWS, { fit: 'fill', kernel: 'lanczos3' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const band = Math.max(2, Math.round(PROFILE_COLS * MARGIN));
  const left = new Float64Array(PROFILE_ROWS * 3);
  const right = new Float64Array(PROFILE_ROWS * 3);

  for (let y = 0; y < PROFILE_ROWS; y += 1) {
    for (let x = 0; x < band; x += 1) {
      const l = (y * PROFILE_COLS + x) * 3;
      const r = (y * PROFILE_COLS + (PROFILE_COLS - 1 - x)) * 3;
      for (let c = 0; c < 3; c += 1) {
        left[y * 3 + c] += data[l + c] / band;
        right[y * 3 + c] += data[r + c] / band;
      }
    }
  }

  smoothColumn(left, PROFILE_ROWS, PROFILE_ROWS * PROFILE_SIGMA);
  smoothColumn(right, PROFILE_ROWS, PROFILE_ROWS * PROFILE_SIGMA);

  // The same measurement again, flattened almost to a plain top-to-bottom
  // gradient. See FLAT_SIGMA.
  const flatLeft = Float64Array.from(left);
  const flatRight = Float64Array.from(right);
  smoothColumn(flatLeft, PROFILE_ROWS, PROFILE_ROWS * FLAT_SIGMA);
  smoothColumn(flatRight, PROFILE_ROWS, PROFILE_ROWS * FLAT_SIGMA);

  return { left, right, flatLeft, flatRight, rows: PROFILE_ROWS };
}

/**
 * Measures how much noise the backdrop actually carries at a given scale.
 *
 * A perfectly smooth dark field is both a giveaway -- nothing photographed is
 * that clean -- and the worst possible input for a lossy encoder, which will
 * quantise it into visible steps. A little noise of the right amplitude fixes
 * both. The right amplitude is the photograph's own, so it gets measured
 * rather than guessed, at the same resampling factor the plate uses.
 */
async function measureNoise(sourcePath, meta, photoH) {
  const factor = photoH / meta.height;
  const w = Math.round(meta.width * NOISE_PATCH);
  const h = Math.round(meta.height * NOISE_PATCH);
  const outW = Math.max(16, Math.round(w * factor));
  const outH = Math.max(16, Math.round(h * factor));

  const patch = sharp(sourcePath)
    .rotate()
    .toColourspace('srgb')
    // Left margin, a little above halfway: backdrop, clear of both the figure
    // and the floor.
    .extract({ left: 0, top: Math.round(meta.height * 0.2), width: w, height: h })
    .resize(outW, outH, { fit: 'fill', kernel: 'lanczos3' })
    .removeAlpha();

  const flat = await patch.clone().raw().toBuffer();
  const blurred = await patch.clone().blur(4).raw().toBuffer();

  let sum = 0;
  for (let i = 0; i < flat.length; i += 1) {
    const d = flat[i] - blurred[i];
    sum += d * d;
  }
  return Math.sqrt(sum / flat.length);
}

/**
 * Neutral grain at a measured amplitude.
 *
 * Not lifted from the photograph and not tiled. Lifting a strip of real
 * backdrop and repeating it -- mirrored or otherwise -- puts a second texture
 * beside the photograph's own, and two textures that do not quite agree is
 * precisely what reads as patchwork. This is isotropic, structureless and the
 * same everywhere, so there is nothing in it that can form a patch, an echo or
 * an edge. It is seeded, so a rebuild produces the same plate.
 */
async function buildGrain(canvasW, canvasH, sigma) {
  const n = canvasW * canvasH;
  const noise = Buffer.alloc(n);

  let state = 0x9e3779b9;
  for (let i = 0; i < n; i += 1) {
    state ^= state << 13;
    state >>>= 0;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    // Two uniforms summed: triangular, which is closer to film grain than a
    // flat distribution and far cheaper than a true Gaussian.
    const u = (state & 0xffff) / 65535 + ((state >>> 16) & 0xffff) / 65535 - 1;
    noise[i] = Math.max(0, Math.min(255, Math.round(128 + u * 64)));
  }

  // A touch of blur gives the grain a correlation length, so it reads as grain
  // rather than as single-pixel sensor noise.
  const smoothed = await sharp(noise, { raw: { width: canvasW, height: canvasH, channels: 1 } })
    .blur(0.7)
    .raw()
    .toBuffer();

  let sum = 0;
  for (let i = 0; i < n; i += 1) {
    const d = smoothed[i] - 128;
    sum += d * d;
  }
  const actual = Math.sqrt(sum / n) || 1;
  const gain = sigma / actual;

  const grain = new Float32Array(n);
  for (let i = 0; i < n; i += 1) grain[i] = (smoothed[i] - 128) * gain;
  return grain;
}

/** A raised cosine: 1 at d = 0 with zero gradient, easing to 1 - amp at d = range. */
function falloff(distance, range, amp) {
  if (distance <= 0) return 1;
  const t = Math.min(1, distance / range);
  return 1 - (amp * (1 - Math.cos(Math.PI * t))) / 2;
}

/**
 * Paints the measured light across the whole canvas.
 *
 * Inside the photograph's own band the field is a linear ramp between the two
 * measured margins, which means that at the photograph's edges the field is
 * the photograph's own measured tone -- the join is an identity, not a blend.
 * Outside it the ramp continues and is multiplied by the raised-cosine
 * falloff, so the room keeps getting darker towards the corners the way a real
 * one does, smoothly, and without ever reaching black.
 */
function paintField(canvasW, canvasH, light, geom) {
  const { left: px, top: py, width: pw, height: ph } = geom;
  const field = new Float64Array(canvasW * canvasH * 3);

  // Canvas x of the two measured columns: the centre of each margin band.
  const xL = px + pw * (MARGIN / 2);
  const xR = px + pw * (1 - MARGIN / 2);
  const span = Math.max(1, xR - xL);

  const rangeX = canvasW * FALLOFF.x.range;
  const rangeY = canvasH * FALLOFF.y.range;

  // Per-row colour, resolved once per canvas row rather than per pixel.
  // Two of each: the measured profile and the flattened one.
  const rowL = new Float64Array(canvasH * 3);
  const rowR = new Float64Array(canvasH * 3);
  const flatL = new Float64Array(canvasH * 3);
  const flatR = new Float64Array(canvasH * 3);
  const rowFall = new Float64Array(canvasH);
  const rowOut = new Float64Array(canvasH);

  for (let y = 0; y < canvasH; y += 1) {
    // Map the canvas row onto the profile. Above and below the photograph the
    // profile is held at its end row and the vertical falloff takes over.
    const t = ((y + 0.5 - py) / ph) * (light.rows - 1);
    const clamped = Math.min(light.rows - 1, Math.max(0, t));
    const i0 = Math.floor(clamped);
    const i1 = Math.min(light.rows - 1, i0 + 1);
    const f = clamped - i0;

    for (let c = 0; c < 3; c += 1) {
      rowL[y * 3 + c] = light.left[i0 * 3 + c] * (1 - f) + light.left[i1 * 3 + c] * f;
      rowR[y * 3 + c] = light.right[i0 * 3 + c] * (1 - f) + light.right[i1 * 3 + c] * f;
      flatL[y * 3 + c] = light.flatLeft[i0 * 3 + c] * (1 - f) + light.flatLeft[i1 * 3 + c] * f;
      flatR[y * 3 + c] = light.flatRight[i0 * 3 + c] * (1 - f) + light.flatRight[i1 * 3 + c] * f;
    }

    const beyond = y < py ? py - y : y > py + ph ? y - (py + ph) : 0;
    rowFall[y] = falloff(beyond, rangeY, FALLOFF.y.amp);
    rowOut[y] =
      beyond <= 0
        ? 0
        : (1 - Math.cos(Math.PI * Math.min(1, beyond / (canvasH * FLATTEN_RANGE)))) / 2;
  }

  // Per-column horizontal mix, falloff and flattening weight, likewise
  // resolved once.
  const colT = new Float64Array(canvasW);
  const colFall = new Float64Array(canvasW);
  const colFlat = new Float64Array(canvasW);
  const flatRange = canvasW * FLATTEN_RANGE;

  for (let x = 0; x < canvasW; x += 1) {
    // Clamped, not extrapolated. Beyond the frame the lateral ramp has no
    // more information in it, and letting it run on past either end pulls the
    // far corners towards colours the room never had -- which showed as a
    // faint vertical cast down the left edge.
    colT[x] = Math.min(1, Math.max(0, (x + 0.5 - xL) / span));

    const beyond = x < px ? px - x : x > px + pw ? x - (px + pw) : 0;
    colFall[x] = falloff(beyond, rangeX, FALLOFF.x.amp);
    // 0 at the photograph's edge, 1 once well clear of it.
    colFlat[x] = beyond <= 0 ? 0 : (1 - Math.cos(Math.PI * Math.min(1, beyond / flatRange))) / 2;
  }

  // The figure's own pool of shadow on the floor. Centred under its feet,
  // which is the bottom of the photograph, not the bottom of the plate.
  const groundX = px + pw / 2;
  const groundY = py + ph * (1 + GROUND.dropY);
  const groundRX = Math.max(1, canvasW * GROUND.rx);
  const groundRY = Math.max(1, canvasH * GROUND.ry);

  for (let y = 0; y < canvasH; y += 1) {
    const fy = rowFall[y];
    const dy = (y + 0.5 - groundY) / groundRY;
    for (let x = 0; x < canvasW; x += 1) {
      const t = colT[x];
      const g = colFlat[x];

      const dx = (x + 0.5 - groundX) / groundRX;
      const r = Math.sqrt(dx * dx + dy * dy);
      //
      // Gated by how far outside the photograph this pixel is, so the pool is
      // exactly 1 at the join. The photograph already contains its own
      // shadow; this only continues it outward, and a pool that dimmed the
      // field at the boundary would put a step back where there was none.
      const outside = Math.max(colFlat[x], rowOut[y]);
      const pool = r >= 1 ? 0 : (1 + Math.cos(Math.PI * r)) / 2;
      const shade = 1 - GROUND.amp * pool * outside;

      const k = fy * colFall[x] * shade;
      const o = (y * canvasW + x) * 3;
      for (let c = 0; c < 3; c += 1) {
        const measured = rowL[y * 3 + c] * (1 - t) + rowR[y * 3 + c] * t;
        const flat = flatL[y * 3 + c] * (1 - t) + flatR[y * 3 + c] * t;
        field[o + c] = (measured * (1 - g) + flat * g) * k;
      }
    }
  }

  return field;
}

/**
 * Cross-fades the photograph's outer edge into the field beneath it.
 *
 * With the field built to agree with the photograph at the join this is no
 * longer hiding a step -- it is only smoothing out per-pixel disagreement of a
 * value or two. The ramp stays inside the frame's pure-backdrop margin, so it
 * is backdrop fading into backdrop and never touches the figure.
 */
function edgeFeatherMask(width, height, feather) {
  const fx = feather.x;
  const ft = feather.top;
  const fb = feather.bottom;
  const defs = [];

  defs.push('<linearGradient id="h" x1="0" y1="0" x2="1" y2="0">');
  if (fx > 0) {
    defs.push('<stop offset="0" stop-color="#fff" stop-opacity="0"/>');
    defs.push('<stop offset="' + fx + '" stop-color="#fff" stop-opacity="1"/>');
    defs.push('<stop offset="' + (1 - fx) + '" stop-color="#fff" stop-opacity="1"/>');
    defs.push('<stop offset="1" stop-color="#fff" stop-opacity="0"/>');
  } else {
    defs.push('<stop offset="0" stop-color="#fff" stop-opacity="1"/>');
    defs.push('<stop offset="1" stop-color="#fff" stop-opacity="1"/>');
  }
  defs.push('</linearGradient>');

  defs.push('<linearGradient id="v" x1="0" y1="0" x2="0" y2="1">');
  defs.push('<stop offset="0" stop-color="#fff" stop-opacity="' + (ft > 0 ? 0 : 1) + '"/>');
  if (ft > 0) defs.push('<stop offset="' + ft + '" stop-color="#fff" stop-opacity="1"/>');
  if (fb > 0) defs.push('<stop offset="' + (1 - fb) + '" stop-color="#fff" stop-opacity="1"/>');
  defs.push('<stop offset="1" stop-color="#fff" stop-opacity="' + (fb > 0 ? 0 : 1) + '"/>');
  defs.push('</linearGradient>');

  return Buffer.from(
    [
      '<svg width="' + width + '" height="' + height + '">',
      '<defs>',
      ...defs,
      '<mask id="m">',
      '<rect width="' + width + '" height="' + height + '" fill="url(#v)"/>',
      '</mask>',
      '</defs>',
      '<rect width="' + width + '" height="' + height + '" fill="url(#h)" mask="url(#m)"/>',
      '</svg>',
    ].join(''),
  );
}

/**
 * A soft hand-off at the foot of the plate, applied as alpha so the page's own
 * background shows through rather than a painted band being added.
 */
function bottomFadeMask(width, height) {
  const fadeStart = (Math.round(height * 0.88) / height).toFixed(3);
  return Buffer.from(
    [
      '<svg width="' + width + '" height="' + height + '">',
      '<defs>',
      '<linearGradient id="f" x1="0" y1="0" x2="0" y2="1">',
      '<stop offset="' + fadeStart + '" stop-color="#fff" stop-opacity="1"/>',
      '<stop offset="1" stop-color="#fff" stop-opacity="0"/>',
      '</linearGradient>',
      '</defs>',
      '<rect width="' + width + '" height="' + height + '" fill="url(#f)"/>',
      '</svg>',
    ].join(''),
  );
}

async function buildPlate(plate, light) {
  const sourcePath = path.join(SOURCE_DIR, SOURCE);
  const meta = await sharp(sourcePath).rotate().metadata();
  const masterRatio = meta.width / meta.height;

  const results = [];

  for (const width of plate.widths) {
    const canvasW = width;
    const canvasH = Math.round(width / plate.aspect);

    // Two ways to place the photograph.
    //
    // `fullWidth` lays it in at the plate's full width: nothing is cropped and
    // nothing is invented at the sides, which is what a phone gets. Otherwise
    // it takes a share of the plate height and the surround is built around
    // it, which is what a 16:9 desktop needs.
    const photoW = plate.fullWidth ? canvasW : Math.round(canvasH * plate.scale * masterRatio);
    const photoH = Math.round(photoW / masterRatio);

    if (photoW > meta.width || photoH > meta.height) {
      console.warn('  ! ' + plate.id + ' at ' + width + 'px would upscale the master - skipped');
      continue;
    }

    const left = Math.max(0, Math.round((canvasW - photoW) * plate.anchorX));
    const top = Math.max(0, Math.round((canvasH - photoH) * plate.anchorY));
    const geom = { left, top, width: photoW, height: photoH };

    const photo = await sharp(sourcePath)
      .rotate()
      .toColourspace('srgb')
      .resize({ width: photoW, height: photoH, fit: 'fill', kernel: 'lanczos3' })
      .png()
      .toBuffer();

    // Light, then grain. The field carries every bit of structure there is;
    // the grain is neutral and identical everywhere, so it cannot introduce
    // any.
    const field = paintField(canvasW, canvasH, light, geom);
    const sigma = await measureNoise(sourcePath, meta, photoH);
    const grain = await buildGrain(canvasW, canvasH, sigma);

    const backdrop = Buffer.alloc(canvasW * canvasH * 3);
    for (let p = 0; p < canvasW * canvasH; p += 1) {
      const g = grain[p];
      for (let c = 0; c < 3; c += 1) {
        const v = field[p * 3 + c] + g;
        backdrop[p * 3 + c] = v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
      }
    }

    const backdropPng = await sharp(backdrop, {
      raw: { width: canvasW, height: canvasH, channels: 3 },
    })
      .png()
      .toBuffer();

    const sharpLayer = await sharp(photo)
      .ensureAlpha()
      .composite([{ input: edgeFeatherMask(photoW, photoH, plate.feather), blend: 'dest-in' }])
      .png()
      .toBuffer();

    const extended = await sharp(backdropPng)
      .composite([{ input: sharpLayer, left, top }])
      .png()
      .toBuffer();

    const faded = await sharp(extended)
      .ensureAlpha()
      .composite([{ input: bottomFadeMask(canvasW, canvasH), blend: 'dest-in' }])
      .png()
      .toBuffer();

    for (const format of FORMATS) {
      // JPEG has no alpha; it gets the un-faded plate and the page handles the
      // hand-off with a gradient instead. AVIF and WebP carry the fade.
      const input = format.id === 'jpeg' ? extended : faded;
      const outName = plate.id + '-' + width + '.' + format.ext;
      const outPath = path.join(OUTPUT_DIR, outName);

      await sharp(input)[format.id](format.options).toFile(outPath);

      const size = (await stat(outPath)).size;
      results.push({
        format: format.id,
        width: canvasW,
        height: canvasH,
        bytes: size,
        src: PUBLIC_PREFIX + '/' + outName,
      });
    }

    console.log(
      '    ' +
        plate.id +
        '-' +
        width +
        '  canvas ' +
        canvasW +
        'x' +
        canvasH +
        '  photo ' +
        photoW +
        'x' +
        photoH +
        ' (' +
        Math.round((photoW / canvasW) * 100) +
        '% of width, from ' +
        meta.width +
        'x' +
        meta.height +
        ')',
    );
  }

  return {
    id: plate.id,
    aspectRatio: Number(plate.aspect.toFixed(5)),
    anchorX: plate.anchorX,
    anchorY: plate.anchorY,
    variants: results,
  };
}

function manifestEntry(plate) {
  const srcSetFor = (fmt) =>
    plate.variants
      .filter((v) => v.format === fmt)
      .sort((a, b) => a.width - b.width)
      .map((v) => v.src + ' ' + v.width + 'w')
      .join(', ');

  const jpegs = plate.variants.filter((v) => v.format === 'jpeg').sort((a, b) => a.width - b.width);

  return {
    id: plate.id,
    aspectRatio: plate.aspectRatio,
    anchorX: plate.anchorX,
    anchorY: plate.anchorY,
    srcSet: {
      avif: srcSetFor('avif'),
      webp: srcSetFor('webp'),
      jpeg: srcSetFor('jpeg'),
    },
    fallbackSrc: jpegs[Math.floor(jpegs.length / 2)]?.src ?? '',
    smallestSrc: jpegs[0]?.src ?? '',
  };
}

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });

  console.log('Building landing plates from "' + SOURCE + '"...\n');

  // Measured once: the light is a property of the photograph, not of a plate.
  const light = await measureLight(path.join(SOURCE_DIR, SOURCE));

  const plates = [];
  for (const plate of PLATES) {
    const built = await buildPlate(plate, light);
    plates.push(built);

    const avif = built.variants.filter((v) => v.format === 'avif');
    console.log(
      '  ' +
        built.id.padEnd(14) +
        ' ' +
        avif.length +
        ' widths  AVIF ' +
        bytes(Math.min(...avif.map((v) => v.bytes))) +
        ' - ' +
        bytes(Math.max(...avif.map((v) => v.bytes))) +
        '\n',
    );
  }

  const entries = plates.map(manifestEntry);

  const body = [
    '/**',
    ' * AUTO-GENERATED by scripts/image-optimization/generate-hero-plate.mjs',
    ' * Do not edit by hand. Run `npm run hero` to regenerate.',
    ' *',
    ' * The landing studio plates. The wide plate is the photograph with its own',
    ' * studio rebuilt around it from a measurement of the light in its margins',
    ' * plus neutral grain at the amplitude of its own backdrop; the tall plate is',
    ' * the whole photograph, uncropped, with only the floor continued below it.',
    ' */',
    '',
    "import type { HeroPlate } from '../../types/photography';",
    '',
    'export const heroPlates: readonly HeroPlate[] = ' + JSON.stringify(entries, null, 2) + ';',
    '',
    'export const heroPlateWide = heroPlates[0];',
    'export const heroPlateTall = heroPlates[1];',
    '',
  ].join('\n');

  await mkdir(path.dirname(MANIFEST), { recursive: true });
  await writeFile(MANIFEST, body, 'utf8');

  console.log('Manifest -> ' + path.relative(process.cwd(), MANIFEST));
}

await main();
