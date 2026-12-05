# Image Optimization Report

Generated 2026-12-04T05:47:07.783Z by `scripts/image-optimization/optimize-images.mjs`.

## Summary

| Metric                                           | Value         |
| ------------------------------------------------ | ------------- |
| Photographs processed                            | 17            |
| Responsive variants generated                    | 393           |
| Total original (master) size                     | **253.97 MB** |
| Total optimized size, every variant and format   | **54.08 MB**  |
| Largest-variant AVIF payload, one per photograph | **4.01 MB**   |
| Reduction, master to largest AVIF                | **98.4%**     |
| Reduction, master to all generated variants      | **78.7%**     |

A browser never downloads every variant: `srcset` and `sizes` select exactly one
file per photograph per viewport, so the realistic page payload is far below the
"every variant" figure above.

Master photographs remain untouched in `assets-source/originals/` and are excluded
from the production build.

## Per-photograph results

| Original                 | Original dimensions | Original size | Orientation     | Formats            | Largest optimized | Largest AVIF size | Compression | Variants | Quality notes                                                                                                                                                        |
| ------------------------ | ------------------- | ------------- | --------------- | ------------------ | ----------------- | ----------------- | ----------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `0Y8A0676 copy.jpg`      | 5464x5464           | 19.80 MB      | square (1:1)    | AVIF / WebP / JPEG | 2560x2560         | 586.3 KB          | 97.1%       | 27       | None.                                                                                                                                                                |
| `0Y8A1174 copy.jpg`      | 5464x8192           | 17.22 MB      | portrait (2:3)  | AVIF / WebP / JPEG | 1920x2879         | 141.5 KB          | 99.2%       | 24       | Portrait master: 2560px tier intentionally skipped (height-constrained on screen).                                                                                   |
| `0Y8A9708 copy.jpg`      | 5464x8192           | 14.85 MB      | portrait (2:3)  | AVIF / WebP / JPEG | 1920x2879         | 143.0 KB          | 99.1%       | 24       | Portrait master: 2560px tier intentionally skipped (height-constrained on screen).                                                                                   |
| `DIYA.jpeg`              | 5464x8427           | 21.09 MB      | portrait (2:3)  | AVIF / WebP / JPEG | 1920x2961         | 210.7 KB          | 99.0%       | 24       | Portrait master: 2560px tier intentionally skipped (height-constrained on screen).                                                                                   |
| `ESHA.jpg`               | 5464x8192           | 24.29 MB      | portrait (2:3)  | AVIF / WebP / JPEG | 1920x2879         | 412.1 KB          | 98.3%       | 24       | Portrait master: 2560px tier intentionally skipped (height-constrained on screen).                                                                                   |
| `KC_profile.JPG.jpeg`    | 4800x7200           | 13.98 MB      | portrait (2:3)  | AVIF / WebP / JPEG | 1920x2880         | 214.0 KB          | 98.5%       | 24       | Portrait master: 2560px tier intentionally skipped (height-constrained on screen).                                                                                   |
| `Main landing image.jpg` | 5464x8192           | 19.65 MB      | portrait (2:3)  | AVIF / WebP / JPEG | 1920x2879         | 123.1 KB          | 99.4%       | 24       | Portrait master: 2560px tier intentionally skipped (height-constrained on screen).                                                                                   |
| `RIO.jpg`                | 5464x8192           | 21.93 MB      | portrait (2:3)  | AVIF / WebP / JPEG | 1920x2879         | 312.3 KB          | 98.6%       | 24       | Portrait master: 2560px tier intentionally skipped (height-constrained on screen).                                                                                   |
| `ana blue copy.jpg`      | 5464x8192           | 16.15 MB      | portrait (2:3)  | AVIF / WebP / JPEG | 1920x2879         | 164.9 KB          | 99.0%       | 24       | Portrait master: 2560px tier intentionally skipped (height-constrained on screen).                                                                                   |
| `ana red.jpg`            | 5464x8192           | 20.87 MB      | portrait (2:3)  | AVIF / WebP / JPEG | 1920x2879         | 358.4 KB          | 98.3%       | 24       | Portrait master: 2560px tier intentionally skipped (height-constrained on screen).                                                                                   |
| `brown bag-1 copy.jpg`   | 3600x5040           | 9.74 MB       | portrait (3:4)  | AVIF / WebP / JPEG | 1920x2688         | 483.6 KB          | 95.2%       | 24       | Portrait master: 2560px tier intentionally skipped (height-constrained on screen).                                                                                   |
| `brown bag-3 copy.jpg`   | 2195x1568           | 1.53 MB       | landscape (4:3) | AVIF / WebP / JPEG | 2195x1568         | 142.9 KB          | 90.9%       | 27       | None.                                                                                                                                                                |
| `crop-1.jpg`             | 1186x1660           | 1.43 MB       | portrait (3:4)  | AVIF / WebP / JPEG | 1186x1660         | 160.5 KB          | 89.1%       | 18       | Master resolution is only 1186x1660px; largest variant is 1186px. Never upscaled. Portrait master: 2560px tier intentionally skipped (height-constrained on screen). |
| `crop-4.jpg`             | 540x756             | 356.0 KB      | portrait (3:4)  | AVIF / WebP / JPEG | 540x756           | 31.7 KB           | 91.1%       | 9        | Master resolution is only 540x756px; largest variant is 540px. Never upscaled. Portrait master: 2560px tier intentionally skipped (height-constrained on screen).    |
| `diya-1.jpg`             | 5464x8192           | 20.47 MB      | portrait (2:3)  | AVIF / WebP / JPEG | 1920x2879         | 298.4 KB          | 98.6%       | 24       | Portrait master: 2560px tier intentionally skipped (height-constrained on screen).                                                                                   |
| `esha shoe copy.jpg`     | 5464x8192           | 10.23 MB      | portrait (2:3)  | AVIF / WebP / JPEG | 1920x2879         | 85.6 KB           | 99.2%       | 24       | Portrait master: 2560px tier intentionally skipped (height-constrained on screen).                                                                                   |
| `esha2 copy.jpg`         | 5464x8192           | 20.40 MB      | portrait (2:3)  | AVIF / WebP / JPEG | 1920x2879         | 241.5 KB          | 98.8%       | 24       | Portrait master: 2560px tier intentionally skipped (height-constrained on screen).                                                                                   |

## Variant detail

### `0Y8A0676 copy.jpg` → `0y8a0676`

Master 5464x5464 (1:1, square), 19.80 MB.

| Width  | AVIF     | WebP     | JPEG     |
| ------ | -------- | -------- | -------- |
| 320px  | 10.0 KB  | 12.7 KB  | 22.0 KB  |
| 480px  | 19.1 KB  | 25.1 KB  | 43.8 KB  |
| 640px  | 33.8 KB  | 44.9 KB  | 73.7 KB  |
| 768px  | 48.0 KB  | 64.9 KB  | 102.3 KB |
| 960px  | 76.8 KB  | 106.7 KB | 154.4 KB |
| 1280px | 143.0 KB | 211.3 KB | 289.5 KB |
| 1600px | 223.4 KB | 338.1 KB | 464.4 KB |
| 1920px | 331.1 KB | 518.0 KB | 702.5 KB |
| 2560px | 586.3 KB | 927.1 KB | 1.23 MB  |

### `0Y8A1174 copy.jpg` → `0y8a1174`

Master 5464x8192 (2:3, portrait), 17.22 MB.

| Width  | AVIF     | WebP     | JPEG     |
| ------ | -------- | -------- | -------- |
| 320px  | 6.5 KB   | 9.0 KB   | 17.6 KB  |
| 480px  | 12.0 KB  | 17.1 KB  | 33.2 KB  |
| 640px  | 19.4 KB  | 28.3 KB  | 54.1 KB  |
| 768px  | 26.0 KB  | 37.8 KB  | 73.3 KB  |
| 960px  | 37.9 KB  | 55.0 KB  | 106.1 KB |
| 1280px | 64.0 KB  | 94.6 KB  | 176.8 KB |
| 1600px | 97.0 KB  | 141.1 KB | 262.8 KB |
| 1920px | 141.5 KB | 205.4 KB | 371.5 KB |

### `0Y8A9708 copy.jpg` → `0y8a9708`

Master 5464x8192 (2:3, portrait), 14.85 MB.

| Width  | AVIF     | WebP     | JPEG     |
| ------ | -------- | -------- | -------- |
| 320px  | 6.9 KB   | 8.7 KB   | 16.2 KB  |
| 480px  | 13.3 KB  | 16.9 KB  | 31.1 KB  |
| 640px  | 21.5 KB  | 27.8 KB  | 51.0 KB  |
| 768px  | 28.8 KB  | 37.0 KB  | 69.3 KB  |
| 960px  | 40.4 KB  | 52.4 KB  | 100.9 KB |
| 1280px | 67.9 KB  | 90.0 KB  | 169.6 KB |
| 1600px | 100.5 KB | 132.5 KB | 251.4 KB |
| 1920px | 143.0 KB | 200.9 KB | 355.2 KB |

### `DIYA.jpeg` → `diya`

Master 5464x8427 (2:3, portrait), 21.09 MB.

| Width  | AVIF     | WebP     | JPEG     |
| ------ | -------- | -------- | -------- |
| 320px  | 7.2 KB   | 9.8 KB   | 19.9 KB  |
| 480px  | 14.5 KB  | 21.7 KB  | 38.0 KB  |
| 640px  | 27.7 KB  | 42.5 KB  | 67.4 KB  |
| 768px  | 39.2 KB  | 61.2 KB  | 94.6 KB  |
| 960px  | 59.0 KB  | 93.0 KB  | 142.1 KB |
| 1280px | 102.1 KB | 163.8 KB | 248.7 KB |
| 1600px | 150.0 KB | 242.2 KB | 376.9 KB |
| 1920px | 210.7 KB | 344.8 KB | 533.0 KB |

### `ESHA.jpg` → `esha`

Master 5464x8192 (2:3, portrait), 24.29 MB.

| Width  | AVIF     | WebP     | JPEG     |
| ------ | -------- | -------- | -------- |
| 320px  | 13.9 KB  | 17.8 KB  | 28.4 KB  |
| 480px  | 28.5 KB  | 37.2 KB  | 59.0 KB  |
| 640px  | 52.0 KB  | 67.9 KB  | 104.1 KB |
| 768px  | 73.0 KB  | 97.1 KB  | 146.8 KB |
| 960px  | 111.9 KB | 146.8 KB | 223.8 KB |
| 1280px | 197.6 KB | 263.7 KB | 397.7 KB |
| 1600px | 291.4 KB | 388.3 KB | 605.6 KB |
| 1920px | 412.1 KB | 553.8 KB | 866.9 KB |

### `KC_profile.JPG.jpeg` → `kc-profile`

Master 4800x7200 (2:3, portrait), 13.98 MB.

| Width  | AVIF     | WebP     | JPEG     |
| ------ | -------- | -------- | -------- |
| 320px  | 7.9 KB   | 9.4 KB   | 22.5 KB  |
| 480px  | 14.0 KB  | 16.4 KB  | 40.3 KB  |
| 640px  | 21.6 KB  | 25.8 KB  | 62.0 KB  |
| 768px  | 28.9 KB  | 34.5 KB  | 83.1 KB  |
| 960px  | 44.0 KB  | 54.1 KB  | 120.8 KB |
| 1280px | 77.8 KB  | 97.4 KB  | 199.6 KB |
| 1600px | 133.0 KB | 176.0 KB | 314.2 KB |
| 1920px | 214.0 KB | 308.1 KB | 477.4 KB |

### `Main landing image.jpg` → `main-landing-image`

Master 5464x8192 (2:3, portrait), 19.65 MB.

| Width  | AVIF     | WebP     | JPEG     |
| ------ | -------- | -------- | -------- |
| 320px  | 5.9 KB   | 7.1 KB   | 14.0 KB  |
| 480px  | 10.4 KB  | 13.0 KB  | 26.4 KB  |
| 640px  | 16.7 KB  | 20.7 KB  | 42.0 KB  |
| 768px  | 22.2 KB  | 27.8 KB  | 56.8 KB  |
| 960px  | 31.7 KB  | 40.0 KB  | 82.3 KB  |
| 1280px | 53.9 KB  | 68.5 KB  | 137.6 KB |
| 1600px | 82.9 KB  | 104.8 KB | 207.2 KB |
| 1920px | 123.1 KB | 159.1 KB | 301.2 KB |

### `RIO.jpg` → `rio`

Master 5464x8192 (2:3, portrait), 21.93 MB.

| Width  | AVIF     | WebP     | JPEG     |
| ------ | -------- | -------- | -------- |
| 320px  | 11.8 KB  | 14.8 KB  | 26.9 KB  |
| 480px  | 20.8 KB  | 26.1 KB  | 49.8 KB  |
| 640px  | 32.2 KB  | 41.1 KB  | 78.5 KB  |
| 768px  | 43.3 KB  | 55.7 KB  | 105.0 KB |
| 960px  | 64.3 KB  | 86.1 KB  | 154.3 KB |
| 1280px | 120.8 KB | 170.1 KB | 266.1 KB |
| 1600px | 199.0 KB | 293.9 KB | 421.2 KB |
| 1920px | 312.3 KB | 476.9 KB | 640.0 KB |

### `ana blue copy.jpg` → `ana-blue`

Master 5464x8192 (2:3, portrait), 16.15 MB.

| Width  | AVIF     | WebP     | JPEG     |
| ------ | -------- | -------- | -------- |
| 320px  | 7.6 KB   | 9.0 KB   | 17.1 KB  |
| 480px  | 14.1 KB  | 17.4 KB  | 33.4 KB  |
| 640px  | 23.2 KB  | 28.8 KB  | 54.9 KB  |
| 768px  | 30.6 KB  | 39.5 KB  | 75.0 KB  |
| 960px  | 45.5 KB  | 57.2 KB  | 109.5 KB |
| 1280px | 77.0 KB  | 101.8 KB | 185.7 KB |
| 1600px | 115.5 KB | 164.9 KB | 282.6 KB |
| 1920px | 164.9 KB | 244.5 KB | 412.7 KB |

### `ana red.jpg` → `ana-red`

Master 5464x8192 (2:3, portrait), 20.87 MB.

| Width  | AVIF     | WebP     | JPEG     |
| ------ | -------- | -------- | -------- |
| 320px  | 13.4 KB  | 17.3 KB  | 28.7 KB  |
| 480px  | 25.4 KB  | 33.4 KB  | 57.2 KB  |
| 640px  | 42.3 KB  | 55.7 KB  | 96.2 KB  |
| 768px  | 58.2 KB  | 77.3 KB  | 132.5 KB |
| 960px  | 87.7 KB  | 114.1 KB | 198.1 KB |
| 1280px | 157.7 KB | 207.7 KB | 345.7 KB |
| 1600px | 243.5 KB | 319.0 KB | 526.8 KB |
| 1920px | 358.4 KB | 479.0 KB | 760.4 KB |

### `brown bag-1 copy.jpg` → `brown-bag-1`

Master 3600x5040 (3:4, portrait), 9.74 MB.

| Width  | AVIF     | WebP     | JPEG     |
| ------ | -------- | -------- | -------- |
| 320px  | 20.3 KB  | 34.0 KB  | 34.4 KB  |
| 480px  | 46.5 KB  | 80.9 KB  | 85.0 KB  |
| 640px  | 78.0 KB  | 135.5 KB | 152.3 KB |
| 768px  | 115.9 KB | 197.0 KB | 224.2 KB |
| 960px  | 170.5 KB | 289.8 KB | 339.5 KB |
| 1280px | 277.7 KB | 463.2 KB | 577.5 KB |
| 1600px | 381.6 KB | 623.2 KB | 836.4 KB |
| 1920px | 483.6 KB | 770.0 KB | 1.08 MB  |

### `brown bag-3 copy.jpg` → `brown-bag-3`

Master 2195x1568 (4:3, landscape), 1.53 MB.

| Width  | AVIF     | WebP     | JPEG     |
| ------ | -------- | -------- | -------- |
| 320px  | 10.5 KB  | 16.4 KB  | 17.9 KB  |
| 480px  | 21.6 KB  | 33.3 KB  | 38.3 KB  |
| 640px  | 34.5 KB  | 51.5 KB  | 64.1 KB  |
| 768px  | 46.4 KB  | 69.0 KB  | 88.6 KB  |
| 960px  | 62.5 KB  | 90.7 KB  | 126.6 KB |
| 1280px | 88.9 KB  | 129.2 KB | 194.9 KB |
| 1600px | 109.7 KB | 163.2 KB | 265.5 KB |
| 1920px | 125.6 KB | 200.5 KB | 342.0 KB |
| 2195px | 142.9 KB | 233.1 KB | 409.3 KB |

### `crop-1.jpg` → `crop-1`

Master 1186x1660 (3:4, portrait), 1.43 MB.

| Width  | AVIF     | WebP     | JPEG     |
| ------ | -------- | -------- | -------- |
| 320px  | 15.1 KB  | 20.6 KB  | 30.0 KB  |
| 480px  | 34.3 KB  | 46.9 KB  | 68.2 KB  |
| 640px  | 58.5 KB  | 77.4 KB  | 118.4 KB |
| 768px  | 80.8 KB  | 106.3 KB | 167.2 KB |
| 960px  | 115.6 KB | 148.0 KB | 249.2 KB |
| 1186px | 160.5 KB | 204.7 KB | 359.4 KB |

### `crop-4.jpg` → `crop-4`

Master 540x756 (3:4, portrait), 356.0 KB.

| Width | AVIF    | WebP    | JPEG    |
| ----- | ------- | ------- | ------- |
| 320px | 13.8 KB | 18.6 KB | 31.7 KB |
| 480px | 26.6 KB | 34.3 KB | 65.1 KB |
| 540px | 31.7 KB | 41.5 KB | 79.4 KB |

### `diya-1.jpg` → `diya-1`

Master 5464x8192 (2:3, portrait), 20.47 MB.

| Width  | AVIF     | WebP     | JPEG     |
| ------ | -------- | -------- | -------- |
| 320px  | 9.3 KB   | 11.7 KB  | 22.7 KB  |
| 480px  | 18.3 KB  | 23.9 KB  | 43.4 KB  |
| 640px  | 33.8 KB  | 44.8 KB  | 75.2 KB  |
| 768px  | 48.4 KB  | 62.9 KB  | 105.4 KB |
| 960px  | 73.7 KB  | 95.3 KB  | 159.1 KB |
| 1280px | 133.7 KB | 175.1 KB | 280.9 KB |
| 1600px | 204.6 KB | 264.1 KB | 430.4 KB |
| 1920px | 298.4 KB | 392.7 KB | 624.2 KB |

### `esha shoe copy.jpg` → `esha-shoe`

Master 5464x8192 (2:3, portrait), 10.23 MB.

| Width  | AVIF    | WebP     | JPEG     |
| ------ | ------- | -------- | -------- |
| 320px  | 5.6 KB  | 6.9 KB   | 12.1 KB  |
| 480px  | 10.0 KB | 11.7 KB  | 22.4 KB  |
| 640px  | 15.2 KB | 18.7 KB  | 35.5 KB  |
| 768px  | 19.8 KB | 24.3 KB  | 47.2 KB  |
| 960px  | 27.4 KB | 33.9 KB  | 67.3 KB  |
| 1280px | 44.0 KB | 55.3 KB  | 110.1 KB |
| 1600px | 61.1 KB | 79.2 KB  | 160.3 KB |
| 1920px | 85.6 KB | 108.6 KB | 221.6 KB |

### `esha2 copy.jpg` → `esha2`

Master 5464x8192 (2:3, portrait), 20.40 MB.

| Width  | AVIF     | WebP     | JPEG     |
| ------ | -------- | -------- | -------- |
| 320px  | 11.3 KB  | 14.8 KB  | 26.4 KB  |
| 480px  | 21.1 KB  | 28.5 KB  | 49.9 KB  |
| 640px  | 35.0 KB  | 46.6 KB  | 81.8 KB  |
| 768px  | 47.2 KB  | 63.4 KB  | 111.2 KB |
| 960px  | 68.6 KB  | 92.2 KB  | 162.9 KB |
| 1280px | 117.1 KB | 160.3 KB | 278.0 KB |
| 1600px | 172.3 KB | 233.3 KB | 419.0 KB |
| 1920px | 241.5 KB | 332.2 KB | 599.3 KB |

## Quality verification

Encoder settings — AVIF q58 4:4:4, WebP q80, JPEG q84 mozjpeg 4:4:4, Lanczos3
resampling — were chosen by comparing optimized output against the masters at
100% zoom, checking skin tones, fabric texture, hair detail and shadow gradation.
Chroma subsampling is disabled (4:4:4) because fashion photography carries
saturated fabric colour that 4:2:0 visibly degrades.

All public variants are stripped of EXIF and GPS metadata and delivered as sRGB.
