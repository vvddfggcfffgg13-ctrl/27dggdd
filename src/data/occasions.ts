export type OccasionId =
  | 'new_year'
  | 'birthday'
  | 'valentine'
  | 'mothers_day'
  | 'fathers_day'
  | 'graduation'
  | 'success'
  | 'wedding'
  | 'anniversary'
  | 'eid_religious'
  | 'apology'
  | 'gratitude'
  | 'welcome'
  | 'surprise'
  | 'custom';

import type { TemplateId } from '../types/platform';

export interface OccasionItem {
  id: OccasionId;
  nameAr: string;
  nameEn: string;
  labelAr: string;
  labelEn: string;
  descAr: string;
  descEn: string;
  defaultTitleAr: string;
  defaultTitleEn: string;
  defaultSubtitleAr: string;
  recommendedTemplateId: TemplateId;
  emoji: string;
  accent: string;
  gradient: string;
  /** Optional recurring annual month (1-12) and day (1-31) for upcoming calculation */
  annualMonth?: number;
  annualDay?: number;
  category: 'celebration' | 'love' | 'milestone' | 'feeling' | 'custom';
}

const RAW_OCCASIONS: Omit<OccasionItem, 'labelAr' | 'labelEn' | 'defaultTitleAr' | 'defaultTitleEn' | 'defaultSubtitleAr' | 'recommendedTemplateId'>[] = [
  {
    id: 'new_year',
    nameAr: 'رأس السنة الميلادية',
    nameEn: 'New Year',
    descAr: 'ودّع عاماً واستقبل بداية جديدة بالأضواء والألعاب النارية',
    descEn: 'Welcome a fresh chapter with fireworks and heartfelt wishes',
    emoji: '🎆',
    accent: '#e8c97d',
    gradient: 'linear-gradient(135deg, rgba(232,201,125,0.22), rgba(14,24,54,0.85))',
    annualMonth: 1,
    annualDay: 1,
    category: 'celebration',
  },
  {
    id: 'birthday',
    nameAr: 'عيد ميلاد',
    nameEn: 'Birthday',
    descAr: 'احتفل بعام جديد من عمر من تحب بتجربة لا تُنسى',
    descEn: 'Celebrate another golden year with interactive surprises',
    emoji: '🎂',
    accent: '#f5b041',
    gradient: 'linear-gradient(135deg, rgba(245,176,65,0.24), rgba(38,20,56,0.82))',
    category: 'celebration',
  },
  {
    id: 'valentine',
    nameAr: 'عيد الحب',
    nameEn: "Valentine's Day",
    descAr: 'عبّر عن مشاعرك برسالة سينمائية ولمسات رومانسية هادئة',
    descEn: 'Express your love through a cinematic intimate letter',
    emoji: '❤️',
    accent: '#e899a8',
    gradient: 'linear-gradient(135deg, rgba(232,153,168,0.24), rgba(36,12,24,0.88))',
    annualMonth: 2,
    annualDay: 14,
    category: 'love',
  },
  {
    id: 'mothers_day',
    nameAr: 'عيد الأم',
    nameEn: "Mother's Day",
    descAr: 'رسالة امتنان دافئة لأجمل قلب في الحياة',
    descEn: 'A heartfelt tribute to the warmest heart in your life',
    emoji: '🌷',
    accent: '#f0b6c6',
    gradient: 'linear-gradient(135deg, rgba(240,182,198,0.22), rgba(26,22,42,0.86))',
    annualMonth: 3,
    annualDay: 21,
    category: 'love',
  },
  {
    id: 'fathers_day',
    nameAr: 'عيد الأب',
    nameEn: "Father's Day",
    descAr: 'كلمة تقدير وفخر لمن كان السند الأول',
    descEn: 'A message of pride and gratitude for your pillar',
    emoji: '🕊️',
    accent: '#90b6e8',
    gradient: 'linear-gradient(135deg, rgba(144,182,232,0.22), rgba(10,20,38,0.9))',
    annualMonth: 6,
    annualDay: 21,
    category: 'love',
  },
  {
    id: 'graduation',
    nameAr: 'التخرج',
    nameEn: 'Graduation',
    descAr: 'وثّق لحظة الحصاد والإنجاز في قصة بصرية مميزة',
    descEn: 'Capture the pride of achievement in a story reel',
    emoji: '🎓',
    accent: '#92c7ff',
    gradient: 'linear-gradient(135deg, rgba(146,199,255,0.22), rgba(10,26,56,0.9))',
    category: 'milestone',
  },
  {
    id: 'success',
    nameAr: 'النجاح والإنجاز',
    nameEn: 'Success & Milestone',
    descAr: 'احتفل بترقية أو هدف طال انتظاره بأناقة',
    descEn: 'Celebrate a milestone or long-awaited triumph',
    emoji: '🏆',
    accent: '#f3d27a',
    gradient: 'linear-gradient(135deg, rgba(243,210,122,0.24), rgba(16,22,38,0.88))',
    category: 'milestone',
  },
  {
    id: 'wedding',
    nameAr: 'الخطوبة والزواج',
    nameEn: 'Engagement & Wedding',
    descAr: 'هدية رقمية راقية لبداية رحلة العمر معاً',
    descEn: 'An elegant keepsake for the start of forever',
    emoji: '💍',
    accent: '#f4e0c0',
    gradient: 'linear-gradient(135deg, rgba(244,224,192,0.22), rgba(20,18,28,0.9))',
    category: 'love',
  },
  {
    id: 'anniversary',
    nameAr: 'ذكرى علاقة',
    nameEn: 'Anniversary',
    descAr: 'استعد أجمل الذكريات والصور في ألبوم تفاعلي خاص',
    descEn: 'Relive cherished memories in an interactive album',
    emoji: '✨',
    accent: '#d8b4e2',
    gradient: 'linear-gradient(135deg, rgba(216,180,226,0.22), rgba(20,12,38,0.88))',
    category: 'love',
  },
  {
    id: 'eid_religious',
    nameAr: 'الأعياد والمناسبات الدينية',
    nameEn: 'Eid & Holidays',
    descAr: 'معايدة فاخرة لأحبائك في الأعياد والمناسبات المباركة',
    descEn: 'Share warm blessings on Eid and sacred holidays',
    emoji: '🌙',
    accent: '#6ed4b4',
    gradient: 'linear-gradient(135deg, rgba(110,212,180,0.2), rgba(8,24,28,0.9))',
    category: 'celebration',
  },
  {
    id: 'apology',
    nameAr: 'اعتذار ومصالحة',
    nameEn: 'Apology & Reconciliation',
    descAr: 'افتح صفحة جديدة بكلمات صادقة وأسلوب هادئ راقٍ',
    descEn: 'Turn a new page with sincere, thoughtful words',
    emoji: '🤍',
    accent: '#cbd5e1',
    gradient: 'linear-gradient(135deg, rgba(203,213,225,0.18), rgba(14,20,34,0.9))',
    category: 'feeling',
  },
  {
    id: 'gratitude',
    nameAr: 'الشكر والتقدير',
    nameEn: 'Thank You & Gratitude',
    descAr: 'قل شكراً بطريقة تبقى في الذاكرة طويلاً',
    descEn: 'Say thank you in a way they will always remember',
    emoji: '🙏',
    accent: '#f2ca80',
    gradient: 'linear-gradient(135deg, rgba(242,202,128,0.2), rgba(18,24,42,0.9))',
    category: 'feeling',
  },
  {
    id: 'welcome',
    nameAr: 'الترحيب والتهنئة',
    nameEn: 'Welcome & Congrats',
    descAr: 'رحّب بمولود جديد أو بيت جديد أو بداية عمل مميزة',
    descEn: 'Welcome a new home, baby, or exciting new role',
    emoji: '🌟',
    accent: '#7cd4ff',
    gradient: 'linear-gradient(135deg, rgba(124,212,255,0.2), rgba(10,22,42,0.9))',
    category: 'milestone',
  },
  {
    id: 'surprise',
    nameAr: 'مفاجأة دون مناسبة',
    nameEn: 'Just Because Surprise',
    descAr: 'أجمل الهدايا هي التي تأتي بلا سبب لتسعد من تحب',
    descEn: 'The sweetest gifts arrive simply because you care',
    emoji: '🎁',
    accent: '#e8c97d',
    gradient: 'linear-gradient(135deg, rgba(232,201,125,0.22), rgba(22,14,42,0.9))',
    category: 'feeling',
  },
  {
    id: 'custom',
    nameAr: 'مناسبة مخصصة',
    nameEn: 'Custom Occasion',
    descAr: 'اكتب عنوان مناسبتك الخاصة وصمّم هديتك بحرية كاملة',
    descEn: 'Define your own occasion and craft a bespoke gift',
    emoji: '💫',
    accent: '#a9b8d8',
    gradient: 'linear-gradient(135deg, rgba(169,184,216,0.2), rgba(10,16,32,0.9))',
    category: 'custom',
  },
];

const DEFAULT_TEMPLATE_BY_OCCASION: Record<OccasionId, TemplateId> = {
  new_year: 'midnight_luxury',
  birthday: 'birthday_celebration',
  valentine: 'romantic_night',
  mothers_day: 'golden_celebration',
  fathers_day: 'apple_liquid_glass',
  graduation: 'graduation_story',
  success: 'golden_celebration',
  wedding: 'romantic_night',
  anniversary: 'memory_album',
  eid_religious: 'aurora_dreams',
  apology: 'minimal_white',
  gratitude: 'minimal_white',
  welcome: 'apple_liquid_glass',
  surprise: 'interactive_gift_box',
  custom: 'apple_liquid_glass',
};

export const OCCASIONS_LIST: OccasionItem[] = RAW_OCCASIONS.map((o) => ({
  ...o,
  labelAr: o.nameAr,
  labelEn: o.nameEn,
  defaultTitleAr: `هدية خاصة بمناسبة ${o.nameAr}`,
  defaultTitleEn: `A Special ${o.nameEn} Gift`,
  defaultSubtitleAr: `«${o.descAr}»`,
  recommendedTemplateId: DEFAULT_TEMPLATE_BY_OCCASION[o.id] || 'apple_liquid_glass',
}));

export const OCCASIONS = OCCASIONS_LIST;

export function getOccasionById(id?: string): OccasionItem {
  return OCCASIONS_LIST.find((o) => o.id === id) || OCCASIONS_LIST[0];
}

export interface UpcomingOccasion extends OccasionItem {
  occasion: OccasionItem;
  nextDate: Date;
  daysUntil: number;
}

/**
 * Dynamically computes upcoming annual occasions relative to "now" (never hardcoded to 2027).
 */
export function getUpcomingOccasions(limitCount = 4, now: Date = new Date()): UpcomingOccasion[] {
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return OCCASIONS_LIST.filter((o) => o.annualMonth && o.annualDay)
    .map((occasion) => {
      let nextDate = new Date(now.getFullYear(), occasion.annualMonth! - 1, occasion.annualDay!);
      if (nextDate.getTime() < startOfToday.getTime()) {
        nextDate = new Date(now.getFullYear() + 1, occasion.annualMonth! - 1, occasion.annualDay!);
      }
      const diffMs = nextDate.getTime() - startOfToday.getTime();
      const daysUntil = Math.ceil(diffMs / 86400000);
      return { ...occasion, occasion, nextDate, daysUntil };
    })
    .sort((a, b) => a.daysUntil - b.daysUntil)
    .slice(0, limitCount);
}

export interface GiftIdea {
  id: string;
  emoji: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  occasionId: OccasionId;
  templateId: TemplateId;
  tagAr: string;
  tagEn: string;
}

export const DISCOVER_IDEAS: GiftIdea[] = [
  {
    id: 'idea_birthday_box',
    emoji: '🎁',
    titleAr: 'صندوق عيد ميلاد من 3 طبقات',
    titleEn: '3-Layer Birthday Surprise Box',
    descAr: 'اجعل المستلم يفتح طبقات الهدية واحدة تلو الأخرى قبل ظهور الرسالة والألعاب النارية.',
    descEn: 'Let them unwrap three interactive layers before revealing your message and fireworks.',
    occasionId: 'birthday',
    templateId: 'interactive_gift_box',
    tagAr: 'تفاعلية',
    tagEn: 'Interactive',
  },
  {
    id: 'idea_love_album',
    emoji: '📸',
    titleAr: 'ألبوم ذكرياتنا عبر الشهور',
    titleEn: 'Our Memory Album',
    descAr: 'اجمع صوركما المفضلة مع موسيقى هادئة وبطاقات قلب تكشف كلمات قصيرة خلف كل صورة.',
    descEn: 'Pair favorite photos with calm music and flip cards holding secret notes.',
    occasionId: 'anniversary',
    templateId: 'memory_album',
    tagAr: 'ذكريات',
    tagEn: 'Memories',
  },
  {
    id: 'idea_grad_reel',
    emoji: '🎓',
    titleAr: 'قصة التخرج والنجاح',
    titleEn: 'Graduation Story Reel',
    descAr: 'وثّق رحلة التعب والفرح بتصميم احتفالي وأسئلة طريفة عن أجمل ذكريات الدراسة.',
    descEn: 'Celebrate the journey with a story template and fun personal trivia.',
    occasionId: 'graduation',
    templateId: 'graduation_story',
    tagAr: 'إنجاز',
    tagEn: 'Milestone',
  },
  {
    id: 'idea_midnight_ny',
    emoji: '🎆',
    titleAr: 'عد تنازلي يُفتح في منتصف الليل',
    titleEn: 'Midnight Locked Countdown',
    descAr: 'أرسل الرابط مبكراً واترك شاشة الانتظار تشعل الحماس حتى تحين اللحظة المحددة تماماً.',
    descEn: 'Send the link early and keep the surprise sealed until the exact server timestamp.',
    occasionId: 'new_year',
    templateId: 'midnight_luxury',
    tagAr: 'مجدولة',
    tagEn: 'Scheduled',
  },
];
