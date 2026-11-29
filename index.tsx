import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

/* ------------------------------------------------------------------ */
/*  نصوص ثنائية اللغة للحالات الاستثنائية (تحميل / خطأ)                 */
/*  اللغة تُقرأ من <html lang> الذي يضبطه index.html قبل أول رسم        */
/* ------------------------------------------------------------------ */

type Lang = 'ar' | 'en';

const copy = {
  ar: {
    brandTagline: 'أفلام ومسلسلات عربية وأجنبية',
    errorTitle: 'تعذّر عرض الصفحة',
    errorBody: 'حدث خطأ غير متوقع. أعد تحميل الصفحة وسيعود كل شيء للعمل، وإن تكرر الأمر جرّب لاحقاً.',
    reload: 'إعادة تحميل الصفحة',
    home: 'العودة إلى الرئيسية',
    missingRoot: 'تعذّر تشغيل الموقع: العنصر الرئيسي غير موجود في الصفحة.',
  },
  en: {
    brandTagline: 'Arabic and international movies & series',
    errorTitle: "This page couldn't be displayed",
    errorBody: 'Something unexpected happened. Reload the page and it should work again. If it keeps happening, try again later.',
    reload: 'Reload page',
    home: 'Back to home',
    missingRoot: 'The site could not start: the root element is missing from the page.',
  },
} as const;

const getLang = (): Lang =>
  document.documentElement.lang?.toLowerCase().startsWith('en') ? 'en' : 'ar';

/* ------------------------------------------------------------------ */
/*  شاشة التحميل (مطابقة لما في index.html حتى لا يحدث قفز بصري)       */
/*  تظهر فقط إذا استخدم App مكوّنات lazy                              */
/* ------------------------------------------------------------------ */

const BootScreen: React.FC = () => (
  <div className="boot" role="status" aria-live="polite">
    <h1>
      Egy<span>Scribe</span>
    </h1>
    <p>{copy[getLang()].brandTagline}</p>
    <div className="boot-bar" aria-hidden="true" />
  </div>
);

/* ------------------------------------------------------------------ */
/*  حاجز الأخطاء: يمنع الشاشة البيضاء ويعرض رسالة واضحة وخطوة تالية     */
/* ------------------------------------------------------------------ */

type ErrorBoundaryState = { hasError: boolean };

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo) {
    console.error('[EgyScribe] Uncaught render error:', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    const t = copy[getLang()];

    return (
      <div className="boot" role="alert">
        <h1>
          Egy<span>Scribe</span>
        </h1>
        <h2 className="text-xl font-bold text-ivory mt-2">{t.errorTitle}</h2>
        <p className="max-w-md">{t.errorBody}</p>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mt-4 w-full max-w-xs sm:max-w-none sm:w-auto">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-[48px] px-6 rounded-xl bg-gold text-ink font-bold hover:bg-gold-soft active:scale-[0.98] transition"
          >
            {t.reload}
          </button>
          <a
            href="/"
            className="min-h-[48px] px-6 rounded-xl border border-line text-ivory font-semibold inline-flex items-center justify-center hover:border-gold-deep transition"
          >
            {t.home}
          </a>
        </div>
      </div>
    );
  }
}

/* ------------------------------------------------------------------ */
/*  التشغيل                                                            */
/* ------------------------------------------------------------------ */

const rootElement = document.getElementById('root');

if (!rootElement) {
  // رسالة مفهومة بدل شاشة فارغة، مع إبقاء الخطأ ظاهراً للمطوّر
  document.body.textContent = copy[getLang()].missingRoot;
  throw new Error('Could not find root element (#root) to mount to');
}

// يستبدل React محتوى شاشة التحميل الموجودة داخل #root بالتطبيق عند أول رسم
const root = ReactDOM.createRoot(rootElement);

root.render(
  <React.StrictMode>
    <ErrorBoundary>
      <React.Suspense fallback={<BootScreen />}>
        <App />
      </React.Suspense>
    </ErrorBoundary>
  </React.StrictMode>
);
