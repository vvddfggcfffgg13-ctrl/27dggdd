import type { SceneKey } from '../config/PersonalizationConfig';

export type TemplateId =
  | 'midnight_luxury'
  | 'golden_celebration'
  | 'romantic_night'
  | 'aurora_dreams'
  | 'minimal_white'
  | 'apple_liquid_glass';

export type GreetingStatus = 'draft' | 'scheduled' | 'published' | 'expired';
export type OpenMode = 'immediate' | 'scheduled';
export type LetterFont = 'ibm_arabic' | 'editorial_serif' | 'system_display';
export type LetterSize = 'normal' | 'large' | 'editorial';
export type LetterAlign = 'right' | 'center' | 'left';

export interface TemplatePreset {
  id: TemplateId;
  name: string;
  nameEn: string;
  description: string;
  bgBase: string;
  accent: string;
  accentSecondary: string;
  textPrimary: string;
  textMuted: string;
  glassBg: string;
  glassBorder: string;
  isLight?: boolean;
  previewGradient: string;
}

export const TEMPLATE_PRESETS: Record<TemplateId, TemplatePreset> = {
  apple_liquid_glass: {
    id: 'apple_liquid_glass',
    name: 'زجاج آبل السائل',
    nameEn: 'Apple Liquid Glass',
    description: 'توازن ليلي أنيق مع انعكاسات فضية وذهبية هادئة',
    bgBase: '#03050a',
    accent: '#e5c57a',
    accentSecondary: '#4f7ed6',
    textPrimary: '#f7f5f0',
    textMuted: '#d5dce8',
    glassBg: 'linear-gradient(145deg, rgba(255,255,255,0.12), rgba(10,18,40,0.58))',
    glassBorder: 'rgba(255,255,255,0.18)',
    previewGradient: 'radial-gradient(circle at 30% 25%, #24407a 0%, #0a142d 48%, #03050a 100%)',
  },
  midnight_luxury: {
    id: 'midnight_luxury',
    name: 'فخامة منتصف الليل',
    nameEn: 'Midnight Luxury',
    description: 'أسود عميق مع لمسات بلاتينية وذهبية خافتة',
    bgBase: '#040507',
    accent: '#d8b66c',
    accentSecondary: '#94a3b8',
    textPrimary: '#f8f7f4',
    textMuted: '#b8c0cc',
    glassBg: 'linear-gradient(145deg, rgba(255,255,255,0.08), rgba(10,12,18,0.72))',
    glassBorder: 'rgba(216,182,108,0.22)',
    previewGradient: 'radial-gradient(circle at 65% 20%, #2a2417 0%, #0c0e14 52%, #040507 100%)',
  },
  golden_celebration: {
    id: 'golden_celebration',
    name: 'احتفالية ذهبية',
    nameEn: 'Golden Celebration',
    description: 'إضاءات دافئة بدرجات الشامبانيا والعنبر الملكي',
    bgBase: '#0a0704',
    accent: '#f0cc75',
    accentSecondary: '#d99a3e',
    textPrimary: '#fff8ea',
    textMuted: '#e2d2b5',
    glassBg: 'linear-gradient(145deg, rgba(240,204,117,0.14), rgba(24,16,8,0.68))',
    glassBorder: 'rgba(240,204,117,0.34)',
    previewGradient: 'radial-gradient(circle at 50% 28%, #543b16 0%, #1c1308 55%, #0a0704 100%)',
  },
  romantic_night: {
    id: 'romantic_night',
    name: 'ليلة هادئة',
    nameEn: 'Romantic Night',
    description: 'أجواء كحلية مخملية بلمسات وردية خافتة ومضيئة',
    bgBase: '#0c050a',
    accent: '#e8b4bc',
    accentSecondary: '#c78a9c',
    textPrimary: '#fdf5f6',
    textMuted: '#dbc5ca',
    glassBg: 'linear-gradient(145deg, rgba(232,180,188,0.14), rgba(26,12,22,0.66))',
    glassBorder: 'rgba(232,180,188,0.28)',
    previewGradient: 'radial-gradient(circle at 35% 30%, #4d2233 0%, #1a0b14 55%, #0c050a 100%)',
  },
  aurora_dreams: {
    id: 'aurora_dreams',
    name: 'أحلام الشفق',
    nameEn: 'Aurora Dreams',
    description: 'إضاءات زرقاء وفضية مستوحاة من سماء الشمال',
    bgBase: '#030812',
    accent: '#8dc2ff',
    accentSecondary: '#65b8b0',
    textPrimary: '#f2f7ff',
    textMuted: '#bfd2eb',
    glassBg: 'linear-gradient(145deg, rgba(141,194,255,0.13), rgba(8,22,42,0.62))',
    glassBorder: 'rgba(141,194,255,0.28)',
    previewGradient: 'radial-gradient(circle at 70% 25%, #164c6b 0%, #091d36 52%, #030812 100%)',
  },
  minimal_white: {
    id: 'minimal_white',
    name: 'أبيض هادئ',
    nameEn: 'Minimal White',
    description: 'صفاء بصري أبيض ناعم مع زجاج شفاف وخطوط داكنة راقية',
    bgBase: '#f4f3ef',
    accent: '#9a7a34',
    accentSecondary: '#4c5e80',
    textPrimary: '#161922',
    textMuted: '#535b6b',
    glassBg: 'linear-gradient(145deg, rgba(255,255,255,0.82), rgba(242,240,235,0.68))',
    glassBorder: 'rgba(22,25,34,0.12)',
    isLight: true,
    previewGradient: 'radial-gradient(circle at 35% 25%, #ffffff 0%, #eae6dd 60%, #ded9ce 100%)',
  },
};

export const TEMPLATE_LIST = Object.values(TEMPLATE_PRESETS);

export interface WishDraft {
  id: string;
  emoji: string;
  title: string;
  detail: string;
}

export interface MemoryDraft {
  id: string;
  title: string;
  caption: string;
  imageUrl: string;
  tone: 'gold' | 'aurora' | 'platinum' | 'midnight';
}

export interface MusicDraft {
  title: string;
  artist: string;
  url: string;
  coverUrl: string;
}

export interface GreetingMeta {
  id: string;
  ownerId: string;
  title: string;
  recipientName: string;
  templateId: TemplateId;
  status: GreetingStatus;
  openMode: OpenMode;
  unlockAtIso: string;
  unlockAtMs: number;
  timezone: string;
  viewsCount: number;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface GreetingPayload {
  ownerId: string;
  senderName: string;
  recipientName: string;
  subtitle: string;
  coverImageUrl: string;
  letterTitle: string;
  letterBody: string;
  letterFont: LetterFont;
  letterSize: LetterSize;
  letterAlign: LetterAlign;
  wishes: WishDraft[];
  scenes: SceneKey[];
  music: MusicDraft;
  memories: MemoryDraft[];
}

export interface GreetingEditorDraft {
  id?: string;
  title: string;
  recipientName: string;
  senderName: string;
  subtitle: string;
  coverImageUrl: string;
  templateId: TemplateId;
  openMode: OpenMode;
  /** Local datetime string in yyyy-MM-ddTHH:mm format relative to selected timezone */
  unlockLocalDateTime: string;
  timezone: string;
  letterTitle: string;
  letterBody: string;
  letterFont: LetterFont;
  letterSize: LetterSize;
  letterAlign: LetterAlign;
  wishes: WishDraft[];
  scenes: SceneKey[];
  music: MusicDraft;
  memories: MemoryDraft[];
}

export const ALL_SCENES_META: { key: SceneKey; label: string; desc: string }[] = [
  { key: 'intro', label: 'شاشة البداية', desc: 'نجمة مضيئة في الظلام وعبارة افتتاحية' },
  { key: 'countdown', label: 'العد التنازلي', desc: '3، 2، 1 مع ألعاب نارية وظهور 2027' },
  { key: 'wishes', label: 'الأمنيات', desc: 'بطاقات زجاجية تفاعلية للأمنيات' },
  { key: 'letter', label: 'الرسالة', desc: 'ظرف ثلاثي الأبعاد ينفتح بالرسالة' },
  { key: 'memories', label: 'الذكريات', desc: 'معرض أفقي للصور والتعليقات' },
  { key: 'sky', label: 'سماء الأمنيات', desc: 'سماء تفاعلية لإطلاق الألعاب النارية' },
  { key: 'final', label: 'الشاشة الختامية', desc: 'تشكيل الرقم 2027 بالجزيئات' },
];
