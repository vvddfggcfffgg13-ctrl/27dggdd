/**
 * ملف الإعدادات المركزي لتخصيص تجربة: A New Year For You — 2027
 * يمكنك تعديل النصوص والأسماء والأمنيات والرسالة والموسيقى والألوان وترتيب المشاهد من هنا.
 */

export type SceneKey =
  | 'intro'
  | 'countdown'
  | 'wishes'
  | 'letter'
  | 'memories'
  | 'sky'
  | 'final';

export interface WishEntry {
  id: string;
  emoji: string;
  title: string;
  detail: string;
  glow: 'gold' | 'aurora' | 'platinum';
}

export interface MemoryEntry {
  id: string;
  label: string;
  title: string;
  caption: string;
  /** مسار الصورة الشخصية (اختياري) — اتركه فارغاً لعرض مشهد فني تجريدي */
  imageSrc?: string;
  tone: 'gold' | 'aurora' | 'platinum' | 'midnight';
}

export interface PersonalizationSettings {
  recipientName: string;
  senderName: string;
  year: string;

  /** ترتيب المشاهد — يمكنك إعادة الترتيب أو إخفاء أي مشهد بسهولة */
  sceneOrder: SceneKey[];

  colors: {
    midnightBlack: string;
    deepNavy: string;
    champagneGold: string;
    platinumSilver: string;
    pearlWhite: string;
    auroraBlue: string;
  };

  animation: {
    typingSpeedMs: number;
    enableParallax: boolean;
    enableFloatingEmojis: boolean;
    fireworksDensity: 'balanced' | 'rich';
  };

  music: {
    title: string;
    artist: string;
    src: string;
    coverArt: string;
    fallbackDurationSec: number;
  };

  intro: {
    eyebrow: string;
    quote: string;
    teaser: string;
    cta: string;
  };

  countdown: {
    startFrom: number;
    heading: string;
    subtitle: string;
    skipLabel: string;
    soundOnLabel: string;
    soundOffLabel: string;
  };

  wishes: {
    title: string;
    subtitle: string;
    items: WishEntry[];
    nextCta: string;
  };

  letter: {
    title: string;
    envelopeHint: string;
    openCta: string;
    revealAllLabel: string;
    rereadLabel: string;
    paragraphs: string[];
    closing: string;
    nextCta: string;
    font?: 'ibm_arabic' | 'editorial_serif' | 'system_display';
    size?: 'normal' | 'large' | 'editorial';
    align?: 'right' | 'center' | 'left';
  };

  memories: {
    title: string;
    subtitle: string;
    abstractBadge: string;
    addPhotoLabel: string;
    changePhotoLabel: string;
    editCaptionLabel: string;
    items: MemoryEntry[];
    nextCta: string;
  };

  sky: {
    title: string;
    quote: string;
    tapHint: string;
    nextCta: string;
  };

  final: {
    year: string;
    heading: string;
    messageOne: string;
    messageTwo: string;
    greeting: string;
    signature: string;
    replayCta: string;
  };

  player: {
    playLabel: string;
    pauseLabel: string;
    expandLabel: string;
    collapseLabel: string;
    hideLabel: string;
    showLabel: string;
    volumeLabel: string;
    ambientLabel: string;
    replaceHint: string;
  };
}

export const personalizationConfig: PersonalizationSettings = {
  recipientName: '',
  senderName: '',
  year: '2027',

  sceneOrder: ['intro', 'countdown', 'wishes', 'letter', 'memories', 'sky', 'final'],

  colors: {
    midnightBlack: '#03050a',
    deepNavy: '#0a1630',
    champagneGold: '#e5c57a',
    platinumSilver: '#d5dce8',
    pearlWhite: '#f7f5f0',
    auroraBlue: '#4f7ed6',
  },

  animation: {
    typingSpeedMs: 28,
    enableParallax: true,
    enableFloatingEmojis: true,
    fireworksDensity: 'rich',
  },

  music: {
    title: 'Midnight Reflection',
    artist: 'New Year 2027',
    src: '/assets/music/song.mp3',
    coverArt: '/src/assets/images/album_midnight_cover_1798288870177.jpg',
    fallbackDurationSec: 176,
  },

  intro: {
    eyebrow: 'SOME MOMENTS ARE MADE TO BE REMEMBERED.',
    quote: '«ليست كل البدايات عابرة، فبعضها يستحق أن نتوقف عنده قليلاً.»',
    teaser: 'هناك شيء أعددته لك...',
    cta: 'اكتشف المفاجأة ✨',
  },

  countdown: {
    startFrom: 3,
    heading: 'WELCOME TO 2027.',
    subtitle: '«عام جديد، وصفحات لم تُكتب بعد.»',
    skipLabel: 'تخطي',
    soundOnLabel: 'كتم صوت الاحتفال',
    soundOffLabel: 'تفعيل صوت الاحتفال',
  },

  wishes: {
    title: 'أمنيات لعام جديد',
    subtitle: 'اضغط على أي بطاقة لتتفتح تفاصيل الأمنية',
    items: [
      {
        id: 'peace-heart',
        emoji: '🤍',
        title: 'أن تجد في أيامك ما يطمئن قلبك.',
        detail: 'سكينةٌ حقيقية تلازمك في كل تفاصيل يومك، وتبدّد كل ما يثقل خاطرك.',
        glow: 'platinum',
      },
      {
        id: 'hidden-wishes',
        emoji: '✨',
        title: 'أن تتحقق أمنياتك التي أخفيتها في أعماقك.',
        detail: 'تلك الدعوات الصامتة التي لم تبُح بها لأحد، لتعود إليك واقعاً يبهج روحك.',
        glow: 'gold',
      },
      {
        id: 'inner-peace',
        emoji: '🕊️',
        title: 'أن تنال من السلام بقدر ما منحت الآخرين.',
        detail: 'أن يعود إليك لطفك مضاعفاً، وتنعم بهدوء يليق بنقاء قلبك.',
        glow: 'aurora',
      },
      {
        id: 'calm-nights',
        emoji: '🌙',
        title: 'أن تكون لياليك هادئة، وصباحاتك مليئة بالأمل.',
        detail: 'أن تنام مطمئناً، وتستيقظ كل صباح على شعور جميل بأن القادم أفضل.',
        glow: 'aurora',
      },
      {
        id: 'open-doors',
        emoji: '🦋',
        title: 'أن تفتح لك الحياة أبواباً أجمل مما توقعت.',
        detail: 'فرصٌ لطيفة وبدايات مدهشة تعوّضك عن كل ما تأخّر في وقته.',
        glow: 'platinum',
      },
      {
        id: 'true-hearts',
        emoji: '❤️',
        title: 'أن تحيط بك القلوب الصادقة التي تعرف قيمتك.',
        detail: 'أرواحٌ وفية تبقى بجانبك في اليسر والعسر، وتمنحك الصدق والدفء.',
        glow: 'gold',
      },
    ],
    nextCta: 'الرسالة',
  },

  letter: {
    title: 'رسالة كُتبت لك...',
    envelopeHint: 'كل كلمةٍ في داخلها كُتبت بصدقٍ وتأنٍّ',
    openCta: 'افتح الرسالة 💌',
    revealAllLabel: 'إظهار الرسالة كاملة',
    rereadLabel: 'إعادة قراءة الرسالة',
    paragraphs: [
      'مع انبلاج عامٍ جديد، لا أريد أن أكتفي بتهنئتك بمرور عامٍ ومجيء آخر؛ بل أتمنى لك زمناً يكون أكثر رحمةً بقلبك، وأوسع اتساعاً لأحلامك، وأقرب إلى الصورة التي طالما تمنّيت أن ترى حياتك عليها.',
      'أتمنى أن تحمل إليك الأيام القادمة أفراحاً لا تحتاج إلى تفسير، وطمأنينةً لا يعكّر صفوها شيء، وأن تجد في تفاصيل الحياة الصغيرة ما يعيد إلى روحك دهشتها الأولى.',
      'أتمنى أن تتحقق الأمنيات التي لم تجد طريقها إلى الكلمات، وأن تنفتح أمامك أبوابٌ لم تكن تتوقع وجودها، وأن تعوّضك الحياة عن كل انتظارٍ طال، وعن كل لحظةٍ مرّت ثقيلةً على قلبك.',
      'وإن لم تكن الحياة كما نرجو دائماً، فأتمنى أن تمتلك من القوة ما يعينك على عبورها، ومن الأمل ما يجعلك ترى في كل نهاية بدايةً محتملة.',
      'لا أعلم ماذا تخبئ لنا السنوات المقبلة، لكنني أتمنى أن تكون هذه السنة من السنوات التي تلتفت إليها يوماً، فتبتسم لأنك عشتها، ولأن أشياء جميلة حدثت فيها، ولأنك كنت فيها أقرب إلى نفسك وأمنياتك.',
      'عامٌ جديد سعيد، وأيامٌ تليق بقلبك، وأمنياتٌ تجد طريقها إليك.',
    ],
    closing: 'كل عام وأنت بخير. 🤍',
    nextCta: 'لحظات تستحق البقاء',
  },

  memories: {
    title: 'لحظات تستحق البقاء',
    subtitle: 'معرض بصري هادئ يمكن ملؤه بصورك الحقيقية متى شئت',
    abstractBadge: 'خلفية فنية تجريدية · ليست صورة ذكرى حقيقية',
    addPhotoLabel: 'إضافة صورة',
    changePhotoLabel: 'تغيير الصورة',
    editCaptionLabel: 'تعديل التعليق',
    items: [
      {
        id: 'mem-1',
        label: '01',
        title: 'لوحة البداية',
        caption: 'مساحة مخصصة لإضافة أول صورة تحب الاحتفاظ بها في هذا المعرض.',
        tone: 'gold',
      },
      {
        id: 'mem-2',
        label: '02',
        title: 'أثرٌ لا يزول',
        caption: 'يمكنك إضافة تعليقك الخاص أسفل كل صورة ليبقى معناها حاضراً.',
        tone: 'aurora',
      },
      {
        id: 'mem-3',
        label: '03',
        title: 'سكون المساء',
        caption: 'خلفية ليلية هادئة بانتظار لحظة حقيقية تُختار بعناية.',
        tone: 'platinum',
      },
      {
        id: 'mem-4',
        label: '04',
        title: 'ما هو قادم',
        caption: 'بطاقة فارغة مخصصة لأجمل ذكرى ستصنعها في عام 2027.',
        tone: 'midnight',
      },
    ],
    nextCta: 'سماء الأمنيات',
  },

  sky: {
    title: 'سماء الأمنيات',
    quote: '«لتكن السماء شاهدةً على أمنياتٍ لا تعرف المستحيل.»',
    tapHint: 'المس السماء في أي مكان لإطلاق الألعاب النارية',
    nextCta: 'المشهد الختامي',
  },

  final: {
    year: '2027',
    heading: 'A NEW CHAPTER BEGINS.',
    messageOne: '«أتمنى أن تكون هذه السنة بدايةً لكل ما تمنّيته، ونهايةً لكل ما أثقل قلبك.»',
    messageTwo: '«إلى أيامٍ أجمل، وأحلامٍ أكبر، وذكرياتٍ تستحق أن تبقى.»',
    greeting: 'كل عام وأنت بخير.',
    signature: 'With Love. ❤️',
    replayCta: 'عِش التجربة من جديد.',
  },

  player: {
    playLabel: 'تشغيل',
    pauseLabel: 'إيقاف مؤقت',
    expandLabel: 'توسيع المشغل',
    collapseLabel: 'تصغير المشغل',
    hideLabel: 'إخفاء المشغل',
    showLabel: 'إظهار المشغل',
    volumeLabel: 'مستوى الصوت',
    ambientLabel: 'معزوفة ليلية هادئة مدمجة',
    replaceHint: 'لإضافة أغنيتك ضع الملف في public/assets/music/song.mp3',
  },
};
