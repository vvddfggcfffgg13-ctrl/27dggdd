import type {
  GreetingEditorDraft,
  GreetingMeta,
  GreetingPayload,
  GreetingStatus,
  OpenMode,
  TemplateId,
} from './platform';
import { DEFAULT_EFFECTS, DEFAULT_GAMES } from './platform';
import { DEFAULT_TIMEZONE, DEFAULT_UNLOCK_LOCAL, utcMsToLocalInput } from '../lib/serverTime';

export const GIFT_TREE_MARKER = '__moments_gift_tree__';

export type TreeStyleId =
  | 'royal_pine'
  | 'crystal_frost'
  | 'golden_willow'
  | 'aurora_cedar'
  | 'velvet_blossom';

export type TreeBackgroundId =
  | 'midnight_sky'
  | 'aurora_night'
  | 'champagne_hall'
  | 'snowy_twilight'
  | 'pearl_studio';

export type OrnamentSetId =
  | 'champagne_gold'
  | 'pearl_silver'
  | 'ruby_velvet'
  | 'sapphire_ice'
  | 'rose_quartz';

export type LightingIntensity = 'soft' | 'warm' | 'radiant';

export interface TreeStylePreset {
  id: TreeStyleId;
  nameAr: string;
  nameEn: string;
  leafLight: string;
  leafMid: string;
  leafDark: string;
  trunk: string;
  starColor: string;
  glow: string;
  mappedTemplateId: TemplateId;
}

export interface TreeBackgroundPreset {
  id: TreeBackgroundId;
  nameAr: string;
  nameEn: string;
  background: string;
  isLight?: boolean;
  textPrimary: string;
  textMuted: string;
  floorGlow: string;
}

export interface OrnamentPreset {
  id: OrnamentSetId;
  nameAr: string;
  nameEn: string;
  colors: string[];
  garlandColor: string;
}

export const TREE_STYLES: Record<TreeStyleId, TreeStylePreset> = {
  royal_pine: {
    id: 'royal_pine',
    nameAr: 'صنوبر ملكي',
    nameEn: 'Royal Pine',
    leafLight: '#2f6d58',
    leafMid: '#1d4d3e',
    leafDark: '#0f2d24',
    trunk: '#4a3122',
    starColor: '#f6d57f',
    glow: 'rgba(232,201,125,0.42)',
    mappedTemplateId: 'midnight_luxury',
  },
  crystal_frost: {
    id: 'crystal_frost',
    nameAr: 'كريستال جليدي',
    nameEn: 'Crystal Frost',
    leafLight: '#b9dbf5',
    leafMid: '#6ea2cf',
    leafDark: '#2f5885',
    trunk: '#4e5d75',
    starColor: '#e8f5ff',
    glow: 'rgba(141,194,255,0.5)',
    mappedTemplateId: 'aurora_dreams',
  },
  golden_willow: {
    id: 'golden_willow',
    nameAr: 'شجرة الذهب',
    nameEn: 'Golden Glow',
    leafLight: '#f5d98e',
    leafMid: '#c99b42',
    leafDark: '#6f4e16',
    trunk: '#3b2912',
    starColor: '#fff3c4',
    glow: 'rgba(245,204,116,0.5)',
    mappedTemplateId: 'golden_celebration',
  },
  aurora_cedar: {
    id: 'aurora_cedar',
    nameAr: 'أرز الشفق',
    nameEn: 'Aurora Cedar',
    leafLight: '#58b8b0',
    leafMid: '#246c7d',
    leafDark: '#0f3045',
    trunk: '#2e3345',
    starColor: '#b8e8ff',
    glow: 'rgba(101,184,176,0.48)',
    mappedTemplateId: 'aurora_dreams',
  },
  velvet_blossom: {
    id: 'velvet_blossom',
    nameAr: 'زهر مخملي',
    nameEn: 'Velvet Blossom',
    leafLight: '#e9b2be',
    leafMid: '#a55d75',
    leafDark: '#4f2235',
    trunk: '#3d242a',
    starColor: '#ffe6ec',
    glow: 'rgba(232,180,188,0.48)',
    mappedTemplateId: 'romantic_night',
  },
};

export const TREE_BACKGROUNDS: Record<TreeBackgroundId, TreeBackgroundPreset> = {
  midnight_sky: {
    id: 'midnight_sky',
    nameAr: 'سماء منتصف الليل',
    nameEn: 'Midnight Sky',
    background: 'radial-gradient(circle at 50% 18%, #1d2f5e 0%, #0a1228 48%, #03050a 100%)',
    textPrimary: '#f7f5f0',
    textMuted: '#c8d2e6',
    floorGlow: 'rgba(232,201,125,0.2)',
  },
  aurora_night: {
    id: 'aurora_night',
    nameAr: 'ليلة الشفق',
    nameEn: 'Aurora Night',
    background: 'radial-gradient(circle at 30% 15%, #16546b 0%, #0d2144 45%, #030812 100%)',
    textPrimary: '#f2f7ff',
    textMuted: '#bfd2eb',
    floorGlow: 'rgba(101,184,176,0.24)',
  },
  champagne_hall: {
    id: 'champagne_hall',
    nameAr: 'قاعة الشمبانيا',
    nameEn: 'Champagne Hall',
    background: 'radial-gradient(circle at 50% 22%, #4a3518 0%, #1d140a 54%, #090604 100%)',
    textPrimary: '#fff8ea',
    textMuted: '#e2d2b5',
    floorGlow: 'rgba(240,204,117,0.26)',
  },
  snowy_twilight: {
    id: 'snowy_twilight',
    nameAr: 'غسق الثلوج',
    nameEn: 'Snowy Twilight',
    background: 'radial-gradient(circle at 50% 15%, #2f436e 0%, #16223d 52%, #0a1120 100%)',
    textPrimary: '#f5f8ff',
    textMuted: '#c7d5ef',
    floorGlow: 'rgba(185,219,245,0.22)',
  },
  pearl_studio: {
    id: 'pearl_studio',
    nameAr: 'استوديو اللؤلؤ',
    nameEn: 'Pearl Studio',
    background: 'radial-gradient(circle at 50% 20%, #ffffff 0%, #efeae0 58%, #dfd8ca 100%)',
    isLight: true,
    textPrimary: '#161922',
    textMuted: '#535b6b',
    floorGlow: 'rgba(154,122,52,0.16)',
  },
};

export const ORNAMENT_SETS: Record<OrnamentSetId, OrnamentPreset> = {
  champagne_gold: {
    id: 'champagne_gold',
    nameAr: 'ذهب شامبانيا',
    nameEn: 'Champagne Gold',
    colors: ['#f5d78c', '#d8a644', '#fff3cf', '#b98932'],
    garlandColor: '#f5d78c',
  },
  pearl_silver: {
    id: 'pearl_silver',
    nameAr: 'لؤلؤ وفضة',
    nameEn: 'Pearl Silver',
    colors: ['#ffffff', '#cfd8e8', '#9eb1cc', '#eef4ff'],
    garlandColor: '#e4ecf7',
  },
  ruby_velvet: {
    id: 'ruby_velvet',
    nameAr: 'ياقوت مخملي',
    nameEn: 'Ruby Velvet',
    colors: ['#e06377', '#f5d78c', '#b8324d', '#ffdce2'],
    garlandColor: '#f5c77e',
  },
  sapphire_ice: {
    id: 'sapphire_ice',
    nameAr: 'ياقوت جليدي',
    nameEn: 'Sapphire Ice',
    colors: ['#8dc2ff', '#d8eeff', '#4b86d4', '#a5f3fc'],
    garlandColor: '#bfe0ff',
  },
  rose_quartz: {
    id: 'rose_quartz',
    nameAr: 'كوارتز وردي',
    nameEn: 'Rose Quartz',
    colors: ['#f4b6c2', '#fce1e4', '#d98a9c', '#f5d78c'],
    garlandColor: '#f7d2dc',
  },
};

export const BOX_COLOR_SWATCHES = [
  { id: 'navy', labelAr: 'كحلي ليلي', labelEn: 'Midnight Navy', hex: '#1c2c52', ribbon: '#f0c869' },
  { id: 'champagne', labelAr: 'ذهبي دافئ', labelEn: 'Warm Gold', hex: '#9b7427', ribbon: '#fff3cf' },
  { id: 'burgundy', labelAr: 'خمري فاخر', labelEn: 'Velvet Wine', hex: '#6d2138', ribbon: '#f4c88c' },
  { id: 'emerald', labelAr: 'زمردي ملكي', labelEn: 'Royal Emerald', hex: '#184e43', ribbon: '#f0d38a' },
  { id: 'pearl', labelAr: 'لؤلؤي نقي', labelEn: 'Pure Pearl', hex: '#e8e4dc', ribbon: '#b58d3a' },
  { id: 'violet', labelAr: 'بنفسجي هادئ', labelEn: 'Twilight Violet', hex: '#422c68', ribbon: '#f0c8ff' },
] as const;

export type WishOrnamentShape = 'lantern' | 'star' | 'heart' | 'pearl' | 'ribbon';
export type TreeWishStatus = 'approved' | 'pending' | 'hidden';

export interface TreeWishItem {
  id: string;
  authorName: string;
  text: string;
  ornamentShape: WishOrnamentShape;
  color: string;
  status: TreeWishStatus;
  branchIndex: number;
  createdAtMs: number;
  isLocal?: boolean;
}

export const WISH_ORNAMENT_COLORS = [
  { id: 'gold', hex: '#f5d78c', labelAr: 'ذهبي مضيء', labelEn: 'Luminous Gold' },
  { id: 'pearl', hex: '#f8fafc', labelAr: 'لؤلؤ نقي', labelEn: 'Pure Pearl' },
  { id: 'rose', hex: '#f4b6c2', labelAr: 'وردي ناعم', labelEn: 'Soft Rose' },
  { id: 'aurora', hex: '#6fd1b8', labelAr: 'أخضر الشفق', labelEn: 'Aurora Mint' },
  { id: 'ice', hex: '#8dc2ff', labelAr: 'أزرق سماوي', labelEn: 'Sky Ice' },
  { id: 'lavender', hex: '#d8b4fe', labelAr: 'بنفسجي حالم', labelEn: 'Dream Lavender' },
] as const;

export const WISH_ORNAMENT_SHAPES: {
  id: WishOrnamentShape;
  labelAr: string;
  labelEn: string;
}[] = [
  { id: 'lantern', labelAr: 'فانوس', labelEn: 'Lantern' },
  { id: 'star', labelAr: 'نجمة', labelEn: 'Star' },
  { id: 'heart', labelAr: 'قلب', labelEn: 'Heart' },
  { id: 'pearl', labelAr: 'لؤلؤة', labelEn: 'Pearl' },
  { id: 'ribbon', labelAr: 'شريطة', labelEn: 'Ribbon' },
];

export interface GiftBoxItem {
  id: string;
  senderName: string;
  label: string;
  message: string;
  boxColor: string;
  ribbonColor: string;
  imageUrl: string;
  storagePath?: string;
}

export interface GiftTreeDraft {
  id?: string;
  title: string;
  ownerName: string;
  welcomeMessage: string;
  styleId: TreeStyleId;
  backgroundId: TreeBackgroundId;
  ornamentSetId: OrnamentSetId;
  lightingIntensity: LightingIntensity;
  enableGarland: boolean;
  enableSnow: boolean;
  enableConfetti: boolean;
  musicEnabled: boolean;
  musicTitle: string;
  musicArtist: string;
  musicUrl: string;
  musicStoragePath?: string;
  openMode: OpenMode;
  unlockLocalDateTime: string;
  timezone: string;
  boxes: GiftBoxItem[];
  allowVisitorWishes?: boolean;
  treeWishes?: TreeWishItem[];
  status?: GreetingStatus;
  viewsCount?: number;
  interactionsCount?: number;
}

export function createEmptyGiftTree(): GiftTreeDraft {
  return {
    title: 'شجرة لومورا الخاصة بي',
    ownerName: '',
    welcomeMessage: 'اختر صندوقاً من تحت الشجرة أو علّق أمنية مضيئة على أغصانها ✨',
    styleId: 'royal_pine',
    backgroundId: 'midnight_sky',
    ornamentSetId: 'champagne_gold',
    lightingIntensity: 'warm',
    enableGarland: true,
    enableSnow: true,
    enableConfetti: true,
    musicEnabled: false,
    musicTitle: '',
    musicArtist: 'LUMORA',
    musicUrl: '',
    musicStoragePath: '',
    openMode: 'immediate',
    unlockLocalDateTime: DEFAULT_UNLOCK_LOCAL,
    timezone: DEFAULT_TIMEZONE,
    allowVisitorWishes: true,
    treeWishes: [
      {
        id: 'wish-welcome-1',
        authorName: 'LUMORA',
        text: 'أتمنى أن تتحقق أجمل أمنياتك وتملأ أيامك بالنور والسلام.',
        ornamentShape: 'star',
        color: '#f5d78c',
        status: 'approved',
        branchIndex: 1,
        createdAtMs: 1735689600000,
      },
      {
        id: 'wish-welcome-2',
        authorName: 'LUMORA',
        text: 'سنة جديدة مفعمة بالصحة والضحكات الصادقة والذكريات الخالدة.',
        ornamentShape: 'lantern',
        color: '#6fd1b8',
        status: 'approved',
        branchIndex: 4,
        createdAtMs: 1735689600001,
      },
    ],
    boxes: [
      {
        id: 'box-1',
        senderName: '',
        label: 'الهدية الأولى',
        message: 'أتمنى لك أياماً تفيض بالنور والسلام والفرح الدائم. 🤍',
        boxColor: '#1c2c52',
        ribbonColor: '#f0c869',
        imageUrl: '',
        storagePath: '',
      },
      {
        id: 'box-2',
        senderName: '',
        label: 'مفاجأة ذهبية',
        message: 'كل ذكرى جميلة بيننا هي هدية لا تُقدّر بثمن. ✨',
        boxColor: '#6d2138',
        ribbonColor: '#f4c88c',
        imageUrl: '',
        storagePath: '',
      },
      {
        id: 'box-3',
        senderName: '',
        label: 'أمنية من القلب',
        message: 'شكراً لوجودك الدائم، القادم أجمل مما تتخيل. 🎁',
        boxColor: '#184e43',
        ribbonColor: '#f0d38a',
        imageUrl: '',
        storagePath: '',
      },
    ],
  };
}

export function isGiftTreeMeta(meta?: Pick<GreetingMeta, 'customOccasion'> | null): boolean {
  return meta?.customOccasion === GIFT_TREE_MARKER;
}

interface SerializedTreePayload {
  v: 1;
  styleId: TreeStyleId;
  backgroundId: TreeBackgroundId;
  ornamentSetId: OrnamentSetId;
  lightingIntensity: LightingIntensity;
  enableGarland: boolean;
  enableSnow: boolean;
  boxStyles: Record<string, { boxColor: string; ribbonColor: string; senderName: string }>;
  allowVisitorWishes?: boolean;
  treeWishes?: TreeWishItem[];
}

/**
 * Maps a GiftTreeDraft onto the EXISTING GreetingEditorDraft / Firestore schema
 * so NO firestore.rules, SQL, or backend migrations are required.
 */
export function giftTreeToGreetingDraft(tree: GiftTreeDraft): GreetingEditorDraft {
  const stylePreset = TREE_STYLES[tree.styleId] || TREE_STYLES.royal_pine;
  const boxStyles: SerializedTreePayload['boxStyles'] = {};
  const boxes = tree.boxes.slice(0, 12);

  for (const box of boxes) {
    boxStyles[box.id] = {
      boxColor: box.boxColor || '#1c2c52',
      ribbonColor: box.ribbonColor || '#f0c869',
      senderName: (box.senderName || '').slice(0, 60),
    };
  }

  // Keep treeWishes trimmed safely within the 12,000-char Firestore letterBody limit
  const safeWishes: TreeWishItem[] = (tree.treeWishes || [])
    .filter((w) => !w.isLocal)
    .slice(0, 24)
    .map((w, idx) => ({
      id: (w.id || `wish-${idx}`).slice(0, 40),
      authorName: (w.authorName || '').trim().slice(0, 48),
      text: (w.text || '').trim().slice(0, 220),
      ornamentShape: w.ornamentShape || 'lantern',
      color: w.color || '#f5d78c',
      status: w.status || 'approved',
      branchIndex: typeof w.branchIndex === 'number' ? w.branchIndex % 12 : idx % 12,
      createdAtMs: typeof w.createdAtMs === 'number' ? w.createdAtMs : Date.now(),
    }));

  const serializedConfig: SerializedTreePayload = {
    v: 1,
    styleId: tree.styleId,
    backgroundId: tree.backgroundId,
    ornamentSetId: tree.ornamentSetId,
    lightingIntensity: tree.lightingIntensity,
    enableGarland: tree.enableGarland,
    enableSnow: tree.enableSnow,
    boxStyles,
    allowVisitorWishes: tree.allowVisitorWishes ?? true,
    treeWishes: safeWishes,
  };

  let serializedJson = JSON.stringify(serializedConfig);
  while (serializedJson.length > 11800 && safeWishes.length > 0) {
    safeWishes.pop();
    serializedJson = JSON.stringify({ ...serializedConfig, treeWishes: safeWishes });
  }

  return {
    id: tree.id,
    title: tree.title.trim().slice(0, 140) || 'شجرة لومورا',
    recipientName: tree.ownerName.trim().slice(0, 100),
    senderName: tree.ownerName.trim().slice(0, 100),
    subtitle: tree.welcomeMessage.trim().slice(0, 300),
    coverImageUrl: '',
    coverStoragePath: '',
    occasionId: 'custom',
    customOccasion: GIFT_TREE_MARKER,
    templateId: stylePreset.mappedTemplateId,
    openMode: tree.openMode,
    unlockLocalDateTime: tree.unlockLocalDateTime,
    timezone: tree.timezone,
    letterTitle: tree.ownerName.trim().slice(0, 160),
    letterBody: serializedJson.slice(0, 11800),
    letterFont: 'ibm_arabic',
    letterSize: 'normal',
    letterAlign: 'center',
    wishes: boxes.map((b) => ({
      id: b.id.slice(0, 40),
      emoji: '🎁',
      title: b.label.trim().slice(0, 180) || 'صندوق هدية',
      detail: b.message.trim().slice(0, 300),
    })),
    scenes: ['intro'],
    music: {
      title: tree.musicTitle.trim().slice(0, 140) || 'Tree Melody',
      artist: tree.musicArtist.trim().slice(0, 120) || 'LUMORA',
      url: tree.musicUrl || '',
      coverUrl: '',
      storagePath: tree.musicStoragePath || '',
      coverStoragePath: '',
    },
    memories: boxes
      .filter((b) => Boolean(b.imageUrl || b.storagePath))
      .map((b) => ({
        id: b.id.slice(0, 40),
        title: b.label.trim().slice(0, 120) || 'صورة الهدية',
        caption: b.senderName.trim().slice(0, 400),
        imageUrl: b.imageUrl || '',
        storagePath: b.storagePath || '',
        tone: 'gold' as const,
      })),
    effects: {
      ...DEFAULT_EFFECTS,
      confetti: tree.enableConfetti,
      particles: tree.enableSnow,
      musicEnabled: tree.musicEnabled,
    },
    games: { ...DEFAULT_GAMES, enabled: false },
  };
}

export function parseGiftTreeFromRecord(
  meta: GreetingMeta,
  payload: GreetingPayload
): GiftTreeDraft {
  let config: Partial<SerializedTreePayload> = {};
  try {
    config = JSON.parse(payload.letterBody || '{}') as Partial<SerializedTreePayload>;
  } catch {
    config = {};
  }

  const memoriesByBoxId = new Map<string, { imageUrl: string; storagePath?: string }>();
  for (const mem of payload.memories || []) {
    memoriesByBoxId.set(mem.id, {
      imageUrl: mem.imageUrl || '',
      storagePath: mem.storagePath || '',
    });
  }

  const boxes: GiftBoxItem[] = (payload.wishes || []).map((w, idx) => {
    const swatch = BOX_COLOR_SWATCHES[idx % BOX_COLOR_SWATCHES.length];
    const style = config.boxStyles?.[w.id];
    const media = memoriesByBoxId.get(w.id);
    return {
      id: w.id || `box-${idx + 1}`,
      senderName: style?.senderName || '',
      label: w.title || `هدية ${idx + 1}`,
      message: w.detail || '',
      boxColor: style?.boxColor || swatch.hex,
      ribbonColor: style?.ribbonColor || swatch.ribbon,
      imageUrl: media?.imageUrl || '',
      storagePath: media?.storagePath || '',
    };
  });

  const styleId: TreeStyleId =
    config.styleId && config.styleId in TREE_STYLES ? config.styleId : 'royal_pine';
  const backgroundId: TreeBackgroundId =
    config.backgroundId && config.backgroundId in TREE_BACKGROUNDS
      ? config.backgroundId
      : 'midnight_sky';
  const ornamentSetId: OrnamentSetId =
    config.ornamentSetId && config.ornamentSetId in ORNAMENT_SETS
      ? config.ornamentSetId
      : 'champagne_gold';

  return {
    id: meta.id,
    title: meta.title || 'شجرة الهدايا',
    ownerName: payload.letterTitle || meta.recipientName || '',
    welcomeMessage: payload.subtitle || '',
    styleId,
    backgroundId,
    ornamentSetId,
    lightingIntensity: config.lightingIntensity || 'warm',
    enableGarland: config.enableGarland ?? true,
    enableSnow: config.enableSnow ?? true,
    enableConfetti: payload.effects?.confetti ?? true,
    musicEnabled: payload.effects?.musicEnabled ?? false,
    musicTitle: payload.music?.title || '',
    musicArtist: payload.music?.artist || 'LUMORA',
    musicUrl: payload.music?.url || '',
    musicStoragePath: payload.music?.storagePath || '',
    openMode: meta.openMode || 'immediate',
    unlockLocalDateTime: utcMsToLocalInput(meta.unlockAtMs, meta.timezone || DEFAULT_TIMEZONE),
    timezone: meta.timezone || DEFAULT_TIMEZONE,
    boxes,
    allowVisitorWishes: config.allowVisitorWishes ?? true,
    treeWishes: Array.isArray(config.treeWishes)
      ? config.treeWishes.filter((w) => w && typeof w.text === 'string')
      : [],
    status: meta.status,
    viewsCount: meta.viewsCount || 0,
    interactionsCount: meta.interactionsCount || 0,
  };
}

export function getTreeLocalDraftKey(editId?: string | null): string {
  return `moments_tree_draft_${editId ? editId : 'new'}`;
}

export function getTreeLocalWishesKey(treeId: string): string {
  return `lumora_tree_local_wishes_${treeId}`;
}
