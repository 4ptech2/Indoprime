/** The towels a buyer has chosen. They stay in the buyer's own browser until the enquiry is sent. */
import { grams, size } from './format';
import { towels } from './range';

const KEY = 'indoprime-enquiry-v1';
const LIMIT = 40;

export interface Choice {
  id: string;
  quantity: string;
}

/** Set only when the browser won't save. The list then lasts as long as the open page. */
let unsaved: Choice[] | null = null;
const listeners = new Set<() => void>();

/** Turns whatever was saved into a safe list: known towels, each once, at most 40. */
export function clean(saved: unknown, known: { has(id: string): boolean } = towels): Choice[] {
  const list: Choice[] = [];
  for (const entry of Array.isArray(saved) ? saved : []) {
    const id = entry?.id;
    if (typeof id !== 'string' || !known.has(id) || list.some((choice) => choice.id === id)) continue;
    list.push({ id, quantity: typeof entry.quantity === 'string' ? entry.quantity : '' });
    if (list.length === LIMIT) break;
  }
  return list;
}

export function chosen(): Choice[] {
  if (unsaved) return unsaved;
  try {
    return clean(JSON.parse(localStorage.getItem(KEY) ?? '[]'));
  } catch {
    return []; // storage is blocked, or what was saved can't be read
  }
}

function save(list: Choice[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
    unsaved = null;
  } catch {
    unsaved = list;
  }
  tell();
}

export function add(id: string) {
  const list = chosen();
  if (!towels.has(id) || list.length >= LIMIT || list.some((choice) => choice.id === id)) return;
  save([...list, { id, quantity: '' }]);
}

export function remove(id: string) {
  save(chosen().filter((choice) => choice.id !== id));
}

/** Keeps what the buyer typed as the quantity, in the buyer's own words: "5,000" or "2 cartons". */
export function setQuantity(id: string, quantity: string) {
  save(chosen().map((choice) => (choice.id === id ? { id, quantity } : choice)));
}

/** Empties the list once the enquiry has been sent. */
export const clear = () => save([]);

const tell = () => listeners.forEach((listener) => listener());

/** Calls the listener after every change. Returns a function that stops it. */
export function onChange(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** The full catalogue line, such as "Bath towel, 72 × 145 cm, 480 GSM, 500 g, diamond border". */
export const label = (id: string) => towels.get(id)?.label ?? '';

/** What a screen reader says after a towel was added or removed. */
export function spoken(id: string, what: 'added' | 'removed') {
  const towel = towels.get(id);
  if (!towel) return '';
  const { length } = chosen();
  const count = length === 0 ? 'No towels' : length === 1 ? '1 towel' : `${length} towels`;
  return `${towel.name}, ${size(towel.cm)}, ${grams(towel.weight_g)}, ${what}. ${count} in your enquiry.`;
}
