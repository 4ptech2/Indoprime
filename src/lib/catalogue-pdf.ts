/** The catalogue file. Its address is printed on paper, so it never changes. */
import { statSync } from 'node:fs';
import { megabytes } from './format';

export const pdf = {
  href: '/catalogue/indoprime-bath-linen-catalogue.pdf',
  size: megabytes(statSync('public/catalogue/indoprime-bath-linen-catalogue.pdf').size),
};
