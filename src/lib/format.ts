/** How sizes, weights and GSM are written on the site. The numbers always come from products.json. */

type Pair = readonly number[];

/** Keeps each size, each number with its unit, and each part of the address on one line: "70 × 140 cm", "Sector 11". */
export const unbroken = (text: string) =>
  text.replace(/ (?=×)|(?<=×) |(?<=\d) (?=(?:cm|in|g|GSM|MB|days)\b)|(?<=\b(?:Plot|Plot No\.|Sector|Maharashtra)) (?=No\.|\d)/g, '\u00a0');

/** Cuts a text up so that every second piece has to stay on one line: "45–60", which could break after the dash, or "yarn-dyed". */
export const pieces = (text: string) => unbroken(text).split(/(\d+–\d+|\p{L}+(?:-\p{L}+)+)/u);

const range = ([low, high]: Pair) => (low === high ? `${low}` : `${low}–${high}`);

export const size = ([width, length]: Pair) => unbroken(`${width} × ${length} cm`);
/** The catalogue gives inches to one decimal: "27.6 × 55.1". */
export const inches = ([width, length]: Pair) => unbroken(`${width!.toFixed(1)} × ${length!.toFixed(1)}`);
export const grams = (weight: Pair) => unbroken(`${range(weight)} g`);
export const gsm = (value: Pair) => range(value);
export const megabytes = (bytes: number) => unbroken(`${Math.round(bytes / 1_000_000)} MB`);
