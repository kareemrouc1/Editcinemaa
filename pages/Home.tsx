import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, ArrowDownUp, Radio, Star, Heart, Clock, Bell, X, Search, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { dataService } from '../services/dataService';
import {
  ContentItem,
  CATEGORIES,
  User,
  SystemNotification,
  SiteSettings,
  Language,
  categoryLabel,
  localizedTitle,
  localizedDescription,
} from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { SITE_URL, setJsonLd } from '../utils/seo';

interface HomeProps {
  isTvMode?: boolean;
}

type SortKey = 'newest' | 'oldest' | 'a-z';

/* ------------------------------------------------------------------ */
/*  النصوص الخاصة بهذه الصفحة (عربي / إنجليزي)                          */
/* ------------------------------------------------------------------ */

const ui = {
  ar: {
    homeTitle: 'أحدث الأفلام والمسلسلات',
    homeIntro: 'تصفّح مكتبة EgyScribe من الأفلام والمسلسلات العربية والأجنبية، وابحث بالاسم أو التصنيف، وتابع ما بدأت مشاهدته.',
    tvTitle: 'البث المباشر',
    tvIntro: 'اختر قناة من القائمة وتابعها مباشرة من هاتفك أو حاسوبك.',
    searchLabel: 'بحث',
    clearSearch: 'مسح البحث',
    sort: 'ترتيب النتائج',
    newest: 'الأحدث',
    oldest: 'الأقدم',
    az: 'أبجدياً',
    movie: 'فيلم',
    series: 'مسلسل',
    live: 'مباشر',
    hit: 'رائج',
    community: { telegram: 'تابعنا على تيليجرام', discord: 'انضم إلى مجتمعنا على ديسكورد', other: 'انضم إلى مجتمعنا' },
    dismiss: 'إغلاق الإشعار',
    filters: 'تصفية حسب التصنيف',
    reset: 'مسح التصفية',
    loading: 'جارٍ تحميل المحتوى',
    hint: 'جرّب كلمة بحث أخرى أو امسح التصفية.',
    results: (n: number) => `عدد النتائج: ${n}`,
  },
  en: {
    homeTitle: 'Latest Movies & Series',
    homeIntro: 'Browse the EgyScribe library of Arabic and international movies and series, search by title or category, and pick up where you left off.',
    tvTitle: 'Live TV',
    tvIntro: 'Pick a channel from the list and watch live from your phone or computer.',
    searchLabel: 'Search',
    clearSearch: 'Clear search',
    sort: 'Sort results',
    newest: 'Newest',
    oldest: 'Oldest',
    az: 'A-Z',
    movie: 'Movie',
    series: 'Series',
    live: 'LIVE',
    hit: 'HIT',
    community: { telegram: 'Join us on Telegram', discord: 'Join our Discord community', other: 'Join our community' },
    dismiss: 'Dismiss notification',
    filters: 'Filter by category',
    reset: 'Clear filters',
    loading: 'Loading content',
    hint: 'Try another search term or clear the filters.',
    results: (n: number) => `${n} results`,
  },
};

const DISMISSED_KEY = 'egyscribe_dismissed_notifs';
const LEGACY_DISMISSED_KEY = 'eddit_dismissed_notifs';
const HOME_JSONLD_ID = 'home-itemlist-jsonld';

/* ------------------------------------------------------------------ */
/*  أدوات مساعدة                                                       */
/* ------------------------------------------------------------------ */

/** يوحّد الكتابة العربية للبحث: يزيل التشكيل والتطويل ويوحّد الألف والياء والتاء المربوطة */
const normalizeSearch = (value: string) =>
  value
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim();

const readDismissed = (): string[] => {
  try {
    const raw = localStorage.getItem(DISMISSED_KEY) ?? localStorage.getItem(LEGACY_DISMISSED_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
};

const isBrowsable = (item: ContentItem) => item.type === 'movie' || item.type === 'series';

type CommunityPlatform = 'telegram' | 'discord' | 'other';

/** يتحقق من رابط المجتمع (http/https فقط) ويحدد المنصة من اسم النطاق */
const parseCommunityLink = (raw?: string): { href: string; platform: CommunityPlatform } | null => {
  const value = raw?.trim();
  if (!value) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;
    const host = url.hostname.toLowerCase();
    const platform: CommunityPlatform =
      host === 't.me' || host.endsWith('telegram.me') || host.endsWith('telegram.org')
        ? 'telegram'
        : host.includes('discord')
          ? 'discord'
          : 'other';
    return { href: url.toString(), platform };
  } catch {
    return null;
  }
};

const communityStyles: Record<CommunityPlatform, string> = {
  telegram: 'bg-[#229ED9] text-white hover:bg-[#1B87B8]',
  discord: 'bg-[#5865F2] text-white hover:bg-[#4752C4]',
  other: 'border border-line bg-surface text-ivory hover:border-gold-deep',
};

/* ------------------------------------------------------------------ */
/*  مكوّنات صغيرة                                                      */
/* ------------------------------------------------------------------ */

const TelegramIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
  </svg>
);

const DiscordIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2763-3.68-.2763-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.419-2.1568 2.419zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.419-2.1568 2.419z" />
  </svg>
);

const chipBase =
  'inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition-colors';
const chipActive = 'border-gold bg-gold text-ink';
const chipIdle = 'border-line bg-surface text-mute hover:text-ivory';

const typeStyles: Record<ContentItem['type'], string> = {
  movie: 'border-white/20 bg-ink/70 text-ivory',
  series: 'border-gold/40 bg-ink/70 text-gold',
  tv: 'border-red-400/40 bg-ink/70 text-red-300',
};

const SkeletonGrid: React.FC = () => (
  <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5" aria-hidden="true">
    {Array.from({ length: 10 }).map((_, i) => (
      <li key={i}>
        <div className="aspect-[2/3] animate-pulse rounded-xl bg-surface" />
        <div className="mt-2 h-4 w-3/4 animate-pulse rounded bg-surface" />
      </li>
    ))}
  </ul>
);

type PosterCardProps = {
  item: ContentItem;
  lang: Language;
  progress: number;
  priority: boolean;
  typeLabel: string;
  hitLabel: string;
};

const PosterCard: React.FC<PosterCardProps> = ({ item, lang, progress, priority, typeLabel, hitLabel }) => {
  const title = localizedTitle(item, lang);
  const meta = [item.year, ...item.categories.slice(0, 2).map((c) => categoryLabel(c, lang))]
    .filter(Boolean)
    .join(lang === 'ar' ? '، ' : ', ');

  return (
    <Link to={`/watch/${item.id}`} className="group block">
      <div className="relative aspect-[2/3] overflow-hidden rounded-xl border border-line bg-surface">
        <img
          src={item.thumbnailUrl}
          alt={title}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-ink/70 to-transparent" />

        <div className="absolute start-2 top-2 flex flex-col items-start gap-1">
          <div className="flex gap-1">
            <span className={`rounded-md border px-2 py-0.5 text-[11px] font-bold backdrop-blur-sm ${typeStyles[item.type]}`}>
              {typeLabel}
            </span>
            {item.quality && (
              <span className="rounded-md border border-white/20 bg-ink/70 px-2 py-0.5 text-[11px] font-bold text-ivory backdrop-blur-sm">
                {item.quality}
              </span>
            )}
          </div>
          {item.isHit && <span className="rounded-md bg-gold px-2 py-0.5 text-[11px] font-bold text-ink">{hitLabel}</span>}
        </div>

        {item.type === 'tv' && <span className="absolute end-2 top-2 h-2.5 w-2.5 rounded-full bg-red-500" aria-hidden="true" />}

        {progress > 0 && (
          <div className="absolute inset-x-0 bottom-0 h-1 bg-ink/60" aria-hidden="true">
            <div className="h-full bg-gold" style={{ width: `${progress}%` }} />
          </div>
        )}
      </div>

      <h3 className="mt-2 line-clamp-2 text-sm font-bold leading-snug text-ivory transition-colors group-hover:text-gold sm:text-base">
        {title}
      </h3>
      {meta && <p className="mt-0.5 line-clamp-1 text-xs text-mute">{meta}</p>}
    </Link>
  );
};

/* ------------------------------------------------------------------ */
/*  الصفحة                                                             */
/* ------------------------------------------------------------------ */

const Home: React.FC<HomeProps> = ({ isTvMode = false }) => {
  const { t, lang } = useLanguage();
  const text = ui[lang];
  const locale = lang === 'ar' ? 'ar-EG' : 'en-US';

  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState<ContentItem[]>([]);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [dismissedNotifs, setDismissedNotifs] = useState<string[]>(readDismissed);
  const [settings, setSettings] = useState<SiteSettings | null>(null);

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortKey>('newest');
  const [searchTerm, setSearchTerm] = useState('');

  const [user, setUser] = useState<User | null>(() => dataService.getCurrentUserSync());
  const [showFavorites, setShowFavorites] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const community = useMemo(() => parseCommunityLink(settings?.discordLink), [settings?.discordLink]);

  // جلب البيانات مرة واحدة (الأفلام والقنوات في نفس المصدر ويُفرز حسب الوضع)
  useEffect(() => {
    let cancelled = false;

    Promise.all([dataService.getContent(), dataService.getNotifications(), dataService.getSettings()])
      .then(([data, notifs, sets]) => {
        if (cancelled) return;
        setContent(data);
        setNotifications(notifs);
        setSettings(sets);
      })
      .catch((error) => console.error('[EgyScribe] Failed to load home data', error))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // التبديل بين /  و /tv يعيد الضبط دون إعادة تحميل الصفحة
  useEffect(() => {
    setUser(dataService.getCurrentUserSync());
    setActiveCategory('All');
    setSearchTerm('');
    setShowFavorites(false);
    setShowHistory(false);
  }, [isTvMode]);

  const hits = useMemo(() => content.filter((item) => item.isHit && isBrowsable(item)), [content]);

  const filteredContent = useMemo(() => {
    let result = content.filter((item) => (isTvMode ? item.type === 'tv' : isBrowsable(item)));

    if (showFavorites && user) {
      result = result.filter((item) => user.favorites.includes(item.id));
    } else if (showHistory && user) {
      const historyIds = Object.keys(user.watchHistory);
      result = result.filter((item) => historyIds.includes(item.id));
    } else if (activeCategory !== 'All') {
      result = result.filter((item) => item.categories.includes(activeCategory));
    }

    const query = normalizeSearch(searchTerm);
    if (query) {
      result = result.filter((item) => normalizeSearch(`${item.title} ${item.titleAr ?? ''}`).includes(query));
    }

    if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime());
    } else if (sortBy === 'oldest') {
      result.sort((a, b) => new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime());
    } else {
      result.sort((a, b) => localizedTitle(a, lang).localeCompare(localizedTitle(b, lang), lang));
    }

    return result;
  }, [content, isTvMode, showFavorites, showHistory, user, activeCategory, searchTerm, sortBy, lang]);

  // بيانات منظّمة لقائمة الأفلام والمسلسلات (تساعد محركات البحث على فهم الصفحة)
  useEffect(() => {
    const items = isTvMode
      ? []
      : content
          .filter(isBrowsable)
          .sort((a, b) => new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime())
          .slice(0, 20);

    if (loading || items.length === 0) {
      setJsonLd(HOME_JSONLD_ID, null);
      return;
    }

    setJsonLd(HOME_JSONLD_ID, {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `${SITE_URL}/watch/${item.id}`,
        name: localizedTitle(item, lang),
      })),
    });

    return () => setJsonLd(HOME_JSONLD_ID, null);
  }, [content, isTvMode, loading, lang]);

  const dismissNotification = (id: string) => {
    const next = [...dismissedNotifs, id];
    setDismissedNotifs(next);
    try {
      localStorage.setItem(DISMISSED_KEY, JSON.stringify(next));
    } catch {
      /* التخزين غير متاح: يُخفى الإشعار طوال الجلسة فقط */
    }
  };

  const getWatchProgressPercent = (itemId: string) => {
    if (!user) return 0;
    const history = user.watchHistory[itemId];
    if (!history || history.duration === 0) return 0;
    return Math.min((history.timestamp / history.duration) * 100, 100);
  };

  const resetFilters = () => {
    setActiveCategory('All');
    setSearchTerm('');
    setShowFavorites(false);
    setShowHistory(false);
  };

  const typeLabel = (type: ContentItem['type']) => (type === 'tv' ? text.live : type === 'series' ? text.series : text.movie);

  const communityLabel = community ? text.community[community.platform] : '';

  const visibleNotifications = notifications.filter((n) => n.isSticky || !dismissedNotifs.includes(n.id));
  const showHits =
    !isTvMode && hits.length > 0 && !showFavorites && !showHistory && !searchTerm.trim() && activeCategory === 'All';
  const hasActiveFilters = activeCategory !== 'All' || showFavorites || showHistory || searchTerm.trim() !== '';
  const allActive = activeCategory === 'All' && !showFavorites && !showHistory;

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6 md:py-12">
      {/* العنوان الرئيسي + البحث */}
      <header className="mb-6 flex flex-col gap-5 md:mb-10 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h1 className="flex items-center gap-3 text-3xl font-extrabold leading-tight text-ivory md:text-5xl">
            {isTvMode && <Radio className="h-8 w-8 shrink-0 text-gold md:h-11 md:w-11" aria-hidden="true" />}
            {isTvMode ? text.tvTitle : text.homeTitle}
          </h1>
          <p className="mt-3 text-mute md:text-lg">{isTvMode ? text.tvIntro : text.homeIntro}</p>
        </div>

        <div className="flex w-full items-center gap-2 md:w-auto">
          <div className="relative flex-1 md:w-72 md:flex-none">
            <label htmlFor="home-search" className="sr-only">
              {text.searchLabel}
            </label>
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mute" aria-hidden="true" />
            <input
              id="home-search"
              type="search"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              placeholder={isTvMode ? t('search_channels') : t('search_placeholder')}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-11 w-full rounded-xl border border-line bg-surface ps-10 pe-11 text-base text-ivory placeholder:text-mute focus:border-gold focus:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label={text.clearSearch}
                className="absolute end-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-mute hover:text-ivory"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {community && (
            <a
              href={community.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={communityLabel}
              title={communityLabel}
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${communityStyles[community.platform]}`}
            >
              {community.platform === 'telegram' && <TelegramIcon className="h-5 w-5" />}
              {community.platform === 'discord' && <DiscordIcon className="h-6 w-6" />}
              {community.platform === 'other' && <MessageCircle className="h-5 w-5" aria-hidden="true" />}
            </a>
          )}
        </div>
      </header>

      {loading ? (
        <div role="status" aria-label={text.loading}>
          <SkeletonGrid />
        </div>
      ) : (
        <>
          {/* إشعارات النظام */}
          {visibleNotifications.length > 0 && !isTvMode && (
            <section className="mb-8 space-y-3 md:mb-12">
              <AnimatePresence>
                {visibleNotifications.map((notif) => (
                  <motion.div
                    key={notif.id}
                    initial={{ opacity: 0, y: -12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    className={`relative flex items-start gap-3 rounded-xl border border-s-4 p-4 ${
                      notif.isSticky ? 'border-gold/30 border-s-gold bg-gold/10' : 'border-line border-s-mute bg-surface'
                    }`}
                  >
                    <div className={`rounded-full p-2 ${notif.isSticky ? 'bg-gold/20 text-gold' : 'bg-white/10 text-mute'}`}>
                      <Bell className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="mb-1 text-base font-bold text-ivory md:text-lg">{notif.title}</h2>
                      <p className="text-sm leading-relaxed text-ivory/80">{notif.message}</p>
                      <time dateTime={notif.createdAt} className="mt-2 block text-xs text-mute">
                        {new Date(notif.createdAt).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' })}
                      </time>
                    </div>
                    {!notif.isSticky && (
                      <button
                        type="button"
                        onClick={() => dismissNotification(notif.id)}
                        aria-label={text.dismiss}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-mute transition-colors hover:bg-white/10 hover:text-ivory"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </section>
          )}

          {/* الأكثر رواجاً */}
          {showHits && (
            <section className="mb-10 md:mb-14">
              <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-gold md:mb-6 md:text-2xl">
                <Star className="h-5 w-5 fill-current" aria-hidden="true" /> {t('hits')}
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
                {hits.slice(0, 2).map((item) => (
                  <Link
                    key={item.id}
                    to={`/watch/${item.id}`}
                    className="group relative block aspect-[16/10] overflow-hidden rounded-2xl border border-line bg-surface md:aspect-video"
                  >
                    <img
                      src={item.thumbnailUrl}
                      alt={localizedTitle(item, lang)}
                      loading="eager"
                      decoding="async"
                      className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-ink via-ink/50 to-transparent p-5 md:p-8">
                      <h3 className="mb-2 text-2xl font-bold leading-tight text-ivory md:text-4xl">{localizedTitle(item, lang)}</h3>
                      <p className="mb-4 line-clamp-2 text-sm text-ivory/80 md:text-base">{localizedDescription(item, lang)}</p>
                      <span className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-full bg-gold px-6 font-bold text-ink transition-colors group-hover:bg-gold-soft">
                        <Play className="h-4 w-4 fill-current" aria-hidden="true" /> {t('watch_now')}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* شريط التصفية */}
          <div className="sticky top-[calc(4rem_+_env(safe-area-inset-top))] z-40 -mx-4 mb-6 flex items-center gap-3 border-y border-line bg-ink/90 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 md:top-[calc(5rem_+_env(safe-area-inset-top))]">
            <div role="group" aria-label={text.filters} className="hide-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
              {user && !isTvMode && (
                <>
                  <button
                    type="button"
                    aria-pressed={showFavorites}
                    onClick={() => {
                      setShowFavorites(!showFavorites);
                      setShowHistory(false);
                      setActiveCategory('All');
                    }}
                    className={`${chipBase} ${showFavorites ? chipActive : chipIdle}`}
                  >
                    <Heart className="h-4 w-4" aria-hidden="true" /> {t('favorites')}
                  </button>
                  <button
                    type="button"
                    aria-pressed={showHistory}
                    onClick={() => {
                      setShowHistory(!showHistory);
                      setShowFavorites(false);
                      setActiveCategory('All');
                    }}
                    className={`${chipBase} ${showHistory ? chipActive : chipIdle}`}
                  >
                    <Clock className="h-4 w-4" aria-hidden="true" /> {t('history')}
                  </button>
                  <span className="h-6 w-px shrink-0 bg-line" aria-hidden="true" />
                </>
              )}

              <button
                type="button"
                aria-pressed={allActive}
                onClick={() => {
                  setActiveCategory('All');
                  setShowFavorites(false);
                  setShowHistory(false);
                }}
                className={`${chipBase} ${allActive ? chipActive : chipIdle}`}
              >
                {t('all')}
              </button>

              {!showFavorites &&
                !showHistory &&
                CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={activeCategory === cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`${chipBase} ${activeCategory === cat ? chipActive : chipIdle}`}
                  >
                    {categoryLabel(cat, lang)}
                  </button>
                ))}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <ArrowDownUp className="h-4 w-4 text-mute" aria-hidden="true" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label={text.sort}
                className="h-10 cursor-pointer bg-transparent text-[16px] text-ivory focus:outline-none sm:text-sm"
              >
                <option value="newest" className="bg-ink text-ivory">
                  {text.newest}
                </option>
                <option value="oldest" className="bg-ink text-ivory">
                  {text.oldest}
                </option>
                <option value="a-z" className="bg-ink text-ivory">
                  {text.az}
                </option>
              </select>
            </div>
          </div>

          <p className="sr-only" aria-live="polite">
            {text.results(filteredContent.length)}
          </p>

          {/* الشبكة */}
          {filteredContent.length > 0 ? (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
              {filteredContent.map((item, index) => (
                <li key={item.id}>
                  <PosterCard
                    item={item}
                    lang={lang}
                    progress={getWatchProgressPercent(item.id)}
                    priority={index < 4}
                    typeLabel={typeLabel(item.type)}
                    hitLabel={text.hit}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <div className="py-16 text-center">
              <p className="text-lg font-semibold text-ivory">{t('no_content')}</p>
              <p className="mt-1 text-sm text-mute">{text.hint}</p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 min-h-[44px] rounded-xl border border-line px-5 font-semibold text-ivory transition-colors hover:border-gold-deep"
                >
                  {text.reset}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Home;