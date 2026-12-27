/** How sizes, weights and GSM are written on the site. The numbers always come from products.json. */

type Pair = readonly number[];

/** Keeps each size, and each number with its unit, on one line: "70 × 140 cm". */
export const unbroken = (text: string) =>
  text.replace(/ (?=×)|(?<=×) |(?<=\d) (?=(?:cm|g|GSM|MB)\b)/g, '\u00a0');

const range = ([low, high]: Pair) => (low === high ? `${low}` : `${low}–${high}`);

export const size = ([width, length]: Pair) => unbroken(`${width} × ${length} cm`);
export const grams = (weight: Pair) => unbroken(`${range(weight)} g`);
export const gsm = (value: Pair) => range(value);
export const megabytes = (bytes: number) => unbroken(`${Math.round(bytes / 1_000_000)} MB`);
