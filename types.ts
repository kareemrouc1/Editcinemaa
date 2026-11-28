export type ContentType = 'movie' | 'series' | 'tv';
export type QualityType = '4K' | '1080p' | '720p' | 'CAM' | 'DVD';

// --- LANGUAGE ---
// العربية هي الافتراضية للموقع، والإنجليزية بديلة
export type Language = 'ar' | 'en';

export interface Episode {
  id: string;
  title: string;
  /** عنوان الحلقة بالعربية (اختياري، يُستخدم عند عرض الموقع بالعربية) */
  titleAr?: string;
  seasonNumber: number;
  episodeNumber: number;
  streamUrl: string;
}

export interface ContentItem {
  id: string;
  type: ContentType;
  /** العنوان الأصلي/الإنجليزي */
  title: string;
  /** العنوان بالعربية: مهم جداً لظهور العمل في نتائج البحث العربية */
  titleAr?: string;
  description: string;
  /** الوصف بالعربية: يظهر في الصفحة ووصف السيو عند اللغة العربية */
  descriptionAr?: string;
  thumbnailUrl: string;
  categories: string[];
  addedAt: string;
  /** سنة الإنتاج (تُستخدم في السيو وبيانات Schema.org) */
  year?: number;
  isHit?: boolean;
  quality?: QualityType;
  addedBy?: string; // Admin/Mod who added it
  // Specific to Movie & TV
  streamUrl?: string;
  // Specific to Series
  episodes?: Episode[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
}

export interface ChatState {
  messages: ChatMessage[];
  isLoading: boolean;
  isOpen: boolean;
}

/**
 * مفاتيح التصنيفات ثابتة (إنجليزية) حتى تبقى البيانات المحفوظة صالحة.
 * الأسماء المعروضة للمستخدم تأتي من CATEGORY_LABELS عبر categoryLabel().
 */
export const CATEGORIES = [
  'Action',
  'Adventure',
  'Animation',
  'Anime',
  'Comedy',
  'Crime',
  'Documentary',
  'Drama',
  'Family',
  'Fantasy',
  'Horror',
  'Romance',
  'Sci-Fi',
  'Thriller',
  'News',
  'Sports',
  'Kids',
  'Music',
];

export const CATEGORY_LABELS: Record<string, Record<Language, string>> = {
  Action: { ar: 'أكشن', en: 'Action' },
  Adventure: { ar: 'مغامرات', en: 'Adventure' },
  Animation: { ar: 'رسوم متحركة', en: 'Animation' },
  Anime: { ar: 'أنمي', en: 'Anime' },
  Comedy: { ar: 'كوميديا', en: 'Comedy' },
  Crime: { ar: 'جريمة', en: 'Crime' },
  Documentary: { ar: 'وثائقي', en: 'Documentary' },
  Drama: { ar: 'دراما', en: 'Drama' },
  Family: { ar: 'عائلي', en: 'Family' },
  Fantasy: { ar: 'فانتازيا', en: 'Fantasy' },
  Horror: { ar: 'رعب', en: 'Horror' },
  Romance: { ar: 'رومانسي', en: 'Romance' },
  'Sci-Fi': { ar: 'خيال علمي', en: 'Sci-Fi' },
  Thriller: { ar: 'إثارة وتشويق', en: 'Thriller' },
  News: { ar: 'أخبار', en: 'News' },
  Sports: { ar: 'رياضة', en: 'Sports' },
  Kids: { ar: 'أطفال', en: 'Kids' },
  Music: { ar: 'موسيقى', en: 'Music' },
};

/** الاسم المعروض للتصنيف حسب اللغة (إن لم يوجد ترجمة يُعرض كما هو) */
export const categoryLabel = (category: string, lang: Language): string =>
  CATEGORY_LABELS[category]?.[lang] ?? category;

/** العنوان حسب اللغة، مع الرجوع للأصلي إن لم تتوفر ترجمة عربية */
export const localizedTitle = (item: Pick<ContentItem, 'title' | 'titleAr'>, lang: Language): string =>
  lang === 'ar' && item.titleAr ? item.titleAr : item.title;

/** الوصف حسب اللغة، مع الرجوع للأصلي إن لم تتوفر ترجمة عربية */
export const localizedDescription = (
  item: Pick<ContentItem, 'description' | 'descriptionAr'>,
  lang: Language
): string => (lang === 'ar' && item.descriptionAr ? item.descriptionAr : item.description);

/** عنوان الحلقة حسب اللغة */
export const localizedEpisodeTitle = (episode: Pick<Episode, 'title' | 'titleAr'>, lang: Language): string =>
  lang === 'ar' && episode.titleAr ? episode.titleAr : episode.title;

// --- AUTH & FEATURES ---

export type UserRole = 'admin' | 'mod' | 'user';

export interface WatchHistoryItem {
  timestamp: number;
  duration: number;
  lastWatched: string;
}

export interface User {
  id: string;
  username: string;
  password: string;
  email?: string;
  role: UserRole;
  isBanned?: boolean;
  avatarUrl?: string;
  favorites: string[];
  watchHistory: Record<string, WatchHistoryItem>;
  // Stats
  registeredAt: string;
  lastActive: string;
  // Points System
  points: number;
  awardedContentIds: string[]; // Track which content gave points
}

export interface Comment {
  id: string;
  contentId: string;
  userId: string;
  username: string;
  userRole?: UserRole;
  userAvatar?: string;
  text: string;
  createdAt: string;
}

export interface ContentRequest {
  id: string;
  userId: string;
  username: string;
  title: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

// --- NOTIFICATIONS ---
export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  isSticky: boolean;
  createdAt: string;
}

export interface SiteSettings {
  discordLink: string;
}
