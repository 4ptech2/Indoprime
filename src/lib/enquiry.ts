/** What the enquiry form asks for. The page and the handler on the server share these rules. */
import type { Choice } from './enquiry-list';

export const WANTS = {
  quotation: 'a quotation',
  samples: 'samples at cost',
  both: 'a quotation and samples at cost',
};
export type Want = keyof typeof WANTS;

/** The details a buyer may give but doesn't have to, in the order of the form. */
export const DETAILS = {
  phone: 'Phone or WhatsApp',
  colour: 'Colour or Pantone number',
  branding: 'Logo and labels',
  packing: 'Packing',
  port: 'Destination port',
  delivery: 'Delivery window',
  currency: 'Currency',
  terms: 'Terms',
};
export type Detail = keyof typeof DETAILS;

/** The most letters each field takes. */
export const LIMITS = { message: 3000, name: 80, company: 120, email: 254, country: 60, detail: 200, quantity: 40 };

export type Enquiry = Record<'message' | 'name' | 'company' | 'email' | 'country' | Detail, string> & {
  wants: Want;
  items: Choice[];
};

export const ERRORS = {
  message: 'Choose a towel, or tell us what you need.',
  name: 'Enter your name.',
  company: 'Enter your company.',
  email: 'Enter an email address we can reply to.',
  country: 'Enter your country.',
};
export type Needed = keyof typeof ERRORS;

/** The fields that still need something, in the order of the form. */
export function problems(enquiry: Pick<Enquiry, Needed | 'items'>): Needed[] {
  const short = (field: Needed) => enquiry[field].trim().length < 2;
  const wrong: Record<Needed, boolean> = {
    message: short('message') && enquiry.items.length === 0,
    name: short('name'),
    company: short('company'),
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(enquiry.email.trim()),
    country: short('country'),
  };
  return (Object.keys(ERRORS) as Needed[]).filter((field) => wrong[field]);
}
