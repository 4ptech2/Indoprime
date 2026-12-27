/**
 * The words of the nine towel pages (docs/BRIEF.md, sections 7.4, 9 and 11).
 * A test compares every number in them with products.json.
 */
export interface TowelPage {
  title: string;
  description: string;
  lead: string;
  note: string;
  /** What the picture shows, for people who can't see it. */
  alt: string;
  /** Related towel pages, by the last part of their address. */
  goesWith: string[];
}

export const towelPages: Record<string, TowelPage> = {
  'white-bath-towels': {
    title: 'White hotel bath towels, 320 to 800 g | Indoprime',
    description:
      'Ten white bath towels from 65 × 130 to 75 × 150 cm, 325 to 710 GSM, with rib, diamond, herringbone and other woven borders. Quoted FOB or CIF.',
    lead: 'Ten towels from 320 to 800 g, for guest rooms, bathrooms and professional hospitality use.',
    note: 'Need something in between? Share your intended application, preferred feel and order volume, and we can discuss a suitable configuration.',
    alt: 'Folded white bath towels with three-line borders and a rolled towel on top',
    goesWith: ['bath-sheets', 'hand-towels', 'bathmats'],
  },
  'bath-sheets': {
    title: 'Hotel bath sheets, 90 × 180 cm | Indoprime',
    description:
      'White terry bath sheets, 90 × 180 cm, 350 to 495 GSM, 565 to 800 g, with a four-line border. Made to order in India, quoted FOB or CIF.',
    lead: 'A 90 × 180 cm sheet, from 565 to 800 g, with a four-line border.',
    note: 'Combed or carded cotton, logo embroidery and custom wash-care labels are also available.',
    alt: 'Three folded white bath sheets with four-line borders and a sprig of eucalyptus',
    goesWith: ['white-bath-towels', 'pool-towels'],
  },
  'hand-towels': {
    title: 'Hotel hand towels, 70 to 175 g | Indoprime',
    description:
      'White hand towels from 33 × 50 to 50 × 100 cm, 350 to 625 GSM, with rib, cross, three-line or Greek key borders. Samples sent at cost.',
    lead: 'Five sizes and weights from 33 × 50 to 50 × 100 cm, to complete the guest-room set.',
    note: 'Other weights and sizes can be made to order.',
    alt: 'White hand towel with a rib border on a brass rail, with folded hand towels below',
    goesWith: ['white-bath-towels', 'face-towels'],
  },
  'face-towels': {
    title: 'Face towels and washcloths for hotels | Indoprime',
    description:
      'White face towels from 26 × 26 to 31 × 31 cm, 400 to 625 GSM, with a plain hem. Made to order in India for hotel suppliers.',
    lead: 'Four small squares from 26 × 26 to 31 × 31 cm, 400 to 625 GSM, with a plain hem.',
    note: 'Other weights and sizes can be made to order.',
    alt: 'Rolled and folded white face towels with eucalyptus, a bottle and a candle',
    goesWith: ['hand-towels', 'bathmats'],
  },
  bathmats: {
    title: 'Hotel bathmats in 300 g terry | Indoprime',
    description:
      'White terry bathmats, 50 × 70 and 51 × 76 cm, 300 g each, plain or with a Greek key design. Made to order, quoted FOB or CIF.',
    lead: 'Two thick terry mats of 300 g: one with a Greek key design, one plain.',
    note: 'Available in colours matched to a Pantone number and with your logo, subject to product specifications.',
    alt: 'White bathmat with a raised Greek key frame on a stone floor',
    goesWith: ['white-bath-towels', 'hand-towels'],
  },
  'pool-towels': {
    title: 'Striped pool towels, 500 to 800 g | Indoprime',
    description:
      'Pool towels, 70 × 140 and 90 × 180 cm, in five stripe designs. Stripe colours can be customised, subject to product specifications.',
    lead: 'Striped towels from 500 to 800 g, in two sizes.',
    note: 'Stripe colours can be customised, subject to product specifications.',
    alt: 'Rolled and folded navy and white striped towels beside a pool',
    goesWith: ['bath-sheets', 'coloured-towels'],
  },
  'gym-towels': {
    title: 'Gym towels, 34 × 90 cm | Indoprime',
    description:
      'A narrow 34 × 90 cm gym towel, 380 GSM, 116 g, with the border of your choice and your logo. Made to order in India.',
    lead: 'A narrow towel that drapes over a bench or a shoulder.',
    note: 'Choose the border, and add your logo if you want it.',
    alt: 'Folded and rolled gym towels on a bench with a dumbbell and a water bottle',
    goesWith: ['coloured-towels', 'dark-salon-and-spa-towels'],
  },
  'dark-salon-and-spa-towels': {
    title: 'Dark salon and spa towels | Indoprime',
    description:
      'Black and dark towels for salons and spas, 40 × 60 to 70 × 140 cm, 100 to 480 g, with a tone-on-tone rib border. Samples sent at cost.',
    lead: 'Black and dark towels for places where white is not the practical choice.',
    note: 'A tone-on-tone rib border keeps the look plain. Ask us about colour fastness for your wash process.',
    alt: 'Stack of black towels with a tone-on-tone rib border',
    goesWith: ['coloured-towels', 'face-towels'],
  },
  'coloured-towels': {
    title: 'Coloured towels matched to Pantone | Indoprime',
    description:
      'Coloured terry towels in five sizes from 25 × 40 to 70 × 140 cm, matched to a Pantone number, with the border you choose.',
    lead: 'Five sizes from 25 × 40 to 70 × 140 cm, in the colour you name.',
    note: 'Colour, by Pantone number, and border as per your preference.',
    alt: 'Stack of coloured towels with three-line borders',
    goesWith: ['pool-towels', 'dark-salon-and-spa-towels'],
  },
};
