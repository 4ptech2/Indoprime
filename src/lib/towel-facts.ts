/** What the towel pages say about each type, worked out from the catalogue data. */
import borders from '../data/borders.json';
import type { types } from '../data/products.json';
import { unbroken } from './format';
import { gsmOf } from './gsm';

export type TowelType = (typeof types)[number];

const unique = <T>(list: T[]) => [...new Set(list)];

/** The borders that a type's rows use, each once, in the order of the table. */
export const bordersOf = (type: TowelType) =>
  unique(type.items.flatMap((row) => row.border_ids)).map((id) => borders.find((border) => border.id === id)!);

/** "Rib, three-line, cross, Greek key crepe or your choice" */
function finishes(type: TowelType) {
  const names = type.items.flatMap((row) => {
    if (row.detail.includes('cotton')) return []; // these rows describe the yarn, not a border
    if (type.detail_heading === 'Finish' || row.border_ids.length === 0) return [row.detail];
    return row.border_ids.map((id) => borders.find((border) => border.id === id)!.name);
  });
  const inOrder = unique(names).sort((a, b) => Number(a === 'Your choice') - Number(b === 'Your choice'));
  const [first, ...rest] = inOrder;
  const lower = rest.map((name) => (name.startsWith('Greek') ? name : name[0]!.toLowerCase() + name.slice(1)));
  const last = lower.pop();
  return [first, ...lower].join(', ') + (last ? ` or ${last}` : '');
}

/** The key facts at the top of a towel page. The last four are the same for every towel. */
export const facts = (type: TowelType) => [
  { label: / to | and /.test(type.sizes_cm) ? 'Sizes' : 'Size', value: unbroken(`${type.sizes_cm} cm`) },
  { label: 'GSM', value: type.gsm },
  { label: 'Piece weight', value: unbroken(type.weight) },
  { label: type.detail_heading.replace(' and finish', ''), value: finishes(type) },
  { label: 'Colour', value: 'Matched to a Pantone number, subject to product specifications' },
  { label: 'Production', value: unbroken('Generally planned within 45–60 days') },
  { label: 'Terms', value: 'FOB or CIF, in the currency you ask for' },
  {
    label: 'Minimum order',
    value: 'On request. A standard minimum generally applies, with possible flexibility on regular products',
  },
];

/** The line below the table. Where the catalogue starts from the GSM, it says so. */
export function gsmLine(type: TowelType) {
  const fromWeight = type.items.every(
    ({ cm: [width, length], gsm, weight_g }) =>
      String(weight_g.map((weight) => gsmOf(width!, length!, weight))) === String(gsm),
  );
  return [
    fromWeight
      ? 'GSM is calculated from piece weight and size, to the nearest 5.'
      : 'Piece weight is calculated from GSM and size, to the nearest gram.',
    'Sizes and weights are nominal, and tolerances are confirmed with each order.',
  ].join(' ');
}
