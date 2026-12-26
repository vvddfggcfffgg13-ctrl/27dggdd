import type { GreetingEditorDraft } from '../../../types/platform';
import { personalizationConfig } from '../../../config/PersonalizationConfig';

export interface LiteraryTemplate {
  id: string;
  label: string;
  mood: string;
  title: string;
  body: string;
}

export const LITERARY_TEMPLATES: LiteraryTemplate[] = [
  {
    id: 'original',
    label: 'الرسالة الأصلية الفاخرة',
    mood: 'أدبية دافئة',
    title: personalizationConfig.letter.title,
    body: personalizationConfig.letter.paragraphs.join('\n\n'),
  },
  {
    id: 'serene_wish',
    label: 'بداية هادئة ومضيئة',
    mood: 'هادئة ومختصرة',
    title: 'مع مطلع عامٍ يشبهك...',
    body: [
      'حين تُطوى صفحةُ عامٍ مضى، لا يبقى في الذاكرة سوى الأثر الجميل والأسماء التي منحت الأيام طمأنينتها.',
      'ومع بداية 2027، أردت أن تكون لك هذه المساحة الصغيرة لتذكيرك بأن حضورك يصنع فرقاً لا يُقاس، وأن كل ما هو آتٍ يحمل لك ما يليق بقلبك النقي.',
      'أتمنى لك عاماً مملوءاً بالسلام الداخلي، والخطوات الواثقة، واللحظات التي تبتسم لها دون سببٍ سوى أنها تشبهك. 🤍',
    ].join('\n\n'),
  },
  {
    id: 'deep_gratitude',
    label: 'امتنان وتقدير عميق',
    mood: 'رقيقة ومؤثرة',
    title: 'شكراً لأنك هنا...',
    body: [
      'في زحام الأيام المتسارعة، تمرُّ أوقاتٌ ننسى فيها أن نقول لمن نحب: شكراً.',
      'شكراً لكل موقفٍ ثابت، ولكل كلمةٍ أعادت للروح توازنها، ولكل تفصيلٍ صغيرٍ صار معك ذكرى لا تُنسى.',
      'مع أولى ساعات العام الجديد، أدعو الله أن يحفظك، ويبسط لك طرق الخير، ويجعل أيامك القادمة أوسع فرحاً وأقرب لآمالك. ✨',
    ].join('\n\n'),
  },
  {
    id: 'family_warmth',
    label: 'رسالة دافئة للعائلة أو صديق',
    mood: 'صادقة وبسيطة',
    title: 'كل عام وأنت بخير وسعادة',
    body: [
      'عامٌ جديد يطرق الباب، ومعه تتجدد الأمنيات الطيبة لمن لهم في القلب مكانةٌ لا تتغير.',
      'أتمنى لك في 2027 صحةً تلازمك، وراحة بالٍ تغمر أيامك، وضحكاتٍ لا تغيب عن بيتك وحياتك.',
      'كل عامٍ وأنت أقرب لأحلامك، وأجمل أيامك ما لم تأتِ بعد. 🌙',
    ].join('\n\n'),
  },
];

export interface CompletionItem {
  key: string;
  label: string;
  done: boolean;
}

export function computeDraftCompletion(draft: GreetingEditorDraft): {
  percent: number;
  items: CompletionItem[];
} {
  const items: CompletionItem[] = [
    {
      key: 'recipient',
      label: 'اسم المستلم',
      done: draft.recipientName.trim().length > 0,
    },
    {
      key: 'sender',
      label: 'اسم المرسل',
      done: draft.senderName.trim().length > 0,
    },
    {
      key: 'letter',
      label: 'الرسالة الأدبية',
      done: draft.letterBody.trim().length >= 30,
    },
    {
      key: 'music',
      label: 'الموسيقى والغلاف',
      done: draft.music.title.trim().length > 0,
    },
    {
      key: 'memories',
      label: 'الصور أو الذكريات',
      done: draft.memories.length > 0,
    },
    {
      key: 'scenes',
      label: 'المشاهد المختارة',
      done: draft.scenes.length > 0,
    },
    {
      key: 'schedule',
      label: 'موعد الفتح',
      done:
        draft.openMode === 'immediate' ||
        draft.unlockLocalDateTime.trim().length >= 12,
    },
  ];

  const completed = items.filter((item) => item.done).length;
  return {
    percent: Math.round((completed / items.length) * 100),
    items,
  };
}

export function getLocalDraftStorageKey(editId?: string | null): string {
  return `ny27_editor_draft_${editId ? editId : 'new'}`;
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
