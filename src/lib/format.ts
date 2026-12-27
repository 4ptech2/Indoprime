/** How sizes, weights and GSM are written on the site. The numbers always come from products.json. */

type Pair = readonly number[];

/** Keeps each size, and each number with its unit, on one line: "70 × 140 cm". */
export const unbroken = (text: string) =>
  text.replace(/ (?=×)|(?<=×) |(?<=\d) (?=(?:cm|in|g|GSM|MB|days)\b)/g, '\u00a0');

const range = ([low, high]: Pair) => (low === high ? `${low}` : `${low}–${high}`);

export const size = ([width, length]: Pair) => unbroken(`${width} × ${length} cm`);
/** The catalogue gives inches to one decimal: "27.6 × 55.1". */
export const inches = ([width, length]: Pair) => unbroken(`${width!.toFixed(1)} × ${length!.toFixed(1)}`);
export const grams = (weight: Pair) => unbroken(`${range(weight)} g`);
export const gsm = (value: Pair) => range(value);
export const megabytes = (bytes: number) => unbroken(`${Math.round(bytes / 1_000_000)} MB`);
