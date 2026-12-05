#!/usr/bin/env node
/** Prints the figures quoted in the documentation, straight from the manifest. */
import { readFile } from 'node:fs/promises';

const source = await readFile(
  new URL('../src/data/generated/image-manifest.ts', import.meta.url),
  'utf8',
);
const json = source.slice(source.indexOf('= [') + 2, source.lastIndexOf('];') + 1);
const images = JSON.parse(json);

const sum = (fn) => images.reduce((total, image) => total + fn(image), 0);
const original = sum((i) => i.bytes.original);
const optimized = sum((i) => i.bytes.optimizedTotal);
const avif = sum((i) => i.bytes.largestAvif);
const variants = sum((i) => i.widths.length * 3);
const mb = (n) => (n / 1048576).toFixed(2);

console.log(
  JSON.stringify(
    {
      photographs: images.length,
      variants,
      originalMB: mb(original),
      optimizedMB: mb(optimized),
      largestAvifMB: mb(avif),
      reductionToAvif: `${((1 - avif / original) * 100).toFixed(1)}%`,
      reductionToAllVariants: `${((1 - optimized / original) * 100).toFixed(1)}%`,
      orientations: images.reduce(
        (acc, i) => ({ ...acc, [i.orientation]: (acc[i.orientation] ?? 0) + 1 }),
        {},
      ),
    },
    null,
    2,
  ),
);
