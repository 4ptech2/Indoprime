/** The WhatsApp link, with the chosen towels already written into the message. */
import { whatsapp } from '../data/company.json';
import { label, type Choice } from './enquiry-list';

const WANTS = {
  quotation: 'a quotation',
  samples: 'samples at cost',
  both: 'a quotation and samples at cost',
};
const NAMED = 12;

export function whatsappText(list: Choice[], want: keyof typeof WANTS = 'quotation') {
  if (list.length === 0) return whatsapp.defaultText;
  const rest = list.length - NAMED;
  return [
    whatsapp.defaultText,
    ...list.slice(0, NAMED).map(({ id, quantity }) => `- ${label(id)}${quantity ? `: ${quantity}` : ''}`),
    ...(rest > 0 ? [`and ${rest} more`] : []),
    `I would like: ${WANTS[want]}`,
    'Company:',
    'Country and port:',
  ].join('\n');
}

export const whatsappLink = (list: Choice[], want?: keyof typeof WANTS) =>
  `https://wa.me/${whatsapp.number}?text=${encodeURIComponent(whatsappText(list, want))}`;
