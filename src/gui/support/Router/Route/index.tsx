import { useParams } from 'react-router-dom';
import { useLocation } from '@/gui/hooks/useLocation';
import { GTM } from '@/gui/hooks/gtm';
import { Screen } from '@/gui/screens';
import { applyParamsToUrl } from '@/gui/utils/url/applyParams';
import { Head } from '@/gui/support/Head';
import { Layout } from '@/gui/support/Layout';
import { useTranslation } from '@/utils/i18n';
import { Context, pathname } from '../Context';

import globalJsonLdFr from './ld-global-fr.json';
import globalJsonLdEn from './ld-global-en.json';

const BASE_URL = 'https://claireduchamp.ch';
const NAME = 'Claire Duchamp';
const DUPLICATE_NAME = `${NAME} • ${NAME}`;

const Support_Router_Route: React.FC<Props> = (props) => {
  const { Screen, language, locales, meta, pathnameFr, status } = props.desc;
  const [translate, i18n] = useTranslation('support/Router/Meta');
  const location = useLocation();
  const pushPageView = GTM.usePushPageView();

  const appTitle = translate('title', '');
  const description = meta.description || translate('description', '');
  const keywords = `${translate('keywords', '')}${meta.keywords ? `, ${meta.keywords}` : ''}`;
  let title = meta.title ? `${meta.title} • ${appTitle}`.replace(DUPLICATE_NAME, NAME) : appTitle;

  if (document) {
    document.title = title;
  }

  while (title.length > 60 && /[•&]/.test(title)) {
    title = title.replace(/ [•&][^•&]*$/, '');
  }

  const params = { ...meta.params, ...useParams() };

  if (location.pathname !== pathname.curr) {
    pathname.prev = pathname.curr;
    pathname.curr = location.pathname;
  }

  if (language !== 'mul' && language !== i18n.language) {
    void i18n.changeLanguage(language);
  }

  React.useEffect(pageView, [props.desc.meta.pathname]);

  function pageView() {
    pushPageView(applyParamsToUrl(pathnameFr, params));
  }

  function buildUrl(pathname?: string) {
    return pathname && pathname !== '*' ? `${BASE_URL}${applyParamsToUrl(pathname, params)}` : undefined;
  }

  function Link(props: React.LinkHTMLAttributes<HTMLLinkElement>) {
    return props.href && <link {...props} />;
  }

  function JsonLd({ schema }: { schema?: object | null | false }) {
    const json = schema && JSON.stringify(schema, null, 2);
    const __html = json && `\n${json}\n`.replace(/\n/g, '\n    ');
    return __html && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html }} />;
  }

  const noIndex = meta.noIndex?.(location.pathname);
  const url = buildUrl(meta.pathname) ?? `${BASE_URL}/`;

  const metaBreadcrumb: Screen.Meta[] = [];
  if (meta.title && meta.pathname.length > 1) {
    let currMeta = meta;
    metaBreadcrumb.push(currMeta);
    while (currMeta.parent) {
      currMeta = currMeta.parent;
      metaBreadcrumb.unshift(currMeta);
    }
  }

  const breadcrumb = metaBreadcrumb.length >= 1 && {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        'itemListElement': [
          { '@type': 'ListItem', 'position': 1, 'name': translate('home'), 'item': 'https://claireduchamp.ch/' },
          ...metaBreadcrumb.map((meta, index) => ({
            '@type': 'ListItem',
            'position': index + 2,
            'name': meta.name ?? meta.title ?? '',
            'item': buildUrl(meta.pathname),
          })),
        ],
      },
    ],
  };

  return (
    <Context.Provider value={{ Screen, locales, params, pathname: { ...pathname } }}>
      {!document && (
        <Head lang={language === 'mul' ? 'x-default' : language} status={status}>
          <title>{title}</title>
          <meta httpEquiv="Content-Type" content="text/html; charset=utf-8" />
          <meta name="author" content="Claire Duchamp" />
          <meta name="description" content={description} />
          <meta name="keywords" content={keywords} />
          {noIndex && <meta name="robots" content="noindex, follow" />}
          <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no" />
          <meta name="test" content={meta.pathname} />
          <meta property="og:title" content={title} />
          <meta property="og:description" content={description} />
          <meta property="og:url" content={url} />
          <meta name="twitter:title" content={title} />
          <meta name="twitter:description" content={description} />
          <meta name="twitter:url" content={url} />
          <Link rel="alternate" hrefLang="en" href={buildUrl(locales.en?.pathname)} />
          <Link rel="alternate" hrefLang="fr" href={buildUrl(locales.fr?.pathname)} />
          <Link rel="alternate" hrefLang="fr" href={buildUrl(locales.mul?.pathname)} />
          <Link rel="alternate" hrefLang="x-default" href={buildUrl(locales.mul?.pathname ?? pathnameFr)} />
          <Link rel="canonical" hrefLang="fr" href={buildUrl(meta.pathname)} />
          <link rel="shortcut icon" href="/favicon.ico" type="image/x-icon" />
          <JsonLd schema={language === 'en' ? globalJsonLdEn : globalJsonLdFr} />
          <JsonLd schema={meta.jsonLd} />
          <JsonLd schema={breadcrumb} />
        </Head>
      )}
      <Layout Screen={Screen} goto={meta.goto} />
    </Context.Provider>
  );
};

export const Route = Support_Router_Route;
