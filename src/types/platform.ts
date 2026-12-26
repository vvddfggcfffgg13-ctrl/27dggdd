import type { SceneKey } from '../config/PersonalizationConfig';
import type { OccasionId } from '../data/occasions';

export type TemplateId =
  | 'apple_liquid_glass'
  | 'midnight_luxury'
  | 'golden_celebration'
  | 'romantic_night'
  | 'aurora_dreams'
  | 'minimal_white'
  | 'birthday_celebration'
  | 'graduation_story'
  | 'memory_album'
  | 'interactive_gift_box';

export type GreetingStatus = 'draft' | 'scheduled' | 'published' | 'expired';
export type OpenMode = 'immediate' | 'scheduled';
export type LetterFont = 'ibm_arabic' | 'editorial_serif' | 'system_display';
export type LetterSize = 'normal' | 'large' | 'editorial';
export type LetterAlign = 'right' | 'center' | 'left';
export type OpeningStyle = 'envelope' | 'gift_box_3d' | 'curtain' | 'starlight' | 'polaroid_stack';

export interface TemplatePreset {
  id: TemplateId;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  openingStyle: OpeningStyle;
  layoutKind: 'cinematic' | 'album' | 'celebration' | 'interactive' | 'editorial' | 'story';
  popular?: boolean;
  defaultOccasion: OccasionId;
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
    name: 'رسالة سينمائية',
    nameEn: 'Cinematic Letter',
    description: 'زجاج سائل هادئ مع ظرف ثلاثي الأبعاد وظهور أدبي متدرج',
    descriptionEn: 'Liquid glass elegance with a 3D envelope and cinematic reveal',
    openingStyle: 'envelope',
    layoutKind: 'cinematic',
    popular: true,
    defaultOccasion: 'surprise',
    bgBase: '#03050a',
    accent: '#e5c57a',
    accentSecondary: '#4f7ed6',
    textPrimary: '#f7f5f0',
    textMuted: '#d5dce8',
    glassBg: 'linear-gradient(145deg, rgba(255,255,255,0.12), rgba(10,18,40,0.58))',
    glassBorder: 'rgba(255,255,255,0.18)',
    previewGradient: 'radial-gradient(circle at 30% 25%, #24407a 0%, #0a142d 48%, #03050a 100%)',
  },
  interactive_gift_box: {
    id: 'interactive_gift_box',
    name: 'صندوق الهدية التفاعلي',
    nameEn: 'Interactive Gift Box',
    description: 'صندوق ثلاثي الأبعاد ينفتح بطبقات متتالية مع ألعاب ومفاجآت',
    descriptionEn: 'Unwrap a 3D ribbon box in layers with mini games and surprises',
    openingStyle: 'gift_box_3d',
    layoutKind: 'interactive',
    popular: true,
    defaultOccasion: 'birthday',
    bgBase: '#090614',
    accent: '#f5cc74',
    accentSecondary: '#c084fc',
    textPrimary: '#fdf8f0',
    textMuted: '#d8cef0',
    glassBg: 'linear-gradient(145deg, rgba(245,204,116,0.14), rgba(20,12,42,0.72))',
    glassBorder: 'rgba(245,204,116,0.32)',
    previewGradient: 'radial-gradient(circle at 50% 25%, #4a2d7c 0%, #1d1138 52%, #090614 100%)',
  },
  golden_celebration: {
    id: 'golden_celebration',
    name: 'ذكريات ذهبية',
    nameEn: 'Golden Memories',
    description: 'إضاءات شامبانيا دافئة وعرض أنيق للصور والرسائل الخالدة',
    descriptionEn: 'Warm champagne lighting tailored for timeless memories',
    openingStyle: 'curtain',
    layoutKind: 'editorial',
    popular: true,
    defaultOccasion: 'anniversary',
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
    name: 'مفاجأة رومانسية',
    nameEn: 'Romantic Surprise',
    description: 'أجواء مخملية ناعمة مع لمسات وردية ومفاجآت قلب متدرجة',
    descriptionEn: 'Velvet midnight ambiance with soft blush highlights and love cards',
    openingStyle: 'starlight',
    layoutKind: 'cinematic',
    popular: true,
    defaultOccasion: 'valentine',
    bgBase: '#0c050a',
    accent: '#e8b4bc',
    accentSecondary: '#c78a9c',
    textPrimary: '#fdf5f6',
    textMuted: '#dbc5ca',
    glassBg: 'linear-gradient(145deg, rgba(232,180,188,0.14), rgba(26,12,22,0.66))',
    glassBorder: 'rgba(232,180,188,0.28)',
    previewGradient: 'radial-gradient(circle at 35% 30%, #4d2233 0%, #1a0b14 55%, #0c050a 100%)',
  },
  birthday_celebration: {
    id: 'birthday_celebration',
    name: 'احتفالية عيد ميلاد',
    nameEn: 'Birthday Celebration',
    description: 'كونفيتي وألعاب نارية وعجلة حظ للمفاجآت وأمنيات العام الجديد',
    descriptionEn: 'Confetti bursts, fireworks, and a spin wheel full of wishes',
    openingStyle: 'gift_box_3d',
    layoutKind: 'celebration',
    popular: true,
    defaultOccasion: 'birthday',
    bgBase: '#0a0816',
    accent: '#fbbf24',
    accentSecondary: '#60a5fa',
    textPrimary: '#fffdf7',
    textMuted: '#d6def2',
    glassBg: 'linear-gradient(145deg, rgba(251,191,36,0.15), rgba(20,26,56,0.68))',
    glassBorder: 'rgba(251,191,36,0.34)',
    previewGradient: 'radial-gradient(circle at 25% 25%, #663c18 0%, #1e2354 50%, #0a0816 100%)',
  },
  graduation_story: {
    id: 'graduation_story',
    name: 'قصة تخرج',
    nameEn: 'Graduation Story',
    description: 'عرض فصول الإنجاز بالتسلسل مع بطاقات تكريم ومؤثرات احتفالية',
    descriptionEn: 'Chapter-by-chapter achievement story with celebratory accents',
    openingStyle: 'curtain',
    layoutKind: 'story',
    defaultOccasion: 'graduation',
    bgBase: '#040a17',
    accent: '#90c8ff',
    accentSecondary: '#e8c97d',
    textPrimary: '#f4f8ff',
    textMuted: '#c0d2eb',
    glassBg: 'linear-gradient(145deg, rgba(144,200,255,0.14), rgba(8,22,48,0.7))',
    glassBorder: 'rgba(144,200,255,0.3)',
    previewGradient: 'radial-gradient(circle at 68% 22%, #1d4d88 0%, #0a1d42 52%, #040a17 100%)',
  },
  memory_album: {
    id: 'memory_album',
    name: 'ألبوم الذكريات',
    nameEn: 'Memory Album',
    description: 'حزمة صور بولارويد تفاعلية قابلة للقلب والكشف عن الحكايات',
    descriptionEn: 'Interactive polaroid memory stack with flip-card stories',
    openingStyle: 'polaroid_stack',
    layoutKind: 'album',
    defaultOccasion: 'anniversary',
    bgBase: '#080b12',
    accent: '#e6c88a',
    accentSecondary: '#94a3b8',
    textPrimary: '#f8f6f2',
    textMuted: '#c8d0de',
    glassBg: 'linear-gradient(145deg, rgba(255,255,255,0.11), rgba(14,20,34,0.72))',
    glassBorder: 'rgba(230,200,138,0.24)',
    previewGradient: 'radial-gradient(circle at 50% 20%, #313d56 0%, #141b2a 55%, #080b12 100%)',
  },
  midnight_luxury: {
    id: 'midnight_luxury',
    name: 'احتفال منتصف الليل',
    nameEn: 'Midnight Celebration',
    description: 'أسود عميق مع لمسات بلاتينية وذهبية خافتة وعد تنازلي فاخر',
    descriptionEn: 'Obsidian midnight aesthetic with sculpted countdown and gold dust',
    openingStyle: 'starlight',
    layoutKind: 'celebration',
    defaultOccasion: 'new_year',
    bgBase: '#040507',
    accent: '#d8b66c',
    accentSecondary: '#94a3b8',
    textPrimary: '#f8f7f4',
    textMuted: '#b8c0cc',
    glassBg: 'linear-gradient(145deg, rgba(255,255,255,0.08), rgba(10,12,18,0.72))',
    glassBorder: 'rgba(216,182,108,0.22)',
    previewGradient: 'radial-gradient(circle at 65% 20%, #2a2417 0%, #0c0e14 52%, #040507 100%)',
  },
  aurora_dreams: {
    id: 'aurora_dreams',
    name: 'تجربة الألعاب النارية',
    nameEn: 'Fireworks Experience',
    description: 'سماء شفق تفاعلية لإطلاق الألعاب النارية باللمس مع رسالة ختامية',
    descriptionEn: 'Interactive aurora sky filled with tap-to-launch fireworks',
    openingStyle: 'starlight',
    layoutKind: 'celebration',
    defaultOccasion: 'new_year',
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
    name: 'تحية راقية',
    nameEn: 'Elegant Greeting',
    description: 'صفاء بصري أبيض ناعم مع زجاج شفاف وخطوط داكنة راقية',
    descriptionEn: 'Pure pearl white glass canvas with refined editorial typography',
    openingStyle: 'envelope',
    layoutKind: 'editorial',
    isLight: true,
    defaultOccasion: 'gratitude',
    bgBase: '#f4f3ef',
    accent: '#9a7a34',
    accentSecondary: '#4c5e80',
    textPrimary: '#161922',
    textMuted: '#535b6b',
    glassBg: 'linear-gradient(145deg, rgba(255,255,255,0.82), rgba(242,240,235,0.68))',
    glassBorder: 'rgba(22,25,34,0.12)',
    previewGradient: 'radial-gradient(circle at 35% 25%, #ffffff 0%, #eae6dd 60%, #ded9ce 100%)',
  },
};

export const TEMPLATE_LIST = Object.values(TEMPLATE_PRESETS);

export interface EffectsConfig {
  giftBox3d: boolean;
  fireworks: boolean;
  confetti: boolean;
  particles: boolean;
  musicEnabled: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface GamesConfig {
  enabled: boolean;
  surpriseLayers: string[];
  wheelPrizes: string[];
  secretMessage: string;
  quizQuestions: QuizQuestion[];
}

export const DEFAULT_EFFECTS: EffectsConfig = {
  giftBox3d: true,
  fireworks: true,
  confetti: true,
  particles: true,
  musicEnabled: true,
};

export const DEFAULT_GAMES: GamesConfig = {
  enabled: true,
  surpriseLayers: [
    'كل لحظة معك تصنع ذكرى تستحق الاحتفاء ✨',
    'أجمل الأشياء لم تأتِ بعد — أنت تستحق الأفضل دائماً 🤍',
    'افتح الرسالة الخاصة أدناه واقرأ ما كُتب لك من القلب 🎁',
  ],
  wheelPrizes: [
    'عشاء فاخر معاً 🍽️',
    'رحلة مفاجئة ✈️',
    'يوم استرخاء كامل 🌿',
    'هدية من اختيارك 🎁',
    'أمسية أفلام وقهوة ☕',
    'رسالة شكر إضافية 🤍',
  ],
  secretMessage: 'أنت شخص استثنائي، ووجودك يضيف نوره الخاص لكل يوم. ✨',
  quizQuestions: [
    {
      id: 'q1',
      question: 'ما أجمل ما يجمعنا دائماً؟',
      options: ['الضحك العفوي', 'المواقف الصادقة', 'كلاهما وأكثر'],
      correctIndex: 2,
    },
  ],
};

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
  /** Private Supabase Storage path inside moments-media bucket */
  storagePath?: string;
  tone: 'gold' | 'aurora' | 'platinum' | 'midnight';
}

export interface MusicDraft {
  title: string;
  artist: string;
  url: string;
  coverUrl: string;
  storagePath?: string;
  coverStoragePath?: string;
}

export interface GreetingMeta {
  id: string;
  ownerId: string;
  title: string;
  recipientName: string;
  templateId: TemplateId;
  occasionId?: OccasionId;
  customOccasion?: string;
  archived?: boolean;
  status: GreetingStatus;
  openMode: OpenMode;
  unlockAtIso: string;
  unlockAtMs: number;
  timezone: string;
  viewsCount: number;
  interactionsCount?: number;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface GreetingPayload {
  ownerId: string;
  senderName: string;
  recipientName: string;
  subtitle: string;
  coverImageUrl: string;
  coverStoragePath?: string;
  occasionId?: OccasionId;
  customOccasion?: string;
  letterTitle: string;
  letterBody: string;
  letterFont: LetterFont;
  letterSize: LetterSize;
  letterAlign: LetterAlign;
  wishes: WishDraft[];
  scenes: SceneKey[];
  music: MusicDraft;
  memories: MemoryDraft[];
  effects?: EffectsConfig;
  games?: GamesConfig;
}

export interface GreetingEditorDraft {
  id?: string;
  title: string;
  recipientName: string;
  senderName: string;
  subtitle: string;
  coverImageUrl: string;
  coverStoragePath?: string;
  occasionId: OccasionId;
  customOccasion: string;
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
  effects: EffectsConfig;
  games: GamesConfig;
}

export const ALL_SCENES_META: { key: SceneKey; label: string; labelEn: string; desc: string; descEn: string }[] = [
  { key: 'intro', label: 'شاشة البداية', labelEn: 'Intro Screen', desc: 'نجمة مضيئة في الظلام وعبارة افتتاحية', descEn: 'Glowing starlight opener with your tagline' },
  { key: 'countdown', label: 'العد التنازلي', labelEn: 'Countdown', desc: '3، 2، 1 مع ألعاب نارية وظهور الاحتفال', descEn: 'Dramatic 3-2-1 countdown with fireworks' },
  { key: 'wishes', label: 'الأمنيات', labelEn: 'Wishes', desc: 'بطاقات زجاجية تفاعلية للأمنيات', descEn: 'Interactive glass wish cards' },
  { key: 'letter', label: 'الرسالة', labelEn: 'Letter', desc: 'ظرف ثلاثي الأبعاد ينفتح بالرسالة', descEn: '3D envelope opening into your letter' },
  { key: 'memories', label: 'الذكريات', labelEn: 'Memories', desc: 'معرض أفقي للصور والتعليقات', descEn: 'Horizontal photo & caption gallery' },
  { key: 'sky', label: 'سماء الأمنيات', labelEn: 'Wishing Sky', desc: 'سماء تفاعلية لإطلاق الألعاب النارية', descEn: 'Interactive tap-to-launch fireworks sky' },
  { key: 'final', label: 'الشاشة الختامية', labelEn: 'Finale', desc: 'تشكيل الرقم/الختام بالجزيئات المضيئة', descEn: 'Particle-morphed closing dedication' },
];
