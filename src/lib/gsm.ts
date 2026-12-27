/** The GSM check: from size and weight to GSM, and back (docs/BRIEF.md, section 8.5). */
import { grams, size, unbroken } from './format';
import { towels } from './range';

const SHORTEST = 20;
const LONGEST = 200;
const heaviest = Math.max(...[...towels.values()].flatMap((towel) => towel.weight_g));

const to5 = (value: number) => Math.round(value / 5) * 5;
const squareMetres = (width: number, length: number) => (width / 100) * (length / 100);

/** Grams per square metre, to the nearest 5. */
export const gsmOf = (width: number, length: number, weight: number) => to5(weight / squareMetres(width, length));

/** What one towel weighs: to the nearest 5 g from 200 g up, and to the gram below that. */
export function gramsOf(width: number, length: number, gsm: number) {
  const weight = gsm * squareMetres(width, length);
  return weight >= 200 ? to5(weight) : Math.round(weight);
}

/** Reads "72", "72.5", "72,5" and "1,000". Anything else is not a number. */
export function toNumber(typed: string) {
  const text = typed.trim().replace(/,(?=\d{3}$)/, '').replace(',', '.');
  return /^\d+(\.\d+)?$/.test(text) ? Number(text) : NaN;
}

export type Wanted = 'gsm' | 'weight';

export interface Answer {
  /** "480 GSM" or "505 g". Missing as long as a number is missing or out of range. */
  figure?: string;
  /** What the figure was worked out from. */
  basis?: string;
  note?: string;
  /** What the visitor still has to type, and in which fields. */
  problem?: string;
  wrong: ('width' | 'length' | 'given')[];
}

/** `given` is the piece weight when the GSM is wanted, and the GSM when the weight is wanted. */
export function check(wanted: Wanted, width: string, length: string, given: string): Answer {
  const [w, l, value] = [width, length, given].map(toNumber) as [number, number, number];
  const fits = (side: number) => side >= SHORTEST && side <= LONGEST;
  if (!fits(w) || !fits(l)) {
    return {
      problem: unbroken(`Enter a width and a length from ${SHORTEST} to ${LONGEST} cm.`),
      wrong: [...(fits(w) ? [] : ['width' as const]), ...(fits(l) ? [] : ['length' as const])],
    };
  }
  if (!(value > 0)) {
    return { problem: wanted === 'gsm' ? 'Enter a piece weight in grams.' : 'Enter a GSM figure.', wrong: ['given'] };
  }

  const weight = wanted === 'gsm' ? value : gramsOf(w, l, value);
  const density = unbroken(`${wanted === 'gsm' ? gsmOf(w, l, value) : value} GSM`);
  const heavy = grams([weight, weight]);
  return {
    figure: wanted === 'gsm' ? density : heavy,
    basis: `${size([w, l])}, ${wanted === 'gsm' ? heavy : density}`,
    note: weight > heaviest ? `Our heaviest towel is ${grams([heaviest, heaviest])}.` : undefined,
    wrong: [],
  };
}
