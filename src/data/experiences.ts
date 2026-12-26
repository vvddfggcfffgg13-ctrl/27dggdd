import type { OccasionId } from './occasions';
import type { TemplateId } from '../types/platform';

export type ExperienceLaunchKind = 'gift' | 'tree';

export interface ExperiencePreset {
  id: string;
  launchKind: ExperienceLaunchKind;
  titleAr: string;
  titleEn: string;
  subtitleAr: string;
  subtitleEn: string;
  accent: string;
  surfaceTint: string;
  iconName:
    | 'book'
    | 'jar'
    | 'tree'
    | 'lock'
    | 'box'
    | 'cake'
    | 'cards'
    | 'users';
  templateId?: TemplateId;
  occasionId?: OccasionId;
  treeInitialTab?: 'appearance' | 'boxes' | 'wishes';
}

/**
 * 8 Signature Interactive Digital Experiences powered directly by the existing
 * LUMORA Gift Creator & LUMORA TREE engines (zero dead mock routes).
 */
export const INTERACTIVE_EXPERIENCES: ExperiencePreset[] = [
  {
    id: 'memory_book',
    launchKind: 'gift',
    titleAr: 'كتاب الذكريات',
    titleEn: 'Memory Book',
    subtitleAr: 'صفحات صور وقصص متتابعة بإخراج تحريري هادئ.',
    subtitleEn: 'Editorial chapters of photos, captions, and story arcs.',
    accent: '#e8c46f',
    surfaceTint: 'rgba(232,196,111,0.12)',
    iconName: 'book',
    templateId: 'memory_album',
    occasionId: 'anniversary',
  },
  {
    id: 'memory_jar',
    launchKind: 'gift',
    titleAr: 'جرة الذكريات',
    titleEn: 'Memory Jar',
    subtitleAr: 'ملاحظات وأمنيات صغيرة تُكشف واحدة تلو الأخرى.',
    subtitleEn: 'Bite-sized notes and memories revealed layer by layer.',
    accent: '#8dc2ff',
    surfaceTint: 'rgba(141,194,255,0.12)',
    iconName: 'jar',
    templateId: 'aurora_dreams',
    occasionId: 'gratitude',
  },
  {
    id: 'wish_wall',
    launchKind: 'tree',
    titleAr: 'جدار وشجرة الأمنيات',
    titleEn: 'Wish Wall & Tree',
    subtitleAr: 'علّق أمنيات مضيئة على أغصان الشجرة وشاركها مع من تحب.',
    subtitleEn: 'Hang glowing wish ornaments on branches and share them live.',
    accent: '#6fd1b8',
    surfaceTint: 'rgba(111,209,184,0.12)',
    iconName: 'tree',
    treeInitialTab: 'wishes',
  },
  {
    id: 'secret_letter',
    launchKind: 'gift',
    titleAr: 'رسالة سرية مؤجلة',
    titleEn: 'Secret Letter',
    subtitleAr: 'ظرف مغلق بعدّ تنازلي ومؤشر كشف للرسالة الخفية.',
    subtitleEn: 'Sealed envelope with scheduled unlock and hidden note reveal.',
    accent: '#d8b4fe',
    surfaceTint: 'rgba(216,180,254,0.12)',
    iconName: 'lock',
    templateId: 'apple_liquid_glass',
    occasionId: 'surprise',
  },
  {
    id: 'surprise_box',
    launchKind: 'gift',
    titleAr: 'صندوق المفاجآت',
    titleEn: 'Surprise Box',
    subtitleAr: 'فتح ثلاثي الأبعاد بطبقات مفاجأة وكونفيتي وعجلة حظ.',
    subtitleEn: '3D unwrapping with surprise layers, confetti, and spin wheel.',
    accent: '#f6d27d',
    surfaceTint: 'rgba(246,210,125,0.14)',
    iconName: 'box',
    templateId: 'interactive_gift_box',
    occasionId: 'surprise',
  },
  {
    id: 'digital_birthday',
    launchKind: 'gift',
    titleAr: 'عيد ميلاد رقمي',
    titleEn: 'Digital Birthday',
    subtitleAr: 'احتفال متكامل بالبالونات والتهاني والموسيقى والألعاب.',
    subtitleEn: 'A joyful birthday reveal with music, wishes, and mini-games.',
    accent: '#f4b6c2',
    surfaceTint: 'rgba(244,182,194,0.12)',
    iconName: 'cake',
    templateId: 'birthday_celebration',
    occasionId: 'birthday',
  },
  {
    id: 'interactive_cards',
    launchKind: 'gift',
    titleAr: 'بطاقات تفاعلية',
    titleEn: 'Interactive Cards',
    subtitleAr: 'بطاقات بولارويد وتقليب ذكريات واختبار شخصي ممتع.',
    subtitleEn: 'Polaroid card stacks, memory match games, and personal quizzes.',
    accent: '#93c5fd',
    surfaceTint: 'rgba(147,197,253,0.12)',
    iconName: 'cards',
    templateId: 'memory_album',
    occasionId: 'success',
  },
  {
    id: 'friendship_memories',
    launchKind: 'gift',
    titleAr: 'ذكريات الصداقة',
    titleEn: 'Friendship Memories',
    subtitleAr: 'رحلة صور ومواقف مضحكة ورسالة امتنان دافئة للأصدقاء.',
    subtitleEn: 'A warm collection of laughs, snapshots, and gratitude notes.',
    accent: '#fcd34d',
    surfaceTint: 'rgba(252,211,77,0.12)',
    iconName: 'users',
    templateId: 'golden_celebration',
    occasionId: 'gratitude',
  },
];
