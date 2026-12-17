import type { _ } from '@/utils/types';

import { useNavigate } from 'react-router-dom';
import { useFullscreen } from '@/gui/utils/dom/useFullscreen';
import { useTranslation } from 'react-i18next';
import { CloseButton } from '@/gui/atoms/CloseButton';
import { FullscreenButton } from '@/gui/atoms/FullscreenButton';
import { Link } from '@/gui/atoms/Link';
import { useDevice } from '@/gui/hooks/useDevice';
import { useRouterContext } from '@/gui/hooks/useRouterContext';
import { getCssValue } from '@/gui/utils/dom/getCssValue';
import { getOuter } from '@/gui/utils/dom/getOuterSize';
import { getPadding } from '@/gui/utils/dom/getPadding';
import { localStorage } from '@/gui/utils/misc/localStorage';
import { Projects } from '../Projects';
import { Preview } from './Preview';
import { ProjectSlideshow } from './Slideshow';
import { ProjectThumbnailGrid } from './ThumbnailGrid';
import { projects } from './projects';
import { routes } from './routes';

import appStyles from '@/gui/styles.scss';
import footerStyles from './footer.scss';
import navStyles from './nav.scss';
import styles from './styles.scss';

const namespace = 'Screens/Project';

const FULLSCREEN = 'ProjectFullscreen';

const ProjectScreen: React.FC = () => {
  const me = React.useComponent(() => ({
    prevPathname: null as string | null,
    ref: {
      content: React.createRef<HTMLDivElement>(),
      credits: React.createRef<HTMLDivElement>(),
      header: React.createRef<HTMLDivElement>(),
      root: React.createRef<HTMLDivElement>(),
    },
  }));

  const device = useDevice();
  const fullscreen = useFullscreen(me.ref.root);
  const navigate = useNavigate();
  const { pathname, params } = useRouterContext<Params>();
  const [translate, { lang }] = useTranslation(namespace);

  React.useEffect(() => void (me.prevPathname = pathname.prev), []);

  const { id, photo } = params;
  const photoIndex = photo ? Number.parseInt(photo) || 0 : 0;

  function getAvailableSize(): _.Size | null {
    const credsHeight = getOuter.height(me.ref.credits.current) ?? 0;
    const headHeight = getOuter.height(me.ref.header.current) ?? 0;
    // TODO: Find why credsHeight is wrong.
    const heightSum = credsHeight * 2 + headHeight;
    const content = me.ref.content.current;
    const colGap = getCssValue.toFloat(content, 'column-gap') ?? 0;
    const rowGap = getCssValue.toFloat(content, 'row-gap') ?? 0;
    const paddingWidth = getPadding.hrz.sum(me.ref.root.current) ?? 0;
    const paddingHeight = getPadding.vrt.sum(me.ref.root.current) ?? 0;
    const width = innerWidth && innerWidth - paddingWidth - 2 * colGap;
    const height = innerHeight && innerHeight - paddingHeight - heightSum - 3 * rowGap;
    return width && height && width > 0 && height > 0 ? { width, height } : null;
  }

  function autoFullscreen() {
    if (device.desktop && localStorage.getItem(FULLSCREEN) !== 'false') {
      toggleFullscreen();
    }
  }

  function toggleFullscreen() {
    void fullscreen.toggle();
    localStorage.setItem(FULLSCREEN, String(!fullscreen.active));
  }

  React.useEffect(autoFullscreen, []);

  const project = projects[lang][id];
  const pathnameFr = projects.fr[id].pathname;

  return (
    <article classNames={[appStyles.lightTheme, styles.article]} ref={me.ref.root}>
      <div ref={me.ref.content} className={styles.content}>
        <div className={styles.header} ref={me.ref.header}>
          <div className={styles.properties}>
            <h1>{project.title}</h1>
            <h2>{project.caption}</h2>
          </div>
          <FullscreenButton classNames={styles.button} onClick={toggleFullscreen} revoke={fullscreen.active} />
          <CloseButton
            className={styles.button}
            onClick={() => void (me.prevPathname ? navigate(-1) : navigate(Projects.route[lang]?.pathname ?? '/'))}
          />
        </div>
        <ProjectSlideshow getAvailableSize={getAvailableSize} project={project} photoIndex={photoIndex} />
        <ProjectThumbnailGrid
          className={styles.thumbnailGrid}
          photoIndex={photoIndex}
          project={{ ...project, id, pathnameFr }}
        />
        {project.credits && (
          <div className={styles.credits} ref={me.ref.credits}>
            {translate('photography')}
            &nbsp;
            {project.credits.href ? (
              <Link to={project.credits.href} target="_blank" rel="noopener noreferrer">
                {project.credits.label}
              </Link>
            ) : (
              project.credits.label
            )}
          </div>
        )}
      </div>
    </article>
  );
};

export const Project = Object.assign(ProjectScreen, {
  footerStyles,
  namespace,
  navStyles,
  Preview,
  subroutes: Object.values(routes),
  ...routes,
} as const);
