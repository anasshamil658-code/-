import { Track } from '../types';

export const DEFAULT_TRACKS: Track[] = [
  {
    id: 'fairouz-nasam',
    title: 'نسّم علينا الهوى',
    artist: 'فيروز (جارة القمر)',
    duration: '04:15',
    size: '9.7 MB',
    genre: 'طرب كلاسيكي',
    coverUrl: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=400&q=80',
    frequency: 349.23, // F4 note for synthesis
    type: 'sine',
    audioUrl: '',
    meaning: 'أغنية وطنية دافئة تعبّر عن الشوق واللوعة للوطن والأهل، كنسيم عليل يمرّ على الروح ويحمل معه ذكريات الطفولة وبيوت الضيعة القديمة في لبنان.'
  },
  {
    id: 'umm-kulthum-leila',
    title: 'ألف ليلة وليلة',
    artist: 'أم كلثوم (كوكب الشرق)',
    duration: '12:40',
    size: '29.1 MB',
    genre: 'طرب أصيل',
    coverUrl: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=400&q=80',
    frequency: 293.66, // D4 note for synthesis
    type: 'triangle',
    audioUrl: '',
    meaning: 'رائعة كوكب الشرق التي تصف لوعة الحب وجمال اللقاء في ليالٍ أشبه بحكايات ألف ليلة وليلة الأسطورية، حيث يتوقف الزمن ليعيش العشاق في عالم من السحر والنغم.'
  },
  {
    id: 'halim-qariat',
    title: 'قارئة الفنجان',
    artist: 'عبد الحليم حافظ (العندليب الأسمر)',
    duration: '08:32',
    size: '19.5 MB',
    genre: 'طرب رومانسي',
    coverUrl: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=400&q=80',
    frequency: 329.63, // E4 note for synthesis
    type: 'sine',
    audioUrl: '',
    meaning: 'القصيدة التاريخية للشاعر نزار قباني، تجسد رحلة الحب المستحيل والأقدار المرسومة بدقة وتألق حليم في أدائها كآخر معزوفاته الخالدة.'
  },
  {
    id: 'warda-batwanes',
    title: 'بتونس بيك',
    artist: 'وردة الجزائرية (أميرة الطرب)',
    duration: '05:50',
    size: '13.4 MB',
    genre: 'طرب شرقي',
    coverUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    frequency: 392.00, // G4 note for synthesis
    type: 'sine',
    audioUrl: '',
    meaning: 'لحن شرقي راقص مفعم بالحيوية والدفء، تعبر فيه وردة عن شعور الأنس والطمأنينة بوجود المحبوب، وكيف تتبدد الغربة والوحشة في قربه.'
  },
  {
    id: 'kadim-zeedini',
    title: 'زيديني عشقاً',
    artist: 'كاظم الساهر (القيصر)',
    duration: '06:20',
    size: '14.5 MB',
    genre: 'رومانسية عربية',
    coverUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=400&q=80',
    frequency: 261.63, // C4 note for synthesis
    type: 'sine',
    audioUrl: '',
    meaning: 'أيقونة القيصر الرومانسية المستوحاة من قصائد الحب العذري، حيث يندمج صوته الدافئ مع الحان الأوركسترا الفاخرة ليخلد مشاعر العشق الأبدي.'
  },
  {
    id: 'amr-diab-tamally',
    title: 'تملي معاك',
    artist: 'عمرو دياب (الهضبة)',
    duration: '04:30',
    size: '10.3 MB',
    genre: 'موسيقى بوب',
    coverUrl: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=400&q=80',
    frequency: 440.00, // A4 note for synthesis
    type: 'sine',
    audioUrl: '',
    meaning: 'الأغنية الأوسع انتشاراً على مستوى العالم للهضبة، بلمسة الجيتار الإسباني الساحر وكلماتها التي تعبر عن الحب والتعلق اللامتناهي بمشاعره العذبة.'
  }
];

export const DUMMY_TRACK: Track = {
  id: 'empty-placeholder',
  title: 'لا توجد أغاني حالياً',
  artist: 'قم بإضافة أغنيتك الخاصة للتشغيل',
  duration: '00:00',
  size: '0 MB',
  genre: 'فارغ',
  coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&auto=format&fit=crop&q=80',
  frequency: 0,
  type: 'sine',
  audioUrl: ''
};
