import { ContentItem, Language } from './types';

/* ------------------------------------------------------------------ */
/*  اللغة                                                              */
/* ------------------------------------------------------------------ */

/** اللغة الافتراضية: العربية (محركات البحث ترى هذه اللغة لأنها لا تملك تخزيناً محلياً) */
export const DEFAULT_LANGUAGE: Language = 'ar';

/** نفس المفتاح الذي يقرأه index.html ويكتبه App.tsx */
export const LANGUAGE_STORAGE_KEY = 'egyscribe-lang';

/* ------------------------------------------------------------------ */
/*  محتوى تجريبي (أفلام بلندر مفتوحة المصدر المرخّصة للعرض)             */
/*  التواريخ ثابتة حتى لا تتغير مع كل تحميل للصفحة                      */
/* ------------------------------------------------------------------ */

export const INITIAL_CONTENT: ContentItem[] = [
  {
    id: '1',
    type: 'movie',
    title: 'Big Buck Bunny',
    titleAr: 'بيغ باك باني',
    description: 'Big Buck Bunny tells the story of a giant rabbit with a heart bigger than himself.',
    descriptionAr: 'فيلم رسوم متحركة قصير يحكي قصة أرنب ضخم بقلب أكبر من حجمه.',
    thumbnailUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Big_buck_bunny_poster_big.jpg/800px-Big_buck_bunny_poster_big.jpg',
    streamUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    categories: ['Comedy', 'Animation'],
    year: 2008,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: '2',
    type: 'movie',
    title: 'Sintel',
    titleAr: 'سينتل',
    description: 'Sintel is an independently produced short film, initiated by the Blender Foundation.',
    descriptionAr: 'فيلم قصير مستقل الإنتاج، أطلقته مؤسسة بلندر.',
    thumbnailUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Sintel_poster.jpg/800px-Sintel_poster.jpg',
    streamUrl: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8',
    categories: ['Fantasy', 'Animation'],
    year: 2010,
    addedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: '3',
    type: 'series',
    title: 'Tears of Steel',
    titleAr: 'دموع الفولاذ',
    description:
      'A group of warriors and scientists gather at the "Oude Kerk" in Amsterdam to stage a crucial event from the past.',
    descriptionAr: 'مجموعة من المحاربين والعلماء تجتمع في كنيسة «أودي كيرك» في أمستردام لإعادة تمثيل حدث حاسم من الماضي.',
    thumbnailUrl:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a2/Tears_of_Steel_poster.jpg/800px-Tears_of_Steel_poster.jpg',
    categories: ['Sci-Fi', 'Action'],
    year: 2012,
    addedAt: '2026-01-01T00:00:00.000Z',
    episodes: [
      {
        id: 'e1',
        title: 'The Beginning',
        titleAr: 'البداية',
        seasonNumber: 1,
        episodeNumber: 1,
        streamUrl: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8', // Placeholder stream
      },
      {
        id: 'e2',
        title: 'The Conflict',
        titleAr: 'الصراع',
        seasonNumber: 1,
        episodeNumber: 2,
        streamUrl: 'https://bitdash-a.akamaihd.net/content/sintel/hls/playlist.m3u8', // Placeholder stream
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/*  التخزين والإدارة                                                   */
/* ------------------------------------------------------------------ */

/**
 * ملاحظة: القيمة القديمة تُركت كما هي عمداً. تغييرها يمسح كل ما حفظه المتصفح من
 * محتوى وحسابات. سنغيّرها إلى اسم EgyScribe مع ترحيل البيانات عند تعديل dataService.
 */
export const STORAGE_KEY = 'eddit_site_db_v2';

/**
 * تحذير أمني: أي قيمة هنا تُضمَّن في ملفات الموقع ويراها أي زائر (F12).
 * كلمة مرور المدير يجب أن تُتحقق على الخادم وليس في المتصفح. سنعالج ذلك مع dataService.
 */
export const ADMIN_PASSWORD = 'admin'; // Simple password for demo
