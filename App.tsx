import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';
import { Clapperboard, House, Radio, LayoutGrid, MessageSquarePlus, User as UserIcon, LogIn, LogOut } from 'lucide-react';
import Background3D from './components/Background3D';
import Home from './pages/Home';
import { dataService } from './services/dataService';
import { User } from './types';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { MEDIA_JSONLD_ID, buildTitle, normalizePath, setJsonLd, setSeo, type SeoLang } from './utils/seo';

/* الصفحات الثانوية تُحمَّل عند الحاجة فقط لتسريع أول فتح على الهاتف */
const Admin = lazy(() => import('./pages/Admin'));
const Watch = lazy(() => import('./pages/Watch'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const RequestContent = lazy(() => import('./pages/RequestContent'));
const Settings = lazy(() => import('./pages/Settings').then((m) => ({ default: m.Settings })));

/* ------------------------------------------------------------------ */
/*  نصوص الواجهة (عربي / إنجليزي)                                       */
/* ------------------------------------------------------------------ */

const ui = {
  ar: {
    home: 'الرئيسية',
    liveTv: 'البث المباشر',
    request: 'طلب محتوى',
    admin: 'الإدارة',
    account: 'حسابي',
    signIn: 'تسجيل الدخول',
    signInShort: 'دخول',
    logout: 'تسجيل الخروج',
    skip: 'تخطَّ إلى المحتوى',
    mainNav: 'التنقل الرئيسي',
    quickNav: 'التنقل السريع',
    language: 'اللغة',
    siteHome: 'EgyScribe، الصفحة الرئيسية',
    rights: 'جميع الحقوق محفوظة.',
    loading: 'جارٍ التحميل',
    notFoundTitle: 'الصفحة غير موجودة',
    notFoundBody: 'الرابط غير صحيح أو تم نقل الصفحة. يمكنك العودة إلى الرئيسية وتصفح الأفلام والمسلسلات.',
    backHome: 'العودة إلى الرئيسية',
  },
  en: {
    home: 'Home',
    liveTv: 'Live TV',
    request: 'Request',
    admin: 'Admin',
    account: 'Account',
    signIn: 'Sign in',
    signInShort: 'Sign in',
    logout: 'Sign out',
    skip: 'Skip to content',
    mainNav: 'Main navigation',
    quickNav: 'Quick navigation',
    language: 'Language',
    siteHome: 'EgyScribe, home page',
    rights: 'All rights reserved.',
    loading: 'Loading',
    notFoundTitle: 'Page not found',
    notFoundBody: 'The link is wrong or the page has moved. Head back home to browse movies and series.',
    backHome: 'Back to home',
  },
} as const;

const toLang = (lang: string): SeoLang => (lang === 'en' ? 'en' : 'ar');

/* ------------------------------------------------------------------ */
/*  السيو لكل صفحة (عنوان + وصف + noindex للصفحات الخاصة)               */
/*  صفحات /watch/:id تتولى عنوانها ووصفها بنفسها                        */
/* ------------------------------------------------------------------ */

type SeoEntry = {
  title: Record<SeoLang, string>;
  description: Record<SeoLang, string>;
  noindex?: boolean;
};

const seoRoutes: Record<string, SeoEntry> = {
  '/': {
    title: {
      ar: 'EgyScribe | أفلام ومسلسلات عربية وأجنبية أونلاين',
      en: 'EgyScribe | Arabic & International Movies and Series Online',
    },
    description: {
      ar: 'تصفّح أحدث الأفلام والمسلسلات العربية والمصرية والأجنبية على EgyScribe: القصة والتقييم والتصنيف وأسماء الممثلين، بتجربة سريعة وسلسة على الموبايل.',
      en: 'Browse the latest Arabic, Egyptian and international movies and TV series on EgyScribe: stories, ratings and categories, fast on any phone.',
    },
  },
  '/tv': {
    title: { ar: buildTitle('البث المباشر للقنوات'), en: buildTitle('Live TV Channels') },
    description: {
      ar: 'تصفّح قنوات البث المباشر على EgyScribe وتابع القنوات العربية والأجنبية من هاتفك أو حاسوبك.',
      en: 'Browse live channels on EgyScribe and follow Arabic and international TV from your phone or computer.',
    },
  },
  '/login': {
    title: { ar: buildTitle('تسجيل الدخول'), en: buildTitle('Sign in') },
    description: { ar: 'سجّل الدخول إلى حسابك في EgyScribe.', en: 'Sign in to your EgyScribe account.' },
    noindex: true,
  },
  '/register': {
    title: { ar: buildTitle('إنشاء حساب'), en: buildTitle('Create account') },
    description: { ar: 'أنشئ حسابك في EgyScribe مجاناً.', en: 'Create your EgyScribe account.' },
    noindex: true,
  },
  '/request': {
    title: { ar: buildTitle('اطلب فيلماً أو مسلسلاً'), en: buildTitle('Request a movie or series') },
    description: {
      ar: 'اطلب إضافة فيلم أو مسلسل إلى EgyScribe.',
      en: 'Request a movie or series to be added to EgyScribe.',
    },
    noindex: true,
  },
  '/admin': {
    title: { ar: buildTitle('لوحة التحكم'), en: buildTitle('Dashboard') },
    description: { ar: 'لوحة إدارة EgyScribe.', en: 'EgyScribe admin dashboard.' },
    noindex: true,
  },
  '/settings': {
    title: { ar: buildTitle('إعدادات الحساب'), en: buildTitle('Account settings') },
    description: { ar: 'إدارة إعدادات حسابك في EgyScribe.', en: 'Manage your EgyScribe account settings.' },
    noindex: true,
  },
};

const notFoundSeo: SeoEntry = {
  title: { ar: buildTitle('الصفحة غير موجودة'), en: buildTitle('Page not found') },
  description: { ar: 'الصفحة المطلوبة غير موجودة.', en: 'The requested page does not exist.' },
  noindex: true,
};

/** يزامن لغة الصفحة واتجاهها، ويحدّث السيو عند تغيّر المسار أو اللغة */
const DocumentManager: React.FC = () => {
  const { pathname } = useLocation();
  const { lang } = useLanguage();
  const code = toLang(lang);

  useEffect(() => {
    document.documentElement.lang = code;
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('egyscribe-lang', code);
    } catch {
      /* التخزين غير متاح (وضع التصفح الخاص): لا مشكلة */
    }
  }, [code]);

  useEffect(() => {
    const path = normalizePath(pathname);

    // صفحة الفيلم/المسلسل تضبط سيوها وبياناتها المنظّمة بنفسها
    if (path.startsWith('/watch/')) return;

    // أي بيانات منظّمة متبقية من صفحة فيلم سابقة يجب ألا تبقى على الصفحات الأخرى
    setJsonLd(MEDIA_JSONLD_ID, null);

    const entry = seoRoutes[path] ?? notFoundSeo;
    setSeo({
      title: entry.title[code],
      description: entry.description[code],
      lang: code,
      path,
      noindex: entry.noindex,
    });
  }, [pathname, code]);

  return null;
};

/** يعيد الصفحة لأعلاها عند كل انتقال */
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

/* ------------------------------------------------------------------ */
/*  المستخدم الحالي                                                    */
/* ------------------------------------------------------------------ */

const useCurrentUser = (pathname: string) => {
  const [user, setUser] = useState<User | null>(() => dataService.getCurrentUserSync());

  useEffect(() => {
    let active = true;
    const sync = () => {
      if (active) setUser(dataService.getCurrentUserSync());
    };

    // تحقق من صلاحية الجلسة مرة واحدة عند فتح الموقع (وليس عند كل انتقال)
    dataService
      .refreshUser()
      .then((u) => {
        if (active) setUser(u);
      })
      .catch(() => {});

    // تغيّر الحساب من تبويب آخر
    window.addEventListener('storage', sync);

    // تغيّر الحساب داخل نفس التبويب (الحدث storage لا يُطلق هنا)
    const original = localStorage.setItem;
    const patched = function (this: Storage, key: string, value: string) {
      original.call(this, key, value);
      if (key === 'eddit_current_user_cache') sync();
    };
    localStorage.setItem = patched;

    return () => {
      active = false;
      window.removeEventListener('storage', sync);
      if (localStorage.setItem === patched) localStorage.setItem = original;
    };
  }, []);

  // قراءة سريعة من الكاش عند الانتقال بين الصفحات
  useEffect(() => {
    setUser(dataService.getCurrentUserSync());
  }, [pathname]);

  return [user, setUser] as const;
};

/* ------------------------------------------------------------------ */
/*  عناصر التنقل                                                       */
/* ------------------------------------------------------------------ */

type NavItem = { to: string; label: string; icon: LucideIcon; live?: boolean };

const isActivePath = (pathname: string, to: string) =>
  to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(`${to}/`);

const LanguageSwitch: React.FC = () => {
  const { lang, setLang } = useLanguage();
  const code = toLang(lang);
  const t = ui[code];

  return (
    <div role="group" aria-label={t.language} className="flex items-center rounded-lg border border-line bg-surface p-0.5">
      {(['ar', 'en'] as const).map((value) => (
        <button
          key={value}
          type="button"
          lang={value}
          aria-pressed={code === value}
          onClick={() => setLang(value as Parameters<typeof setLang>[0])}
          className={`min-w-[44px] h-8 px-2.5 rounded-md text-xs font-bold transition-colors ${
            code === value ? 'bg-gold text-ink' : 'text-mute hover:text-ivory'
          }`}
        >
          {value === 'ar' ? 'عربي' : 'EN'}
        </button>
      ))}
    </div>
  );
};

type NavbarProps = {
  user: User | null;
  items: NavItem[];
  onLogout: () => void;
};

const Navbar: React.FC<NavbarProps> = ({ user, items, onLogout }) => {
  const { pathname } = useLocation();
  const { lang } = useLanguage();
  const t = ui[toLang(lang)];

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-ink/80 backdrop-blur-md pt-[env(safe-area-inset-top)]">
      <nav aria-label={t.mainNav} className="container mx-auto px-4 sm:px-6 h-16 md:h-20 flex items-center justify-between gap-3">
        <Link to="/" aria-label={t.siteHome} className="flex items-center gap-2.5 shrink-0">
          <span className="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-gold text-ink flex items-center justify-center">
            <Clapperboard className="w-5 h-5 md:w-6 md:h-6" aria-hidden="true" />
          </span>
          <span dir="ltr" className="text-xl md:text-2xl font-extrabold tracking-tight text-ivory">
            Egy<span className="text-gold">Scribe</span>
          </span>
        </Link>

        <div className="flex items-center gap-2 md:gap-4">
          {/* روابط سطح المكتب (على الهاتف تظهر في الشريط السفلي) */}
          <div className="hidden md:flex items-center gap-1">
            {items.map(({ to, label, icon: Icon, live }) => {
              const active = isActivePath(pathname, to);
              return (
                <Link
                  key={to}
                  to={to}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex items-center gap-2 h-10 px-3 rounded-lg text-sm font-semibold transition-colors ${
                    active ? 'bg-gold/10 text-gold' : 'text-mute hover:text-ivory hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  {label}
                  {live && <span className="w-2 h-2 rounded-full bg-red-500" aria-hidden="true" />}
                </Link>
              );
            })}
          </div>

          <LanguageSwitch />

          {user ? (
            <>
              <Link
                to="/settings"
                aria-label={t.account}
                title={user.username}
                className="hidden md:flex items-center gap-2 h-10 ps-1 pe-3 rounded-full border border-line hover:border-gold-deep transition-colors"
              >
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover" />
                ) : (
                  <span className="w-8 h-8 rounded-full bg-elevated flex items-center justify-center text-mute">
                    <UserIcon className="w-4 h-4" aria-hidden="true" />
                  </span>
                )}
                <span className="text-sm font-semibold text-ivory max-w-[120px] truncate">{user.username}</span>
              </Link>

              <button
                type="button"
                onClick={onLogout}
                aria-label={t.logout}
                title={t.logout}
                className="w-10 h-10 rounded-lg flex items-center justify-center text-mute hover:text-red-400 hover:bg-white/5 transition-colors"
              >
                <LogOut className="w-5 h-5 rtl:-scale-x-100" aria-hidden="true" />
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="hidden md:inline-flex items-center h-10 px-5 rounded-lg bg-gold text-ink font-bold hover:bg-gold-soft transition-colors"
            >
              {t.signIn}
            </Link>
          )}
        </div>
      </nav>
    </header>
  );
};

/** شريط التنقل السفلي: النمط الأنسب للإبهام على الهاتف */
const BottomNav: React.FC<{ items: NavItem[] }> = ({ items }) => {
  const { pathname } = useLocation();
  const { lang } = useLanguage();
  const t = ui[toLang(lang)];

  return (
    <nav
      aria-label={t.quickNav}
      className="md:hidden fixed bottom-0 inset-x-0 z-50 border-t border-line bg-ink/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map(({ to, label, icon: Icon, live }) => {
          const active = isActivePath(pathname, to);
          return (
            <li key={to}>
              <Link
                to={to}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center gap-1 h-16 text-[11px] font-semibold transition-colors ${
                  active ? 'text-gold' : 'text-mute active:text-ivory'
                }`}
              >
                <span className="relative">
                  <Icon className="w-6 h-6" aria-hidden="true" />
                  {live && <span className="absolute -top-0.5 -end-1 w-2 h-2 rounded-full bg-red-500" aria-hidden="true" />}
                </span>
                {label}
                {active && <span className="absolute top-0 inset-x-6 h-0.5 rounded-full bg-gold" aria-hidden="true" />}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

const Footer: React.FC = () => {
  const { lang } = useLanguage();
  const t = ui[toLang(lang)];

  return (
    <footer className="mt-auto border-t border-line bg-surface/60 backdrop-blur-xl pt-8 pb-24 md:pb-8">
      <div className="container mx-auto px-4 sm:px-6 text-center text-mute text-sm">
        <p>
          &copy; {new Date().getFullYear()} <span dir="ltr">EgyScribe</span>. {t.rights}
        </p>
      </div>
    </footer>
  );
};

/* ------------------------------------------------------------------ */
/*  حالات مساعدة                                                       */
/* ------------------------------------------------------------------ */

const RouteFallback: React.FC = () => {
  const { lang } = useLanguage();
  return (
    <div className="min-h-[50vh] flex items-center justify-center" role="status" aria-label={ui[toLang(lang)].loading}>
      <div className="boot-bar" aria-hidden="true" />
    </div>
  );
};

const NotFound: React.FC = () => {
  const { lang } = useLanguage();
  const t = ui[toLang(lang)];

  return (
    <section className="container mx-auto px-4 sm:px-6 py-20 md:py-28 text-center">
      <p dir="ltr" className="text-6xl md:text-7xl font-extrabold text-gold">
        404
      </p>
      <h1 className="mt-4 text-2xl md:text-3xl font-bold text-ivory">{t.notFoundTitle}</h1>
      <p className="mt-3 mx-auto max-w-md text-mute">{t.notFoundBody}</p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center justify-center min-h-[48px] px-6 rounded-xl bg-gold text-ink font-bold hover:bg-gold-soft transition-colors"
      >
        {t.backHome}
      </Link>
    </section>
  );
};

/* ------------------------------------------------------------------ */
/*  الهيكل العام                                                       */
/* ------------------------------------------------------------------ */

const Layout: React.FC = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { lang } = useLanguage();
  const t = ui[toLang(lang)];
  const [user, setUser] = useCurrentUser(pathname);

  const isAdmin = user?.role === 'admin' || user?.role === 'mod';

  const handleLogout = () => {
    dataService.logout();
    setUser(null);
    navigate('/login');
  };

  const mainItems: NavItem[] = [
    { to: '/', label: t.home, icon: House },
    { to: '/tv', label: t.liveTv, icon: Radio, live: true },
    ...(user ? [{ to: '/request', label: t.request, icon: MessageSquarePlus }] : []),
    ...(isAdmin ? [{ to: '/admin', label: t.admin, icon: LayoutGrid }] : []),
  ];

  const bottomItems: NavItem[] = [
    ...mainItems,
    user
      ? { to: '/settings', label: t.account, icon: UserIcon }
      : { to: '/login', label: t.signInShort, icon: LogIn },
  ];

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[100] focus:rounded-lg focus:bg-gold focus:px-4 focus:py-2 focus:font-bold focus:text-ink"
      >
        {t.skip}
      </a>

      <Navbar user={user} items={mainItems} onLogout={handleLogout} />

      <main id="main-content" tabIndex={-1} className="flex-grow relative z-10 outline-none">
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/tv" element={<Home isTvMode={true} />} />
            <Route path="/watch/:id" element={<Watch />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/request" element={<RequestContent />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>

      <Footer />
      <BottomNav items={bottomItems} />
    </>
  );
};

/*
 * BrowserRouter بدل HashRouter: محركات البحث تتجاهل كل ما بعد # في الرابط،
 * فكانت كل الصفحات (/#/watch/12) تُعامل كصفحة واحدة. الآن لكل فيلم رابط حقيقي.
 * يلزم إعداد الاستضافة لإعادة كل المسارات إلى index.html (انظر الملاحظات).
 */
const App: React.FC = () => {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <DocumentManager />
        <ScrollToTop />
        <Background3D>
          <Layout />
        </Background3D>
      </LanguageProvider>
    </BrowserRouter>
  );
};

export default App;
