/** The filled-in form as text: for WhatsApp, for an email, and for the summary after sending. */
import { contact, whatsapp } from '../data/company.json';
import { DETAILS, WANTS, type Detail, type Enquiry } from './enquiry';
import { label, type Choice } from './enquiry-list';

/** How many towels the links name before they count the rest. */
const NAMED = 12;
/** Mail programs on Windows refuse a longer link without a word. */
const EMAIL_LINK = 1900;
const WHATSAPP_LINK = 4000;

const line = ({ id, quantity }: Choice) => `${label(id)}${quantity.trim() ? `: ${quantity.trim()}` : ''}`;
const details = Object.entries(DETAILS) as [Detail, string][];

export function enquiryText(enquiry: Enquiry, named = enquiry.items.length) {
  const rest = enquiry.items.length - named;
  const place = [enquiry.country, enquiry.port].map((part) => part.trim()).filter(Boolean).join(', ');
  const extra: [string, string][] = [
    ['Name', enquiry.name],
    ['Email', enquiry.email],
    ...details.filter(([key]) => key !== 'port').map(([key, name]): [string, string] => [name, enquiry[key]]),
  ];
  return [
    whatsapp.defaultText,
    ...enquiry.items.slice(0, named).map((item) => `- ${line(item)}`),
    ...(rest > 0 ? [`and ${rest} more`] : []),
    `I would like: ${WANTS[enquiry.wants]}`,
    `Company: ${enquiry.company.trim()}`.trim(),
    `Country and port: ${place}`.trim(),
    ...extra.filter(([, value]) => value.trim()).map(([name, value]) => `${name}: ${value.trim()}`),
    ...(enquiry.message.trim() ? ['', enquiry.message.trim()] : []),
  ].join('\n');
}

export interface Link {
  href: string;
  /** True when the link could not carry the whole text. */
  shortened: boolean;
}

/** The link with as much of the text as it may carry: the message gives way first, then the towels. */
function fit(enquiry: Enquiry, limit: number, most: number, link: (text: string) => string): Link {
  const all = enquiry.items.length;
  const whole = link(enquiryText(enquiry, Math.min(all, most)));
  if (whole.length <= limit) return { href: whole, shortened: all > most };

  const letters = [...enquiry.message.trim()];
  for (const named of [NAMED, 6, 3, 0]) {
    const cut = (count: number) =>
      link(enquiryText({ ...enquiry, message: letters.length ? `${letters.slice(0, count).join('').trimEnd()}…` : '' }, Math.min(all, named)));
    if (cut(0).length > limit) continue;
    // Halving finds the longest beginning of the message that still fits.
    let [fits, tooLong] = [0, letters.length + 1];
    while (tooLong - fits > 1) {
      const middle = (fits + tooLong) >> 1;
      if (cut(middle).length <= limit) fits = middle;
      else tooLong = middle;
    }
    return { href: cut(fits), shortened: true };
  }
  return { href: link(whatsapp.defaultText), shortened: true };
}

export const whatsappEnquiryLink = (enquiry: Enquiry) =>
  fit(enquiry, WHATSAPP_LINK, NAMED, (text) => `https://wa.me/${whatsapp.number}?text=${encodeURIComponent(text)}`);

export function emailLink(enquiry: Enquiry) {
  const from = [enquiry.company, enquiry.country].map((part) => part.trim()).filter(Boolean).join(', ');
  const subject = encodeURIComponent([whatsapp.defaultText, from].filter(Boolean).join(': '));
  const body = (text: string) => encodeURIComponent(text.replaceAll('\n', '\r\n'));
  return fit(enquiry, EMAIL_LINK, enquiry.items.length, (text) => `mailto:${contact.email}?subject=${subject}&body=${body(text)}`);
}

/** What was sent, as names and values for the summary on the page. */
export function rows(enquiry: Enquiry) {
  return (
    [
      ['You asked for', WANTS[enquiry.wants]],
      ['Towels', enquiry.items.map(line).join('\n')],
      ['Message', enquiry.message],
      ['Name', enquiry.name],
      ['Company', enquiry.company],
      ['Email', enquiry.email],
      ['Country', enquiry.country],
      ...details.map(([key, name]) => [name, enquiry[key]]),
    ] as [string, string][]
  ).filter(([, value]) => value.trim());
}
