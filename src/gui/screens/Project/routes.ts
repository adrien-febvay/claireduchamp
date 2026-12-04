import type { Project } from '.';

import { _ } from '@/utils/types';
import { route } from '@/gui/screens/route';
import { pad as padNumber } from '@/gui/utils/number/pad';
import { safeConsole } from '@/utils/safeConsole';
import { projects } from './projects';

const BASEPATH = '/img/projects/claire-duchamp';
const HOST = 'claireduchamp.ch';

const projectsRoute = route.fromLocales('Screens/Projects');

function meta<Id extends Project.Id>(lang: 'fr' | 'en', locales: Project.Data, id: Id): Project.Data[Id] & Meta;

function meta(lang: 'fr' | 'en', locales: Project.Data, id: Project.Data.Id): (Project.Data[Project.Id] & Meta) | null;

function meta(lang: 'fr' | 'en', locales: Project.Data, id: Project.Data.Id): Meta | null {
  const meta = locales[id];
  const pathname = meta.pathname && `${meta.pathname}/:photo?`;
  const params = { id };
  if (pathname && route.isMeta(meta)) {
    const { caption, description: stdDescription, graph, seoDescription, title } = meta;
    const description = seoDescription ?? ([caption, stdDescription].filter(Boolean).join(' – ') || undefined);
    const noIndex = (pathname: string) => pathname !== meta.pathname;
    const pictures = meta.pictures;
    const copyrights: { [key in number]?: string | null } = pictures.copyrights;
    const pad = padNumber.accordingTo(Math.max(pictures.count, 10));
    const path = `https://${HOST}${BASEPATH}-${pictures.basename}`;
    const images = Array.from({ length: Math.min(meta.pictures.count, 3) }, (_, index) => {
      const copyright = copyrights[index + 1] ?? copyrights[0];
      const suffix = copyright ? `--${copyright}` : '';
      return `${path}--${pad(index + 1)}${suffix}.jpg`;
    });
    const jsonLd = graph && {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      ...graph,
      'name': `${title} – ${graph.name}`,
      'description': seoDescription ?? stdDescription,
      'url': `https://${HOST}${meta.pathname}`,
      'inLanguage': lang,
      'creator': { '@id': 'https://claireduchamp.ch/#person' },
      'publisher': { '@id': 'https://claireduchamp.ch/#organization' },
      'copyrightHolder': { '@id': 'https://claireduchamp.ch/#organization' },
      'image': images.length ? images : undefined,
    };
    return { ...meta, description, jsonLd, name: jsonLd?.name, noIndex, pathname, params, parent: projectsRoute[lang] };
  } else {
    return null;
  }
}

/** Project routes. */
export const routes = {} as Routes;

const ids = Object.keys({
  ...projects.en,
  ...projects.fr,
}) as Project.Data.Id[];

for (const id of ids) {
  const en = meta('en', projects.en, id);
  const fr = meta('fr', projects.fr, id);
  const mul = en || fr;
  if (!/[a-z][a-z0-9]*([A-Z][a-z0-9]*|[0-9]+)*/.test(id)) {
    safeConsole.warn('Bad project name:', JSON.stringify(id), { en, fr });
  }
  if (mul) {
    const route = en && fr ? { en, fr } : { mul };
    (routes as _.Dict<Route>)[id] = route;
    if (route.mul) {
      safeConsole.warn('Partial project:', JSON.stringify(id), { en, fr });
    }
  }
}
