/** Every towel in the catalogue, by its id. */
import { types } from '../data/products.json';

export const towels = new Map(types.flatMap((type) => type.items.map((item) => [item.id, item] as const)));

export type Towel = (typeof types)[number]['items'][number];
