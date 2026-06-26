// Gemini AI service for analyzing exercise images
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || ''

const SYSTEM_PROMPT = `أنت مساعد تعليمي للأطفال في المرحلة الابتدائية. سأعطيك صورة لتمرين أو واجب مدرسي.
مهمتك:
1) اقرأ محتوى التمرين من الصورة (OCR).
2) حدّد لكل عنصر/سؤال هل إجابة التلميذ صحيحة أم خاطئة.
3) عند الخطأ، اذكر الإجابة الصحيحة و"نوع الخطأ" بكلمة مفتاحية مختصرة.
4) اكتب شرحًا مبسّطًا جدًا بالعربية يناسب طفلًا، يوضّح سبب الخطأ وكيف يتجنّبه، بجُمل قصيرة وودودة.
5) اقترح تمرينًا واحدًا مشابهًا للتدريب.
إذا كانت الصورة غير واضحة أو لا تحتوي تمرينًا، أعد readable=false.
أعد الإجابة بصيغة JSON فقط، دون أي نص إضافي، وفق المخطط التالي:
{
  "readable": true,
  "subject": "رياضيات",
  "level": "سنة 3 ابتدائي",
  "transcription": "نص التمرين كاملا",
  "items": [
    {
      "text": "نص السؤال أو العملية",
      "is_correct": false,
      "correct_value": "الإجابة الصحيحة",
      "mistake_type": "نوع_الخطأ",
      "where": "موضع الخطأ"
    }
  ],
  "explanation_ar": "شرح مبسط وودود للطفل",
  "similar_exercise": "تمرين مشابه للتدريب",
  "overall_score": 0.5
}`

export interface AnalysisItem {
  text: string
  is_correct: boolean
  correct_value?: string
  mistake_type?: string
  where?: string
}

export interface AnalysisResult {
  readable: boolean
  subject?: string
  level?: string
  transcription?: string
  items?: AnalysisItem[]
  explanation_ar?: string
  similar_exercise?: string
  overall_score?: number
  error?: string
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      // Remove the data:image/...;base64, prefix
      const base64 = result.split(',')[1]
      resolve(base64)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

// Compress image client-side before sending (max 1600px long edge)
function compressImage(file: File, maxSize = 1600): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      let { width, height } = img

      // Only resize if larger than maxSize
      if (width <= maxSize && height <= maxSize) {
        resolve(file)
        return
      }

      if (width > height) {
        height = Math.round((height * maxSize) / width)
        width = maxSize
      } else {
        width = Math.round((width * maxSize) / height)
        height = maxSize
      }

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0, width, height)

      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(new File([blob], file.name, { type: 'image/jpeg' }))
          } else {
            resolve(file)
          }
        },
        'image/jpeg',
        0.85
      )
    }
    img.src = url
  })
}

export async function analyzeExercise(
  file: File,
  subjectHint?: string,
  level?: string
): Promise<AnalysisResult> {
  try {
    // 1. Compress image
    const compressed = await compressImage(file)

    // 2. Convert to base64
    const base64Data = await fileToBase64(compressed)

    // 3. Call Gemini API
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }],
          },
          contents: [
            {
              parts: [
                {
                  text: `المستوى: ${level || 'غير محدد'}\nالمادة: ${subjectHint || 'غير محدد'}\nقم بتحليل الصورة المرفقة وأعد النتيجة بصيغة JSON.`,
                },
                {
                  inlineData: {
                    mimeType: 'image/jpeg',
                    data: base64Data,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }),
      }
    )

    if (!response.ok) {
      const errorData = await response.json()
      console.error('Gemini API error:', errorData)
      throw new Error('فشل الاتصال بالذكاء الاصطناعي')
    }

    const data = await response.json()
    const textOutput = data.candidates?.[0]?.content?.parts?.[0]?.text

    if (!textOutput) {
      return { readable: false, error: 'لم أتمكّن من قراءة الصورة بوضوح' }
    }

    const parsed: AnalysisResult = JSON.parse(textOutput)

    if (!parsed.readable) {
      return { readable: false, error: 'لم أتمكّن من قراءة الصورة بوضوح، حاول مرة أخرى بصورة أوضح' }
    }

    return parsed
  } catch (err: any) {
    console.error('Analysis error:', err)
    return {
      readable: false,
      error: err.message || 'حدث خطأ أثناء التحليل. حاول مرة أخرى.',
    }
  }
}
