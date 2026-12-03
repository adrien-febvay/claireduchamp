import { Link } from '@/be/sitemap/components/Link';
import { Loc } from '@/be/sitemap/components/Loc';
import { Url } from '@/be/sitemap/components/Url';
import { UrlSet } from '@/be/sitemap/components/UrlSet';
import { LocationContext } from '@/be/sitemap/support/LocationContext';
import { root } from '@/gui/support/Router/routes';

interface Props {
  baseurl: string;
}

export function Sitemap({ baseurl }: Props) {
  const routes = root.children
    .filter(({ path }) => path !== '*')
    .map((route) => {
      const path = route.path.replace(/\/:\w+\?/g, '');
      const locales = route.desc.locales;
      return { path, locales };
    });
  return (
    <LocationContext.Provider value={{ baseurl }}>
      <UrlSet>
        {routes.map(({ path, locales }) => (
          <Url key={path}>
            <Loc>{path}</Loc>
            {locales.fr && <Link hreflang="fr" href={locales.fr.pathname.replace(/\/:\w+\?/g, '')} />}
            {locales.en && <Link hreflang="en" href={locales.en.pathname.replace(/\/:\w+\?/g, '')} />}
            {locales.fr && <Link hreflang="x-default" href={locales.fr.pathname.replace(/\/:\w+\?/g, '')} />}
          </Url>
        ))}
      </UrlSet>
    </LocationContext.Provider>
  );
}
