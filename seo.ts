/**
 * أدوات السيو المشتركة لموقع EgyScribe
 * تُحدّث عنوان الصفحة والوصف والـ canonical ووسوم المشاركة وبيانات Schema.org
 * بدون أي مكتبة إضافية. تُستخدم من App.tsx ومن صفحات الأفلام والمسلسلات لاحقاً.
 */

export type SeoLang = 'ar' | 'en';

/** غيّر النطاق هنا فقط عند الحاجة */
export const SITE_URL = 'https://egyscribe.com';
export const SITE_NAME = 'EgyScribe';
export const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`;

/** معرّف وسم JSON-LD الخاص بصفحة الفيلم/المسلسل (تملكه صفحة Watch) */
export const MEDIA_JSONLD_ID = 'media-jsonld';

const ROBOTS_INDEX = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
const ROBOTS_NOINDEX = 'noindex, nofollow';

export type SeoInput = {
  title: string;
  description: string;
  lang: SeoLang;
  /** مسار الصفحة؛ الافتراضي المسار الحالي */
  path?: string;
  /** للصفحات الخاصة (دخول، إدارة، إعدادات...) */
  noindex?: boolean;
  /** رابط مطلق لصورة المشاركة */
  image?: string;
  /** website | video.movie | video.tv_show | article */
  ogType?: string;
};

export const buildTitle = (pageTitle: string) => `${pageTitle} | ${SITE_NAME}`;

/** يزيل الاستعلام والهاش والشرطة المائلة الأخيرة: /watch/12/?a=1 → /watch/12 */
export const normalizePath = (path: string) => {
  const clean = path.split(/[?#]/)[0] || '/';
  const withSlash = clean.startsWith('/') ? clean : `/${clean}`;
  return withSlash.length > 1 ? withSlash.replace(/\/+$/, '') : withSlash;
};

const upsertMeta = (attr: 'name' | 'property', key: string, content: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
};

const upsertCanonical = (href: string) => {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
};

export const setSeo = ({
  title,
  description,
  lang,
  path,
  noindex = false,
  image = DEFAULT_IMAGE,
  ogType = 'website',
}: SeoInput) => {
  const url = SITE_URL + normalizePath(path ?? window.location.pathname);
  const locale = lang === 'ar' ? 'ar_AR' : 'en_US';
  const altLocale = lang === 'ar' ? 'en_US' : 'ar_AR';

  document.title = title;
  upsertMeta('name', 'description', description);
  upsertMeta('name', 'robots', noindex ? ROBOTS_NOINDEX : ROBOTS_INDEX);
  upsertCanonical(url);

  upsertMeta('property', 'og:type', ogType);
  upsertMeta('property', 'og:site_name', SITE_NAME);
  upsertMeta('property', 'og:url', url);
  upsertMeta('property', 'og:locale', locale);
  upsertMeta('property', 'og:locale:alternate', altLocale);
  upsertMeta('property', 'og:title', title);
  upsertMeta('property', 'og:description', description);
  upsertMeta('property', 'og:image', image);

  upsertMeta('name', 'twitter:card', 'summary_large_image');
  upsertMeta('name', 'twitter:title', title);
  upsertMeta('name', 'twitter:description', description);
  upsertMeta('name', 'twitter:image', image);
};

/** يضيف/يحدّث وسم JSON-LD بمعرّف محدد، ويحذفه إذا كانت البيانات null */
export const setJsonLd = (id: string, data: Record<string, unknown> | null) => {
  const existing = document.getElementById(id);

  if (!data) {
    existing?.remove();
    return;
  }

  const el = existing ?? document.createElement('script');
  el.id = id;
  el.setAttribute('type', 'application/ld+json');
  el.textContent = JSON.stringify(data);
  if (!existing) document.head.appendChild(el);
};
