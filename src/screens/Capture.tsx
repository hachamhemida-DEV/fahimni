import { useState, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Upload, Camera, ArrowRight, Loader2, AlertTriangle } from 'lucide-react'
import { analyzeExercise } from '../lib/gemini'
import { useAuthStore } from '../store/authStore'
import { saveExercise } from '../lib/db'

export function Capture() {
  const navigate = useNavigate()
  const location = useLocation()
  const user = useAuthStore((s) => s.user)
  const subject = location.state?.subject || 'غير محدد'

  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      setError(null)
      const url = URL.createObjectURL(selectedFile)
      setImagePreview(url)
    }
  }

  const handleAnalyze = async () => {
    if (!file || !user) return

    setIsAnalyzing(true)
    setError(null)

    try {
      const result = await analyzeExercise(file, subject, user.gradeLevel)

      if (!result.readable) {
        setError(result.error || 'لم أتمكّن من قراءة الصورة بوضوح، حاول مرة أخرى بصورة أوضح')
        setIsAnalyzing(false)
        return
      }

      // Save to local DB
      const saved = saveExercise({
        pupilId: user.id,
        subject: result.subject || subject,
        level: result.level || user.gradeLevel || '',
        imageDataUrl: imagePreview || '',
        transcription: result.transcription || '',
        items: result.items || [],
        explanationAr: result.explanation_ar || '',
        similarExercise: result.similar_exercise || '',
        overallScore: result.overall_score || 0,
      })

      navigate('/result/' + saved.id)
    } catch (err: any) {
      setError(err.message || 'حدث خطأ أثناء التحليل')
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e8eeff] to-[#f0f4ff] flex flex-col">
      {/* Header */}
      <header className="w-full bg-white/60 backdrop-blur-xl p-4 flex items-center shadow-sm sticky top-0 z-10 border-b border-indigo-100/50">
        <button
          onClick={() => navigate('/')}
          className="p-2 hover:bg-slate-100 rounded-full transition-colors"
        >
          <ArrowRight className="w-6 h-6 text-slate-700" />
        </button>
        <h1 className="text-xl font-bold text-slate-800 flex-1 text-center ml-10">
          {subject !== 'غير محدد' ? `تمرين ${subject}` : 'صوّر تمرينك'}
        </h1>
      </header>

      <main className="w-full max-w-md mx-auto p-6 flex flex-col flex-1">
        {error && (
          <div className="mb-4 p-4 bg-amber-50 text-amber-700 rounded-2xl text-sm font-bold border border-amber-200 flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            {error}
          </div>
        )}

        {!imagePreview ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-6">
            {/* Drop zone */}
            <div
              className="w-full aspect-[4/5] border-4 border-dashed border-slate-200 rounded-3xl flex flex-col items-center justify-center p-8 bg-white/50 text-slate-400 hover:border-primary-300 hover:bg-primary-50/30 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera className="w-16 h-16 text-slate-300 mb-4" />
              <p className="text-center font-bold text-lg mb-2 text-slate-600">أدخل صورة التمرين هنا</p>
              <p className="text-sm text-center">احرص أن تكون الصورة واضحة ومضاءة جيداً 📸</p>
            </div>

            <div className="flex w-full gap-4">
              <button
                onClick={() => cameraInputRef.current?.click()}
                className="flex-1 py-4 bg-gradient-to-r from-primary-500 to-emerald-600 text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg shadow-primary-500/20"
              >
                <Camera className="w-6 h-6" /> الكاميرا
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 py-4 bg-white border-2 border-slate-200 hover:bg-slate-50 text-slate-700 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-transform active:scale-95"
              >
                <Upload className="w-6 h-6" /> المعرض
              </button>
            </div>

            {/* Hidden inputs */}
            <input type="file" accept="image/*" capture="environment" className="hidden" ref={cameraInputRef} onChange={handleFileChange} />
            <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center gap-6">
            <div className="w-full rounded-3xl overflow-hidden shadow-lg border-4 border-white bg-slate-100">
              <img src={imagePreview} alt="صورة التمرين" className="w-full h-auto object-contain" />
            </div>

            {isAnalyzing && (
              <div className="w-full bg-secondary-50 border border-secondary-100 p-5 rounded-2xl text-center">
                <Loader2 className="w-10 h-10 text-secondary-500 animate-spin mx-auto mb-3" />
                <p className="font-bold text-secondary-700 text-lg">جاري تحليل الصورة...</p>
                <p className="text-sm text-secondary-500 mt-1">الذكاء الاصطناعي يقرأ التمرين 🤖</p>
              </div>
            )}

            <div className="flex w-full gap-4 mt-auto pb-4">
              <button
                onClick={() => { setImagePreview(null); setFile(null); setError(null) }}
                disabled={isAnalyzing}
                className="py-4 px-6 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-2xl font-bold transition-colors disabled:opacity-50"
              >
                إلغاء
              </button>
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="flex-1 py-4 bg-gradient-to-r from-secondary-500 to-blue-600 text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-transform active:scale-95 shadow-lg shadow-secondary-500/20 disabled:opacity-70 disabled:active:scale-100"
              >
                {isAnalyzing ? (
                  <>جاري القراءة...</>
                ) : (
                  <>حلّل الصورة 🔍</>
                )}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
