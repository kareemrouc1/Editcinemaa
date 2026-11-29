import React, { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { Language } from '../types';
import { DEFAULT_LANGUAGE, LANGUAGE_STORAGE_KEY } from '../constants';

/* ------------------------------------------------------------------ */
/*  القاموس: المفاتيح كما هي، فتبقى كل الصفحات تعمل دون تعديل           */
/*  الإنجليزية هي المرجع، والعربية مُلزَمة بنفس المفاتيح بالضبط           */
/* ------------------------------------------------------------------ */

const en = {
  browse: 'Browse',
  liveTv: 'Live TV',
  request: 'Request',
  admin: 'Admin',
  settings: 'Settings',
  login: 'Sign in',
  logout: 'Sign out',
  search_placeholder: 'Search titles...',
  search_channels: 'Search channels...',
  favorites: 'Favorites',
  history: 'History',
  all: 'All',
  hits: 'HITS',
  watch_now: 'Watch Now',
  quality: 'Quality',
  added_by: 'Added by',
  comments: 'Comments',
  post: 'Post',
  human_check: 'Human Check',
  episodes: 'Episodes',
  season: 'Season',
  episode: 'Episode',
  delete: 'Delete',
  edit: 'Edit',
  update: 'Update',
  cancel: 'Cancel',
  save: 'Save',
  title: 'Title',
  description: 'Description',
  categories: 'Categories',
  my_history: 'My Watch History',
  change_password: 'Change Password',
  avatar_url: 'Avatar URL',
  new_password: 'New Password',
  save_changes: 'Save Changes',
  no_content: 'No content found.',
  welcome_back: 'Welcome Back',
  create_account: 'Create Account',
  footer_text: 'EgyScribe. All rights reserved.',
  ban_user: 'Ban User',
  unban_user: 'Unban User',
  mark_hit: 'Mark as HIT',
  notifications: 'Notifications',
  add_notification: 'Add Notification',
  message: 'Message',
  sticky: 'Sticky (Always Visible)',
  dismissible: 'Dismissible',
  registered_at: 'Registered',
  last_active: 'Last Active',
  profile_stats: 'Profile Stats',
};

type Translations = typeof en;

// إن نقص أي مفتاح هنا سيظهر خطأ أنواع يحدد المفتاح الناقص
const ar: Translations = {
  browse: 'تصفّح',
  liveTv: 'البث المباشر',
  request: 'طلب محتوى',
  admin: 'الإدارة',
  settings: 'الإعدادات',
  login: 'تسجيل الدخول',
  logout: 'تسجيل الخروج',
  search_placeholder: 'ابحث عن فيلم أو مسلسل...',
  search_channels: 'ابحث عن قناة...',
  favorites: 'المفضلة',
  history: 'السجل',
  all: 'الكل',
  hits: 'الأكثر رواجاً',
  watch_now: 'شاهد الآن',
  quality: 'الجودة',
  added_by: 'أضافه',
  comments: 'التعليقات',
  post: 'نشر',
  human_check: 'التحقق البشري',
  episodes: 'الحلقات',
  season: 'الموسم',
  episode: 'الحلقة',
  delete: 'حذف',
  edit: 'تعديل',
  update: 'تحديث',
  cancel: 'إلغاء',
  save: 'حفظ',
  title: 'العنوان',
  description: 'الوصف',
  categories: 'التصنيفات',
  my_history: 'سجل مشاهداتي',
  change_password: 'تغيير كلمة المرور',
  avatar_url: 'رابط الصورة الشخصية',
  new_password: 'كلمة المرور الجديدة',
  save_changes: 'حفظ التغييرات',
  no_content: 'لا يوجد محتوى.',
  welcome_back: 'مرحباً بعودتك',
  create_account: 'إنشاء حساب',
  footer_text: 'EgyScribe. جميع الحقوق محفوظة.',
  ban_user: 'حظر المستخدم',
  unban_user: 'إلغاء حظر المستخدم',
  mark_hit: 'تمييز كأكثر رواجاً',
  notifications: 'الإشعارات',
  add_notification: 'إضافة إشعار',
  message: 'الرسالة',
  sticky: 'مثبّت (يظهر دائماً)',
  dismissible: 'قابل للإغلاق',
  registered_at: 'تاريخ التسجيل',
  last_active: 'آخر نشاط',
  profile_stats: 'إحصائيات الحساب',
};

const translations: Record<Language, Translations> = { ar, en };

export type TranslationKey = keyof Translations;

/* ------------------------------------------------------------------ */
/*  السياق                                                             */
/* ------------------------------------------------------------------ */

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  /** اتجاه الصفحة حسب اللغة */
  dir: 'rtl' | 'ltr';
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

/** يقرأ اللغة المحفوظة، وإلا يستخدم العربية (الافتراضية، وهي ما يراه محرك البحث) */
const readStoredLanguage = (): Language => {
  try {
    const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (stored === 'ar' || stored === 'en') return stored;
  } catch {
    /* التخزين غير متاح: نستخدم الافتراضي */
  }
  return DEFAULT_LANGUAGE;
};

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(readStoredLanguage);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      /* لا مشكلة: تبقى اللغة المختارة طوال الجلسة */
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey) => translations[lang][key] || translations.en[key] || key,
    [lang]
  );

  const value = useMemo<LanguageContextType>(
    () => ({ lang, setLang, t, dir: lang === 'ar' ? 'rtl' : 'ltr', isRTL: lang === 'ar' }),
    [lang, setLang, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};
