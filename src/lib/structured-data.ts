/** Facts about the company and its pages, in the form that search engines read. */
import company from '../data/company.json';

export type Thing = { '@type': string; [name: string]: unknown };

const address = (path: string) => new URL(path, company.site).href;
const companyId = address('/#company');

export const organisation: Thing = {
  '@type': 'Organization',
  '@id': companyId,
  name: company.legalName,
  legalName: company.registeredName,
  url: address('/'),
  logo: address('/icon-512.png'),
  email: company.contact.email,
  telephone: company.phone.e164,
  identifier: { '@type': 'PropertyValue', propertyID: 'CIN', value: company.cin },
  address: {
    '@type': 'PostalAddress',
    streetAddress: company.registeredOffice.street,
    addressLocality: company.registeredOffice.locality,
    addressRegion: company.registeredOffice.region,
    postalCode: company.registeredOffice.postalCode,
    addressCountry: company.registeredOffice.country,
  },
};

export const website: Thing = {
  '@type': 'WebSite',
  name: 'Indoprime',
  url: address('/'),
  publisher: { '@id': companyId },
};

/** The way from the top of the site down to a page, the page itself included. */
export function trail(pages: { name: string; href: string }[]): Thing {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: pages.map(({ name, href }, index) => ({ '@type': 'ListItem', position: index + 1, name, item: address(href) })),
  };
}
