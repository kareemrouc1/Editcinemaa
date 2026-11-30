import React, { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Plus,
  Trash2,
  Download,
  Upload,
  Video,
  Tv,
  X,
  Radio,
  Edit2,
  Save,
  Star,
  Users,
  MessageSquarePlus,
  Check,
  XCircle,
  Shield,
  Ban,
  Bell,
  Pin,
  Settings as SettingsIcon,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { dataService } from '../services/dataService';
import {
  ContentItem,
  Episode,
  CATEGORIES,
  ContentType,
  User,
  ContentRequest,
  QualityType,
  SystemNotification,
  UserRole,
  categoryLabel,
  localizedTitle,
} from '../types';
import { useLanguage } from '../contexts/LanguageContext';

/** اسم حساب المالك الذي يرى تبويب المستخدمين. غيّره إلى اسم حسابك الفعلي */
const OWNER_USERNAME = 'eddit';

type AdminTab = 'content' | 'requests' | 'notifications' | 'settings' | 'users';
type Notice = { kind: 'success' | 'error'; text: string } | null;

/* ------------------------------------------------------------------ */
/*  النصوص (عربي / إنجليزي)                                             */
/* ------------------------------------------------------------------ */

const ui = {
  ar: {
    panel: 'لوحة الإدارة',
    loggedAs: 'المستخدم',
    serverOnline: 'متصل بالخادم',
    localMode: 'وضع محلي',
    localWarning: 'التغييرات تُحفظ في هذا المتصفح فقط ولن يراها الزوار. تحقق من عمل الخادم (api.php).',
    nav: 'أقسام لوحة الإدارة',
    tabContent: 'المحتوى',
    tabRequests: 'الطلبات',
    tabNotifs: 'الإشعارات',
    tabSettings: 'إعدادات الموقع',
    tabUsers: 'المستخدمون',
    typeMovie: 'فيلم',
    typeSeries: 'مسلسل',
    typeTv: 'بث مباشر',
    editingMode: 'وضع التعديل',
    titleOriginal: 'العنوان الأصلي / الإنجليزي',
    titleAr: 'العنوان بالعربية',
    titleArHint: 'يظهر في الموقع العربي وفي نتائج البحث، وهو مهم جداً للسيو.',
    year: 'سنة الإنتاج',
    poster: 'رابط صورة الملصق',
    posterHint: 'يفضّل ملصق عمودي بنسبة 2:3.',
    descOriginal: 'الوصف الأصلي / الإنجليزي',
    descAr: 'الوصف بالعربية',
    streamUrl: 'رابط البث (m3u8)',
    season: 'الموسم',
    episodeNo: 'رقم الحلقة',
    epTitle: 'عنوان الحلقة',
    epTitleAr: 'عنوان الحلقة بالعربية',
    epUrl: 'رابط الحلقة (m3u8)',
    addEpisode: 'إضافة الحلقة',
    removeEpisode: 'حذف الحلقة',
    backup: 'نسخة احتياطية',
    restore: 'استعادة',
    contentCount: (n: number) => `المحتوى (${n})`,
    noContent: 'لا يوجد محتوى بعد.',
    noArabic: 'بلا عنوان عربي',
    confirmDelete: 'هل تريد حذف هذا المحتوى نهائياً؟',
    confirmDeleteRequest: 'هل تريد حذف هذا الطلب؟',
    confirmRestore: 'ستستبدل الاستعادة البيانات الحالية. هل تريد المتابعة؟',
    saved: 'تمت الإضافة بنجاح',
    updated: 'تم التحديث بنجاح',
    deleted: 'تم الحذف',
    importOk: 'تمت استعادة البيانات بنجاح',
    importFail: 'فشلت الاستعادة. تحقق من صيغة الملف أو صلاحيات الخادم.',
    needStream: 'رابط البث مطلوب',
    needEpisode: 'أضف حلقة واحدة على الأقل للمسلسل',
    badYear: 'سنة الإنتاج غير صالحة',
    settingsSaved: 'تم حفظ الإعدادات',
    badLink: 'الرابط غير صالح',
    genericError: 'حدث خطأ. حاول مرة أخرى.',
    loading: 'جارٍ التحميل',
    requestUser: 'مقدّم الطلب',
    pending: 'قيد المراجعة',
    approved: 'تمت الموافقة',
    rejected: 'مرفوض',
    approve: 'قبول الطلب',
    reject: 'رفض الطلب',
    noRequests: 'لا توجد طلبات.',
    noNotifs: 'لا توجد إشعارات.',
    stickyBadge: 'مثبّت',
    deleteNotif: 'حذف الإشعار',
    siteSettings: 'إعدادات الموقع',
    communityLink: 'رابط مجتمع تيليجرام',
    communityHint: 'يظهر للزوار كزر في الصفحة الرئيسية. يقبل رابط تيليجرام أو ديسكورد.',
    saveSettings: 'حفظ الإعدادات',
    noEmail: 'بلا بريد إلكتروني',
    active: 'نشط',
    banned: 'محظور',
    roleUser: 'مستخدم',
    roleMod: 'مشرف',
    roleAdmin: 'مدير',
    editUser: 'تعديل المستخدم',
    email: 'البريد الإلكتروني',
    role: 'الصلاحية',
    close: 'إغلاق',
  },
  en: {
    panel: 'Admin Panel',
    loggedAs: 'User',
    serverOnline: 'Server online',
    localMode: 'Local mode',
    localWarning: 'Changes are saved in this browser only and visitors will not see them. Check that the server (api.php) is running.',
    nav: 'Admin sections',
    tabContent: 'Content',
    tabRequests: 'Requests',
    tabNotifs: 'Notifications',
    tabSettings: 'Site settings',
    tabUsers: 'Users',
    typeMovie: 'Movie',
    typeSeries: 'Series',
    typeTv: 'Live TV',
    editingMode: 'Editing mode',
    titleOriginal: 'Original / English title',
    titleAr: 'Arabic title',
    titleArHint: 'Shown on the Arabic site and in search results. Very important for SEO.',
    year: 'Release year',
    poster: 'Poster image URL',
    posterHint: 'A vertical 2:3 poster works best.',
    descOriginal: 'Original / English description',
    descAr: 'Arabic description',
    streamUrl: 'Stream URL (m3u8)',
    season: 'Season',
    episodeNo: 'Episode number',
    epTitle: 'Episode title',
    epTitleAr: 'Arabic episode title',
    epUrl: 'Episode URL (m3u8)',
    addEpisode: 'Add episode',
    removeEpisode: 'Remove episode',
    backup: 'Backup',
    restore: 'Restore',
    contentCount: (n: number) => `Content (${n})`,
    noContent: 'No content yet.',
    noArabic: 'No Arabic title',
    confirmDelete: 'Delete this content permanently?',
    confirmDeleteRequest: 'Remove this request?',
    confirmRestore: 'Restoring will replace the current data. Continue?',
    saved: 'Added successfully',
    updated: 'Updated successfully',
    deleted: 'Deleted',
    importOk: 'Data restored successfully',
    importFail: 'Restore failed. Check the file format or server permissions.',
    needStream: 'Stream URL is required',
    needEpisode: 'Add at least one episode for a series',
    badYear: 'Invalid release year',
    settingsSaved: 'Settings saved',
    badLink: 'Invalid link',
    genericError: 'Something went wrong. Please try again.',
    loading: 'Loading',
    requestUser: 'Requested by',
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
    approve: 'Approve request',
    reject: 'Reject request',
    noRequests: 'No requests.',
    noNotifs: 'No active notifications.',
    stickyBadge: 'Sticky',
    deleteNotif: 'Delete notification',
    siteSettings: 'Site settings',
    communityLink: 'Telegram community link',
    communityHint: 'Shown to visitors as a button on the home page. Telegram or Discord links work.',
    saveSettings: 'Save settings',
    noEmail: 'No email',
    active: 'Active',
    banned: 'Banned',
    roleUser: 'User',
    roleMod: 'Moderator',
    roleAdmin: 'Admin',
    editUser: 'Edit user',
    email: 'Email',
    role: 'Role',
    close: 'Close',
  },
};

/* ------------------------------------------------------------------ */
/*  أدوات ومكوّنات صغيرة                                               */
/* ------------------------------------------------------------------ */

const inputCls =
  'h-11 w-full rounded-xl border border-line bg-ink px-4 text-base text-ivory placeholder:text-mute focus:border-gold focus:outline-none sm:text-sm';
const textareaCls =
  'w-full rounded-xl border border-line bg-ink px-4 py-2.5 text-base text-ivory placeholder:text-mute focus:border-gold focus:outline-none sm:text-sm';
const cardCls = 'rounded-2xl border border-line bg-surface p-4 sm:p-6';
const iconBtn =
  'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors';

const toPositiveInt = (value: string) => Math.max(1, Number.parseInt(value, 10) || 1);

/** يقبل http/https فقط ويُكمل https:// إن غابت. يعيد null إن كان الرابط غير صالح */
const parseHttpUrl = (raw: string): string | null => {
  const value = raw.trim();
  if (!value) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null;
  } catch {
    return null;
  }
};

const Field: React.FC<{ label: string; htmlFor: string; hint?: string; children: React.ReactNode }> = ({
  label,
  htmlFor,
  hint,
  children,
}) => (
  <div>
    <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-ivory">
      {label}
    </label>
    {children}
    {hint && <p className="mt-1 text-xs text-mute">{hint}</p>}
  </div>
);

const Switch: React.FC<{ checked: boolean; onChange: (value: boolean) => void; label: string }> = ({
  checked,
  onChange,
  label,
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="flex min-h-[48px] w-full items-center gap-3 rounded-xl border border-line bg-ink px-3 text-start"
  >
    <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? 'bg-gold' : 'bg-line'}`}>
      <span className={`absolute top-1 h-4 w-4 rounded-full bg-ivory transition-all ${checked ? 'start-6' : 'start-1'}`} />
    </span>
    <span className={`text-sm font-semibold ${checked ? 'text-gold' : 'text-mute'}`}>{label}</span>
  </button>
);

/* ------------------------------------------------------------------ */
/*  الصفحة                                                             */
/* ------------------------------------------------------------------ */

const Admin: React.FC = () => {
  const navigate = useNavigate();
  const { t, lang } = useLanguage();
  const text = ui[lang];
  const locale = lang === 'ar' ? 'ar-EG' : 'en-US';

  const [user, setUser] = useState<User | null>(null);
  const [dbStatus, setDbStatus] = useState<'online' | 'offline'>('offline');
  const [dataLoading, setDataLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const noticeTimer = useRef<number | undefined>(undefined);

  const [contentList, setContentList] = useState<ContentItem[]>([]);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [requestsList, setRequestsList] = useState<ContentRequest[]>([]);
  const [notifList, setNotifList] = useState<SystemNotification[]>([]);
  const [communityLink, setCommunityLink] = useState('');

  const [adminTab, setAdminTab] = useState<AdminTab>('content');

  // نموذج المحتوى
  const formCardRef = useRef<HTMLDivElement>(null);
  const restoreInputRef = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeTypeTab, setActiveTypeTab] = useState<ContentType>('movie');

  const [title, setTitle] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [description, setDescription] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [year, setYear] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [streamUrl, setStreamUrl] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [isHit, setIsHit] = useState(false);
  const [quality, setQuality] = useState<QualityType>('1080p');

  // نموذج الإشعارات
  const [notifTitle, setNotifTitle] = useState('');
  const [notifMsg, setNotifMsg] = useState('');
  const [notifSticky, setNotifSticky] = useState(false);

  // نافذة تعديل المستخدم
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editUserAvatar, setEditUserAvatar] = useState('');
  const [editUserEmail, setEditUserEmail] = useState('');
  const [editUserRole, setEditUserRole] = useState<UserRole>('user');

  // المسلسلات
  const [tempEpisodes, setTempEpisodes] = useState<Episode[]>([]);
  const [epTitle, setEpTitle] = useState('');
  const [epTitleAr, setEpTitleAr] = useState('');
  const [epSeason, setEpSeason] = useState(1);
  const [epNumber, setEpNumber] = useState(1);
  const [epUrl, setEpUrl] = useState('');

  const showNotice = (kind: 'success' | 'error', message: string) => {
    setNotice({ kind, text: message });
    window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(null), 3500);
  };

  useEffect(() => () => window.clearTimeout(noticeTimer.current), []);

  const refreshData = async () => {
    try {
      const [content, users, requests, notifs] = await Promise.all([
        dataService.getContent(),
        dataService.getUsers(),
        dataService.getRequests(),
        dataService.getNotifications(),
      ]);
      setContentList(content);
      setUsersList(users);
      setRequestsList(requests);
      setNotifList(notifs);
    } catch (error) {
      console.error('[EgyScribe] Failed to load admin data', error);
      showNotice('error', text.genericError);
    }
  };

  const checkHealth = async () => {
    try {
      const health = await dataService.checkHealth();
      setDbStatus(health && health.status === 'online' ? 'online' : 'offline');
    } catch {
      setDbStatus('offline');
    }

    try {
      const settings = await dataService.getSettings();
      if (settings) setCommunityLink(settings.discordLink ?? '');
    } catch {
      /* الإعدادات غير متاحة: يبقى الحقل فارغاً */
    }
  };

  useEffect(() => {
    const currentUser = dataService.getCurrentUserSync();
    if (!currentUser || (currentUser.role !== 'admin' && currentUser.role !== 'mod')) {
      navigate('/login', { replace: true });
      return;
    }
    setUser(currentUser);
    refreshData().finally(() => setDataLoading(false));
    checkHealth();
  }, [navigate]);

  // إغلاق نافذة المستخدم بمفتاح Esc
  useEffect(() => {
    if (!editingUser) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEditingUser(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [editingUser]);

  /* ---------------------------- المحتوى ---------------------------- */

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) => (prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]));
  };

  const addEpisode = () => {
    if (!epTitle.trim() || !epUrl.trim()) return;
    const newEp: Episode = {
      id: Math.random().toString(36).slice(2, 9),
      title: epTitle.trim(),
      titleAr: epTitleAr.trim(),
      seasonNumber: epSeason,
      episodeNumber: epNumber,
      streamUrl: epUrl.trim(),
    };
    setTempEpisodes((prev) =>
      [...prev, newEp].sort((a, b) => a.seasonNumber * 100 + a.episodeNumber - (b.seasonNumber * 100 + b.episodeNumber))
    );
    setEpTitle('');
    setEpTitleAr('');
    setEpUrl('');
    setEpNumber((prev) => prev + 1);
  };

  const removeEpisode = (id: string) => {
    setTempEpisodes((prev) => prev.filter((e) => e.id !== id));
  };

  const resetForm = () => {
    setTitle('');
    setTitleAr('');
    setDescription('');
    setDescriptionAr('');
    setYear('');
    setThumbnailUrl('');
    setStreamUrl('');
    setTempEpisodes([]);
    setSelectedCategories([]);
    setEpTitle('');
    setEpTitleAr('');
    setEpUrl('');
    setEpSeason(1);
    setEpNumber(1);
    setIsHit(false);
    setQuality('1080p');
  };

  const startEdit = (item: ContentItem) => {
    setIsEditing(true);
    setEditingId(item.id);
    setActiveTypeTab(item.type);
    setTitle(item.title);
    setTitleAr(item.titleAr || '');
    setDescription(item.description);
    setDescriptionAr(item.descriptionAr || '');
    setYear(item.year ? String(item.year) : '');
    setThumbnailUrl(item.thumbnailUrl);
    setSelectedCategories(item.categories);
    setIsHit(!!item.isHit);
    setQuality(item.quality || '1080p');

    if (item.type === 'series') {
      setStreamUrl('');
      setTempEpisodes(item.episodes || []);
    } else {
      setStreamUrl(item.streamUrl || '');
      setTempEpisodes([]);
    }

    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setEditingId(null);
    resetForm();
  };

  const handleSubmitContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;

    const cleanTitle = title.trim();
    if (!cleanTitle) return;

    let yearNumber: number | undefined;
    if (activeTypeTab !== 'tv' && year.trim()) {
      yearNumber = Number.parseInt(year, 10);
      if (!Number.isFinite(yearNumber) || yearNumber < 1900 || yearNumber > new Date().getFullYear() + 2) {
        showNotice('error', text.badYear);
        return;
      }
    }

    // نرسل النصوص العربية كنص فارغ عند مسحها حتى يمكن حذفها عند التعديل
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const payload: any = {
      title: cleanTitle,
      titleAr: titleAr.trim(),
      description: description.trim(),
      descriptionAr: descriptionAr.trim(),
      thumbnailUrl: thumbnailUrl.trim(),
      categories: selectedCategories,
      type: activeTypeTab,
      isHit,
      quality,
      year: yearNumber,
    };

    if (activeTypeTab === 'movie' || activeTypeTab === 'tv') {
      if (!streamUrl.trim()) {
        showNotice('error', text.needStream);
        return;
      }
      payload.streamUrl = streamUrl.trim();
    } else {
      if (tempEpisodes.length === 0) {
        showNotice('error', text.needEpisode);
        return;
      }
      payload.episodes = tempEpisodes;
    }

    setBusy(true);
    try {
      if (isEditing && editingId) {
        await dataService.updateContent(editingId, payload);
        showNotice('success', text.updated);
      } else {
        await dataService.saveContent(payload);
        showNotice('success', text.saved);
      }
      setIsEditing(false);
      setEditingId(null);
      resetForm();
      await refreshData();
    } catch (error) {
      console.error('[EgyScribe] Failed to save content', error);
      showNotice('error', text.genericError);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteContent = async (id: string) => {
    if (!window.confirm(text.confirmDelete)) return;
    try {
      await dataService.deleteContent(id);
      showNotice('success', text.deleted);
      await refreshData();
    } catch (error) {
      console.error('[EgyScribe] Failed to delete content', error);
      showNotice('error', text.genericError);
    }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      if (await dataService.importDB(content)) {
        showNotice('success', text.importOk);
        refreshData();
      } else {
        showNotice('error', text.importFail);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  /* ---------------------------- الطلبات ---------------------------- */

  const handleRequestStatus = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await dataService.updateRequestStatus(id, status);
      await refreshData();
    } catch (error) {
      console.error('[EgyScribe] Failed to update request', error);
      showNotice('error', text.genericError);
    }
  };

  const handleDeleteRequest = async (id: string) => {
    if (!window.confirm(text.confirmDeleteRequest)) return;
    try {
      await dataService.deleteRequest(id);
      showNotice('success', text.deleted);
      await refreshData();
    } catch (error) {
      console.error('[EgyScribe] Failed to delete request', error);
      showNotice('error', text.genericError);
    }
  };

  /* --------------------------- المستخدمون -------------------------- */

  const handleBanToggle = async (targetUser: User) => {
    if (user?.role !== 'admin') return;
    try {
      await dataService.adminUpdateUser(targetUser.id, { isBanned: !targetUser.isBanned });
      await refreshData();
    } catch (error) {
      console.error('[EgyScribe] Failed to update user', error);
      showNotice('error', text.genericError);
    }
  };

  const openEditUser = (u: User) => {
    setEditingUser(u);
    setEditUserAvatar(u.avatarUrl || '');
    setEditUserEmail(u.email || '');
    setEditUserRole(u.role);
  };

  const saveEditUser = async () => {
    if (!editingUser) return;
    try {
      await dataService.adminUpdateUser(editingUser.id, {
        avatarUrl: editUserAvatar,
        email: editUserEmail,
        role: editUserRole,
      });
      setEditingUser(null);
      await refreshData();
    } catch (error) {
      console.error('[EgyScribe] Failed to save user', error);
      showNotice('error', text.genericError);
    }
  };

  /* ---------------------------- الإشعارات --------------------------- */

  const handleAddNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTitle.trim() || !notifMsg.trim()) return;
    try {
      await dataService.addNotification(notifTitle.trim(), notifMsg.trim(), notifSticky);
      setNotifTitle('');
      setNotifMsg('');
      setNotifSticky(false);
      showNotice('success', text.saved);
      await refreshData();
    } catch (error) {
      console.error('[EgyScribe] Failed to add notification', error);
      showNotice('error', text.genericError);
    }
  };

  const handleDeleteNotif = async (id: string) => {
    try {
      await dataService.deleteNotification(id);
      await refreshData();
    } catch (error) {
      console.error('[EgyScribe] Failed to delete notification', error);
      showNotice('error', text.genericError);
    }
  };

  /* ----------------------------- الإعدادات -------------------------- */

  const handleSaveSettings = async () => {
    const raw = communityLink.trim();
    const normalized = raw ? parseHttpUrl(raw) : '';
    if (normalized === null) {
      showNotice('error', text.badLink);
      return;
    }
    try {
      // اسم الحقل ما زال discordLink داخل البيانات، وسنعيد تسميته مع dataService
      await dataService.saveSettings({ discordLink: normalized });
      setCommunityLink(normalized);
      showNotice('success', text.settingsSaved);
    } catch (error) {
      console.error('[EgyScribe] Failed to save settings', error);
      showNotice('error', text.genericError);
    }
  };

  if (!user) return null;

  /* ------------------------------ العرض ----------------------------- */

  const isOwner = user.username === OWNER_USERNAME;
  const pendingCount = requestsList.filter((r) => r.status === 'pending').length;
  const formatDate = (iso: string) => new Date(iso).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' });

  const typeLabel = (type: ContentType) => (type === 'tv' ? text.typeTv : type === 'series' ? text.typeSeries : text.typeMovie);
  const roleLabel = (role: UserRole) => (role === 'admin' ? text.roleAdmin : role === 'mod' ? text.roleMod : text.roleUser);
  const requestStatusLabel = (status: ContentRequest['status']) =>
    status === 'approved' ? text.approved : status === 'rejected' ? text.rejected : text.pending;

  const tabs: { id: AdminTab; label: string; icon: LucideIcon; badge?: number }[] = [
    { id: 'content', label: text.tabContent, icon: Video },
    { id: 'requests', label: text.tabRequests, icon: MessageSquarePlus, badge: pendingCount },
    { id: 'notifications', label: text.tabNotifs, icon: Bell },
    { id: 'settings', label: text.tabSettings, icon: SettingsIcon },
    ...(isOwner ? [{ id: 'users' as AdminTab, label: text.tabUsers, icon: Users }] : []),
  ];

  const typeTabs: { value: ContentType; label: string; icon: LucideIcon }[] = [
    { value: 'movie', label: text.typeMovie, icon: Video },
    { value: 'series', label: text.typeSeries, icon: Tv },
    { value: 'tv', label: text.typeTv, icon: Radio },
  ];

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6 md:py-12">
      {/* إشعار علوي مؤقت */}
      {notice && (
        <div
          role={notice.kind === 'error' ? 'alert' : 'status'}
          className={`fixed inset-x-4 bottom-24 z-[60] rounded-xl border px-4 py-3 text-sm font-semibold shadow-lg md:inset-x-auto md:bottom-6 md:start-6 ${
            notice.kind === 'error'
              ? 'border-red-500/40 bg-red-950 text-red-200'
              : 'border-gold/40 bg-surface text-ivory'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* نافذة تعديل المستخدم */}
      {editingUser && (
        <div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-ink/80 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={() => setEditingUser(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-user-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-2xl border border-line bg-surface p-5 pb-[calc(1.25rem_+_env(safe-area-inset-bottom))] sm:rounded-2xl sm:pb-5"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 id="edit-user-title" className="text-lg font-bold text-ivory">
                {text.editUser}: <span dir="auto">{editingUser.username}</span>
              </h2>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                aria-label={text.close}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-mute hover:bg-white/5 hover:text-ivory"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-4">
              <Field label={t('avatar_url')} htmlFor="eu-avatar">
                <input id="eu-avatar" dir="ltr" type="text" value={editUserAvatar} onChange={(e) => setEditUserAvatar(e.target.value)} className={inputCls} />
              </Field>
              <Field label={text.email} htmlFor="eu-email">
                <input id="eu-email" dir="ltr" type="email" value={editUserEmail} onChange={(e) => setEditUserEmail(e.target.value)} className={inputCls} />
              </Field>
              <Field label={text.role} htmlFor="eu-role">
                <select id="eu-role" value={editUserRole} onChange={(e) => setEditUserRole(e.target.value as UserRole)} className={inputCls}>
                  <option value="user">{text.roleUser}</option>
                  <option value="mod">{text.roleMod}</option>
                  <option value="admin">{text.roleAdmin}</option>
                </select>
              </Field>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setEditingUser(null)} className="min-h-[48px] flex-1 rounded-xl border border-line font-semibold text-ivory hover:border-gold-deep">
                  {t('cancel')}
                </button>
                <button type="button" onClick={saveEditUser} className="min-h-[48px] flex-1 rounded-xl bg-gold font-bold text-ink hover:bg-gold-soft">
                  {t('save')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* العنوان والحالة */}
      <header className="mb-6 md:mb-8">
        <h1 className="flex items-center gap-3 text-2xl font-extrabold text-ivory md:text-3xl">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/15 text-gold">
            <Shield className="h-5 w-5" aria-hidden="true" />
          </span>
          {text.panel}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
          <p className="text-mute">
            {text.loggedAs}: <span className="font-bold text-ivory">{user.username}</span>
          </p>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold ${
              dbStatus === 'online'
                ? 'border-green-500/30 bg-green-500/10 text-green-400'
                : 'border-red-500/30 bg-red-500/10 text-red-400'
            }`}
          >
            {dbStatus === 'online' ? <Wifi className="h-3.5 w-3.5" aria-hidden="true" /> : <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />}
            {dbStatus === 'online' ? text.serverOnline : text.localMode}
          </span>
        </div>
        {dbStatus === 'offline' && <p className="mt-2 text-xs leading-relaxed text-red-400">{text.localWarning}</p>}
      </header>

      {/* الأقسام */}
      <nav aria-label={text.nav} className="hide-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {tabs.map(({ id, label, icon: Icon, badge }) => {
          const active = adminTab === id;
          return (
            <button
              key={id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => setAdminTab(id)}
              className={`inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl border px-4 text-sm font-semibold transition-colors ${
                active ? 'border-gold bg-gold text-ink' : 'border-line bg-surface text-mute hover:text-ivory'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
              {badge ? (
                <span className={`min-w-[20px] rounded-full px-1.5 text-center text-xs font-bold ${active ? 'bg-ink text-gold' : 'bg-gold text-ink'}`}>
                  {badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      {/* ------------------------- المحتوى ------------------------- */}
      {adminTab === 'content' && (
        <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
          <div className="lg:col-span-1">
            <div ref={formCardRef} className={`${cardCls} relative scroll-mt-28`}>
              {isEditing && (
                <div className="absolute inset-x-0 top-0 rounded-t-2xl border-b border-gold/30 bg-gold/15 py-1.5 text-center text-xs font-bold text-gold">
                  {text.editingMode}
                </div>
              )}

              <div role="group" className={`mb-5 grid grid-cols-3 gap-1 rounded-xl bg-ink p-1 ${isEditing ? 'mt-6' : ''}`}>
                {typeTabs.map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={activeTypeTab === value}
                    onClick={() => setActiveTypeTab(value)}
                    className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg text-sm font-semibold transition-colors ${
                      activeTypeTab === value ? 'bg-gold text-ink' : 'text-mute hover:text-ivory'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" /> {label}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSubmitContent} className="space-y-4">
                <Field label={text.titleOriginal} htmlFor="f-title">
                  <input id="f-title" dir="auto" type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} placeholder={t('title')} />
                </Field>
                <Field label={text.titleAr} htmlFor="f-title-ar" hint={text.titleArHint}>
                  <input id="f-title-ar" dir="rtl" lang="ar" type="text" value={titleAr} onChange={(e) => setTitleAr(e.target.value)} className={inputCls} />
                </Field>

                {activeTypeTab !== 'tv' && (
                  <Field label={text.year} htmlFor="f-year">
                    <input id="f-year" dir="ltr" type="text" inputMode="numeric" maxLength={4} value={year} onChange={(e) => setYear(e.target.value.replace(/\D/g, ''))} className={inputCls} placeholder="2024" />
                  </Field>
                )}

                <Field label={text.poster} htmlFor="f-thumb" hint={text.posterHint}>
                  <input id="f-thumb" dir="ltr" type="url" value={thumbnailUrl} onChange={(e) => setThumbnailUrl(e.target.value)} className={`${inputCls} font-mono`} placeholder="https://" />
                </Field>

                <Field label={text.descOriginal} htmlFor="f-desc">
                  <textarea id="f-desc" dir="auto" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} className={textareaCls} />
                </Field>
                <Field label={text.descAr} htmlFor="f-desc-ar">
                  <textarea id="f-desc-ar" dir="rtl" lang="ar" rows={3} value={descriptionAr} onChange={(e) => setDescriptionAr(e.target.value)} className={textareaCls} />
                </Field>

                <Field label={t('quality')} htmlFor="f-quality">
                  <select id="f-quality" value={quality} onChange={(e) => setQuality(e.target.value as QualityType)} className={inputCls}>
                    <option value="4K">4K</option>
                    <option value="1080p">1080p</option>
                    <option value="720p">720p</option>
                    <option value="CAM">CAM</option>
                    <option value="DVD">DVD</option>
                  </select>
                </Field>

                <Switch checked={isHit} onChange={setIsHit} label={t('mark_hit')} />

                <div>
                  <p className="mb-2 text-sm font-semibold text-ivory">{t('categories')}</p>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat) => {
                      const selected = selectedCategories.includes(cat);
                      return (
                        <button
                          type="button"
                          key={cat}
                          aria-pressed={selected}
                          onClick={() => toggleCategory(cat)}
                          className={`min-h-[40px] rounded-full border px-3.5 text-sm font-semibold transition-colors ${
                            selected ? 'border-gold bg-gold text-ink' : 'border-line text-mute hover:text-ivory'
                          }`}
                        >
                          {categoryLabel(cat, lang)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {(activeTypeTab === 'movie' || activeTypeTab === 'tv') && (
                  <Field label={text.streamUrl} htmlFor="f-stream">
                    <input id="f-stream" dir="ltr" type="url" required value={streamUrl} onChange={(e) => setStreamUrl(e.target.value)} className={`${inputCls} font-mono`} placeholder="https://.../playlist.m3u8" />
                  </Field>
                )}

                {activeTypeTab === 'series' && (
                  <div className="space-y-3 rounded-xl border border-line bg-ink p-4">
                    <p className="text-sm font-semibold text-ivory">{t('episodes')}</p>
                    <div className="grid grid-cols-2 gap-3">
                      <Field label={text.season} htmlFor="ep-season">
                        <input id="ep-season" dir="ltr" type="number" inputMode="numeric" min={1} value={epSeason} onChange={(e) => setEpSeason(toPositiveInt(e.target.value))} className={inputCls} />
                      </Field>
                      <Field label={text.episodeNo} htmlFor="ep-number">
                        <input id="ep-number" dir="ltr" type="number" inputMode="numeric" min={1} value={epNumber} onChange={(e) => setEpNumber(toPositiveInt(e.target.value))} className={inputCls} />
                      </Field>
                    </div>
                    <Field label={text.epTitle} htmlFor="ep-title">
                      <input id="ep-title" dir="auto" type="text" value={epTitle} onChange={(e) => setEpTitle(e.target.value)} className={inputCls} />
                    </Field>
                    <Field label={text.epTitleAr} htmlFor="ep-title-ar">
                      <input id="ep-title-ar" dir="rtl" lang="ar" type="text" value={epTitleAr} onChange={(e) => setEpTitleAr(e.target.value)} className={inputCls} />
                    </Field>
                    <Field label={text.epUrl} htmlFor="ep-url">
                      <input id="ep-url" dir="ltr" type="url" value={epUrl} onChange={(e) => setEpUrl(e.target.value)} className={`${inputCls} font-mono`} placeholder="https://.../playlist.m3u8" />
                    </Field>
                    <button type="button" onClick={addEpisode} className="min-h-[44px] w-full rounded-xl border border-line text-sm font-semibold text-ivory transition-colors hover:border-gold-deep">
                      {text.addEpisode}
                    </button>

                    {tempEpisodes.length > 0 && (
                      <ul className="max-h-48 space-y-1.5 overflow-y-auto">
                        {tempEpisodes.map((ep) => (
                          <li key={ep.id} className="flex items-center justify-between gap-2 rounded-lg bg-surface p-2 ps-3 text-sm">
                            <span className="min-w-0 truncate" dir="auto">
                              S{ep.seasonNumber} E{ep.episodeNumber}: {lang === 'ar' && ep.titleAr ? ep.titleAr : ep.title}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeEpisode(ep.id)}
                              aria-label={text.removeEpisode}
                              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-red-400 hover:bg-red-500/10"
                            >
                              <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                <div className="flex gap-2 pt-1">
                  {isEditing && (
                    <button type="button" onClick={cancelEdit} className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-red-500/40 font-bold text-red-400 hover:bg-red-500/10">
                      <X className="h-4 w-4" aria-hidden="true" /> {t('cancel')}
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={busy}
                    className="flex min-h-[48px] flex-[2] items-center justify-center gap-2 rounded-xl bg-gold font-bold text-ink transition-colors hover:bg-gold-soft disabled:opacity-60"
                  >
                    {isEditing ? <Save className="h-4 w-4" aria-hidden="true" /> : <Plus className="h-4 w-4" aria-hidden="true" />}
                    {isEditing ? t('update') : t('save')}
                  </button>
                </div>
              </form>

              <div className="mt-6 flex gap-2 border-t border-line pt-6">
                <button
                  type="button"
                  onClick={() => dataService.exportDB()}
                  className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold text-mute transition-colors hover:text-ivory"
                >
                  <Download className="h-4 w-4" aria-hidden="true" /> {text.backup}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(text.confirmRestore)) restoreInputRef.current?.click();
                  }}
                  className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-line text-sm font-semibold text-mute transition-colors hover:text-ivory"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" /> {text.restore}
                </button>
                <input ref={restoreInputRef} type="file" accept=".txt,.json" onChange={handleImport} className="hidden" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h2 className="mb-3 text-lg font-bold text-ivory">{text.contentCount(contentList.length)}</h2>
            {dataLoading ? (
              <p role="status" className="py-10 text-center text-mute">
                {text.loading}
              </p>
            ) : contentList.length === 0 ? (
              <p className="py-10 text-center text-mute">{text.noContent}</p>
            ) : (
              <ul className="space-y-3">
                {contentList.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3">
                    <img src={item.thumbnailUrl} alt="" loading="lazy" decoding="async" className="h-20 w-14 shrink-0 rounded-lg bg-elevated object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="line-clamp-2 min-w-0 font-bold leading-snug text-ivory" dir="auto">
                          {localizedTitle(item, lang)}
                        </h3>
                        {item.isHit && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-gold px-1.5 py-0.5 text-[11px] font-bold text-ink">
                            <Star className="h-3 w-3 fill-current" aria-hidden="true" /> {t('hits')}
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-mute">
                        <span className="rounded bg-white/10 px-1.5 py-0.5 font-semibold text-ivory">{item.quality || '1080p'}</span>
                        <span>{typeLabel(item.type)}</span>
                        {item.year ? <span>{item.year}</span> : null}
                        {!item.titleAr && (
                          <span className="rounded border border-gold/40 px-1.5 py-0.5 text-gold">{text.noArabic}</span>
                        )}
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        aria-label={`${t('edit')}: ${localizedTitle(item, lang)}`}
                        title={t('edit')}
                        className={`${iconBtn} border-gold/30 bg-gold/10 text-gold hover:bg-gold/20`}
                      >
                        <Edit2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteContent(item.id)}
                        aria-label={`${t('delete')}: ${localizedTitle(item, lang)}`}
                        title={t('delete')}
                        className={`${iconBtn} border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20`}
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* -------------------------- الطلبات ------------------------- */}
      {adminTab === 'requests' && (
        <>
          {requestsList.length === 0 ? (
            <p className="py-10 text-center text-mute">{text.noRequests}</p>
          ) : (
            <ul className="space-y-3">
              {requestsList.map((req) => (
                <li key={req.id} className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-ivory" dir="auto">
                        {req.title}
                      </h3>
                      <span
                        className={`rounded-md px-2 py-0.5 text-xs font-bold ${
                          req.status === 'approved'
                            ? 'bg-green-500/15 text-green-400'
                            : req.status === 'rejected'
                              ? 'bg-red-500/15 text-red-400'
                              : 'bg-gold/15 text-gold'
                        }`}
                      >
                        {requestStatusLabel(req.status)}
                      </span>
                    </div>
                    {req.description && (
                      <p className="mt-1 text-sm text-mute" dir="auto">
                        {req.description}
                      </p>
                    )}
                    <p className="mt-1.5 text-xs text-mute">
                      {text.requestUser}: <span className="font-semibold text-ivory">{req.username}</span>
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {req.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleRequestStatus(req.id, 'approved')}
                          aria-label={text.approve}
                          title={text.approve}
                          className={`${iconBtn} border-green-500/30 bg-green-500/10 text-green-400 hover:bg-green-500/20`}
                        >
                          <Check className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRequestStatus(req.id, 'rejected')}
                          aria-label={text.reject}
                          title={text.reject}
                          className={`${iconBtn} border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20`}
                        >
                          <XCircle className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteRequest(req.id)}
                      aria-label={t('delete')}
                      title={t('delete')}
                      className={`${iconBtn} border-line text-mute hover:text-red-400`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {/* ------------------------- الإشعارات ------------------------ */}
      {adminTab === 'notifications' && (
        <div className="grid gap-6 lg:grid-cols-3 lg:gap-8">
          <div className="lg:col-span-1">
            <div className={cardCls}>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-ivory">
                <Bell className="h-5 w-5 text-gold" aria-hidden="true" /> {t('add_notification')}
              </h2>
              <form onSubmit={handleAddNotification} className="space-y-4">
                <Field label={t('title')} htmlFor="n-title">
                  <input id="n-title" dir="auto" type="text" value={notifTitle} onChange={(e) => setNotifTitle(e.target.value)} className={inputCls} required />
                </Field>
                <Field label={t('message')} htmlFor="n-msg">
                  <textarea id="n-msg" dir="auto" rows={3} value={notifMsg} onChange={(e) => setNotifMsg(e.target.value)} className={textareaCls} required />
                </Field>
                <Switch checked={notifSticky} onChange={setNotifSticky} label={notifSticky ? t('sticky') : t('dismissible')} />
                <button type="submit" className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gold font-bold text-ink transition-colors hover:bg-gold-soft">
                  <Plus className="h-4 w-4" aria-hidden="true" /> {t('save')}
                </button>
              </form>
            </div>
          </div>

          <div className="lg:col-span-2">
            {notifList.length === 0 ? (
              <p className="py-10 text-center text-mute">{text.noNotifs}</p>
            ) : (
              <ul className="space-y-3">
                {notifList.map((notif) => (
                  <li key={notif.id} className="flex items-start justify-between gap-3 rounded-xl border border-line bg-surface p-4">
                    <div className="min-w-0">
                      <h3 className="flex flex-wrap items-center gap-2 font-bold text-ivory" dir="auto">
                        {notif.title}
                        {notif.isSticky && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-gold/10 px-2 py-0.5 text-[11px] font-bold text-gold">
                            <Pin className="h-3 w-3" aria-hidden="true" /> {text.stickyBadge}
                          </span>
                        )}
                      </h3>
                      <p className="mt-1 text-sm text-mute" dir="auto">
                        {notif.message}
                      </p>
                      <time dateTime={notif.createdAt} className="mt-2 block text-xs text-mute">
                        {formatDate(notif.createdAt)}
                      </time>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteNotif(notif.id)}
                      aria-label={text.deleteNotif}
                      title={text.deleteNotif}
                      className={`${iconBtn} border-line text-mute hover:text-red-400`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* --------------------- إعدادات الموقع ---------------------- */}
      {adminTab === 'settings' && (
        <div className="mx-auto max-w-xl">
          <div className={cardCls}>
            <h2 className="mb-4 text-lg font-bold text-ivory">{text.siteSettings}</h2>
            <div className="space-y-4">
              <Field label={text.communityLink} htmlFor="s-community" hint={text.communityHint}>
                <input
                  id="s-community"
                  dir="ltr"
                  type="text"
                  inputMode="url"
                  value={communityLink}
                  onChange={(e) => setCommunityLink(e.target.value)}
                  className={inputCls}
                  placeholder="https://t.me/..."
                />
              </Field>
              <button type="button" onClick={handleSaveSettings} className="min-h-[48px] w-full rounded-xl bg-gold font-bold text-ink transition-colors hover:bg-gold-soft">
                {text.saveSettings}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* -------------------------- المستخدمون ---------------------- */}
      {adminTab === 'users' && isOwner && (
        <ul className="space-y-3">
          {usersList.map((u) => (
            <li
              key={u.id}
              className={`flex items-center gap-3 rounded-xl border bg-surface p-4 ${u.isBanned ? 'border-red-500/30' : 'border-line'}`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-ivory" dir="auto">
                    {u.username}
                  </h3>
                  <span className="rounded-md bg-white/10 px-2 py-0.5 text-xs font-bold text-ivory">{roleLabel(u.role)}</span>
                  {u.isBanned ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-red-400">
                      <Ban className="h-3 w-3" aria-hidden="true" /> {text.banned}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-green-400">
                      <Check className="h-3 w-3" aria-hidden="true" /> {text.active}
                    </span>
                  )}
                </div>
                <p className="mt-1 truncate text-xs text-mute" dir="ltr">
                  {u.email || text.noEmail}
                </p>
              </div>

              {u.username !== OWNER_USERNAME && (
                <div className="flex shrink-0 gap-2">
                  <button
                    type="button"
                    onClick={() => openEditUser(u)}
                    aria-label={`${text.editUser}: ${u.username}`}
                    title={text.editUser}
                    className={`${iconBtn} border-line text-ivory hover:border-gold-deep`}
                  >
                    <Edit2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBanToggle(u)}
                    aria-label={`${u.isBanned ? t('unban_user') : t('ban_user')}: ${u.username}`}
                    title={u.isBanned ? t('unban_user') : t('ban_user')}
                    className={`${iconBtn} ${
                      u.isBanned
                        ? 'border-green-500/30 bg-green-500/10 text-green-400 hover:bg-green-500/20'
                        : 'border-red-500/30 bg-red-500/10 text-red-400 hover:bg-red-500/20'
                    }`}
                  >
                    <Ban className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Admin;
