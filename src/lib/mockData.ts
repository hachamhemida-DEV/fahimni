// Shared mock exercise data for demo purposes
import type { ExerciseRecord } from './db'

export const MOCK_EXERCISES: ExerciseRecord[] = [
  {
    id: 'mock-1',
    pupilId: 'mock',
    subject: 'رياضيات',
    level: 'سنة 3 ابتدائي',
    imageDataUrl: '',
    transcription: '٢٤ + ١٨ = ٤٢ ، ٣٥ - ١٢ = ٢٣ ، ١٥ × ٣ = ٤٥',
    items: [
      { text: '٢٤ + ١٨ = ٤٢', is_correct: true },
      { text: '٣٥ - ١٢ = ٢٣', is_correct: true },
      { text: '١٥ × ٣ = ٤٥', is_correct: true },
    ],
    explanationAr: 'أحسنت يا بطل! جميع الإجابات صحيحة. أنت نجم الرياضيات! ⭐',
    similarExercise: 'احسب: ٢٧ + ١٥ = ؟',
    overallScore: 1.0,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: 'mock-2',
    pupilId: 'mock',
    subject: 'لغة عربية',
    level: 'سنة 3 ابتدائي',
    imageDataUrl: '',
    transcription: 'أكمل الجملة: ذهب الولد إلى ____ / الكتاب كبير',
    items: [
      { text: 'ذهب الولد إلى المدرسة', is_correct: true },
      { text: 'الكتاب كبير', is_correct: false, correct_value: 'الكتابُ كبيرٌ', mistake_type: 'إعراب' },
    ],
    explanationAr: 'أحسنت في الجملة الأولى! في الجملة الثانية نحتاج الضمة لأن "الكتاب" مبتدأ مرفوع و"كبير" خبر مرفوع. تذكّر: المبتدأ والخبر دائماً مرفوعان! 📖',
    similarExercise: 'اكتب جملة مفيدة تبدأ بـ: ذهبت البنتُ...',
    overallScore: 0.5,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
  },
  {
    id: 'mock-3',
    pupilId: 'mock',
    subject: 'رياضيات',
    level: 'سنة 3 ابتدائي',
    imageDataUrl: '',
    transcription: '٤٨ ÷ ٦ = ٧ ، ٧ × ٩ = ٦٣',
    items: [
      { text: '٤٨ ÷ ٦ = ٧', is_correct: false, correct_value: '٨', mistake_type: 'خطأ_في_القسمة' },
      { text: '٧ × ٩ = ٦٣', is_correct: true },
    ],
    explanationAr: 'في عملية القسمة: ٤٨ ÷ ٦ = ٨ وليس ٧. نصيحة: تذكّر أن ٦ × ٨ = ٤٨. جدول الضرب سيساعدك كثيراً في القسمة! 💪',
    similarExercise: 'احسب: ٥٤ ÷ ٩ = ؟',
    overallScore: 0.5,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  },
  {
    id: 'mock-4',
    pupilId: 'mock',
    subject: 'علوم',
    level: 'سنة 3 ابتدائي',
    imageDataUrl: '',
    transcription: 'ما هي حالات المادة الثلاث؟ صلبة، سائلة، غازية',
    items: [
      { text: 'صلبة، سائلة، غازية', is_correct: true },
    ],
    explanationAr: 'ممتاز! حالات المادة الثلاث هي: الصلبة مثل الثلج 🧊، السائلة مثل الماء 💧، والغازية مثل البخار ☁️. أنت عالم صغير!',
    similarExercise: 'اذكر مثالاً لكل حالة من حالات المادة',
    overallScore: 1.0,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
  },
  {
    id: 'mock-5',
    pupilId: 'mock',
    subject: 'رياضيات',
    level: 'سنة 3 ابتدائي',
    imageDataUrl: '',
    transcription: '١٢٣ + ٤٥٦ = ٥٧٩',
    items: [
      { text: '١٢٣ + ٤٥٦ = ٥٧٩', is_correct: true },
    ],
    explanationAr: 'رائع! عملية الجمع صحيحة تماماً. أنت تتقن جمع الأعداد الكبيرة! 🏆',
    similarExercise: 'احسب: ٢٣٤ + ٣٤٥ = ؟',
    overallScore: 1.0,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
  },
]

export function getMockExerciseById(id: string): ExerciseRecord | undefined {
  return MOCK_EXERCISES.find(e => e.id === id)
}

export function getMockStats() {
  const totalExercises = MOCK_EXERCISES.length
  const avgScore = Math.round(
    (MOCK_EXERCISES.reduce((s, e) => s + (e.overallScore || 0), 0) / totalExercises) * 100
  )
  return { totalExercises, avgScore }
}
