/** Keeps everything on the page that depends on the enquiry list up to date. */
import { add, chosen, onChange, remove, spoken } from '../lib/enquiry-list';
import { whatsappLink } from '../lib/whatsapp';

const all = <T extends HTMLElement>(selector: string) => document.querySelectorAll<T>(selector);

export function show() {
  const list = chosen();
  const count = list.length;

  for (const link of all('[data-enquiry-link]')) {
    link.textContent = count ? `Your enquiry (${count})` : 'Request a quotation';
  }
  for (const link of all('[data-enquiry-short]')) {
    link.textContent = `Enquiry (${count})`;
    link.hidden = count === 0;
  }
  for (const link of all<HTMLAnchorElement>('[data-whatsapp]')) {
    link.href = whatsappLink(list);
  }
  for (const control of all('[data-enquiry]')) {
    const isIn = list.some((choice) => choice.id === control.dataset.enquiry);
    control.querySelector<HTMLElement>('[data-add]')!.hidden = isIn;
    control.querySelector<HTMLElement>('[data-added]')!.hidden = !isIn;
  }
}

for (const control of all('[data-enquiry]')) {
  const addButton = control.querySelector<HTMLElement>('[data-add]')!;
  const removeButton = control.querySelector<HTMLElement>('[data-remove]')!;
  const change = (what: 'added' | 'removed') => {
    const id = control.dataset.enquiry!;
    (what === 'added' ? add : remove)(id);
    (what === 'added' ? removeButton : addButton).focus();
    document.querySelector('[data-announcer]')!.textContent = spoken(id, what);
  };
  addButton.addEventListener('click', () => change('added'));
  removeButton.addEventListener('click', () => change('removed'));
}

show();
onChange(show);
addEventListener('storage', show); // another tab changed the list
addEventListener('pageshow', show); // the visitor came back with the Back button
