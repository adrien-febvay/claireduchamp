import type { Language } from '@/utils/i18n';

import { LocationContext } from '@/be/sitemap/support/LocationContext';

interface Props {
  hreflang: Language | 'x-default';
  href: string;
}

const rel = 'alternate';

export function Link({ hreflang, href }: Props) {
  const { baseurl } = React.useContext(LocationContext);
  return React.createElement('xhtml:link', { rel, hreflang, href: `${baseurl}${href}` });
}
