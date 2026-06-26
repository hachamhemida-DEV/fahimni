import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, Volume2, Square, RefreshCcw, CheckCircle, XCircle } from 'lucide-react'
import { getExerciseById } from '../lib/db'
import { getMockExerciseById } from '../lib/mockData'

export function Result() {
  const navigate = useNavigate()
  const { id } = useParams()
  const [isPlayingAudio, setIsPlayingAudio] = useState(false)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])

  // Load voices asynchronously (Brave/Chrome requirement)
  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices()
      setVoices(availableVoices)
    }

    if ('speechSynthesis' in window) {
      loadVoices() // Attempt immediate load
      window.speechSynthesis.onvoiceschanged = loadVoices // Wait for async load
    }
  }, [])

  const exercise = id?.startsWith('mock-') ? getMockExerciseById(id) : (id ? getExerciseById(id) : null)

  if (!exercise) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
        <div className="text-center">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-xl font-bold text-slate-700 mb-4">لم يتم العثور على التمرين</h2>
          <button onClick={() => navigate('/')} className="px-6 py-3 bg-primary-500 text-white rounded-2xl font-bold">
            العودة للصفحة الرئيسية
          </button>
        </div>
      </div>
    )
  }

  const playAudio = () => {
    if ('speechSynthesis' in window) {
      if (isPlayingAudio) {
        window.speechSynthesis.cancel()
        setIsPlayingAudio(false)
        return
      }

      const utterance = new SpeechSynthesisUtterance(exercise.explanationAr)
      utterance.lang = 'ar-SA'
      utterance.rate = 0.85

      // Force the browser to use an Arabic voice if available
      // Fallback to Microsoft/Google Arabic voices explicitly
      const arabicVoice = voices.find(v => 
        v.lang.startsWith('ar') || 
        v.name.toLowerCase().includes('arabic') ||
        v.name.includes('العربية')
      )
      
      if (arabicVoice) {
        utterance.voice = arabicVoice
      } else {
        // If still no voice found, try to grab them again right now
        const currentVoices = window.speechSynthesis.getVoices()
        const fallbackVoice = currentVoices.find(v => v.lang.startsWith('ar') || v.name.toLowerCase().includes('arabic'))
        if (fallbackVoice) utterance.voice = fallbackVoice
      }

      utterance.onend = () => setIsPlayingAudio(false)
      utterance.onerror = () => setIsPlayingAudio(false)

      setIsPlayingAudio(true)
      window.speechSynthesis.speak(utterance)
    } else {
      alert('عذراً، متصفحك لا يدعم القراءة الصوتية.')
    }
  }

  const scorePercent = Math.round((exercise.overallScore || 0) * 100)
  const isGoodScore = scorePercent >= 70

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
          نتيجة التصحيح
        </h1>
      </header>

      <main className="w-full max-w-lg mx-auto p-6 flex flex-col gap-5">
        {/* Score card */}
        <div className={`p-6 rounded-3xl text-center relative overflow-hidden ${
          isGoodScore
            ? 'bg-gradient-to-br from-primary-400 to-emerald-500'
            : 'bg-gradient-to-br from-amber-400 to-orange-500'
        }`}>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.2),transparent)]" />
          <div className="relative z-10 text-white">
            <div className="text-5xl mb-2">{isGoodScore ? '🎉' : '💪'}</div>
            <div className="text-6xl font-black mb-1">{scorePercent}%</div>
            <p className="font-bold text-white/80 text-lg">
              {isGoodScore ? 'أحسنت يا بطل! عمل رائع' : 'لا بأس! دعنا نتعلم من الأخطاء'}
            </p>
          </div>
        </div>

        {/* Original image */}
        {exercise.imageDataUrl && (
          <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100">
            <h2 className="text-sm font-bold text-slate-500 mb-3">الصورة الأصلية:</h2>
            <img src={exercise.imageDataUrl} alt="التمرين" className="w-full rounded-2xl max-h-48 object-contain bg-slate-50" />
          </div>
        )}

        {/* Transcription & Highlighting */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <h2 className="text-sm font-bold text-slate-500 mb-4">التمرين المكتشف:</h2>
          <div className="space-y-3">
            {(exercise.items || []).map((item: any, idx: number) => (
              <div
                key={idx}
                className={`p-4 rounded-2xl flex items-start gap-3 ${
                  item.is_correct
                    ? 'bg-emerald-50 border border-emerald-100'
                    : 'bg-red-50 border border-red-100'
                }`}
              >
                <div className="mt-1 flex-shrink-0">
                  {item.is_correct ? (
                    <CheckCircle className="w-6 h-6 text-emerald-500" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-500" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`font-bold text-lg ${item.is_correct ? 'text-emerald-800' : 'text-red-800'}`}>
                    {item.text}
                  </p>
                  {!item.is_correct && item.correct_value && (
                    <p className="mt-1 text-primary-700 font-bold bg-primary-50 px-3 py-1.5 rounded-xl inline-block border border-primary-100">
                      ✅ الإجابة الصحيحة: {item.correct_value}
                    </p>
                  )}
                  {!item.is_correct && item.mistake_type && (
                    <p className="mt-1 text-xs text-slate-500 font-medium">
                      نوع الخطأ: {item.mistake_type}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Explanation Card */}
        {exercise.explanationAr && (
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-100 p-6 rounded-3xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-200 rounded-full blur-3xl opacity-30 -mr-10 -mt-10" />

            <div className="flex items-center gap-3 mb-4 relative z-10">
              <div className="bg-blue-100 text-blue-600 p-2.5 rounded-xl">
                <Volume2 className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-800">الشرح 💡</h2>
            </div>

            <p className="text-slate-700 text-lg leading-relaxed font-medium mb-5 relative z-10">
              {exercise.explanationAr}
            </p>

            <button
              onClick={playAudio}
              className={`w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all active:scale-[0.97] shadow-md ${
                isPlayingAudio
                  ? 'bg-red-50 text-red-600 border-2 border-red-200'
                  : 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-blue-500/20'
              }`}
            >
              {isPlayingAudio ? (
                <>إيقاف الصوت <Square className="w-5 h-5" /></>
              ) : (
                <>🔊 اسمع الشرح</>
              )}
            </button>
          </div>
        )}

        {/* Similar Exercise */}
        {exercise.similarExercise && (
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 text-center">
            <div className="inline-flex items-center justify-center w-14 h-14 bg-accent-50 text-accent-500 rounded-full mb-3">
              <RefreshCcw className="w-7 h-7" />
            </div>
            <h3 className="font-bold text-slate-800 mb-3 text-lg">جرّب تمريناً مشابهاً 📝</h3>
            <div className="bg-slate-50 p-5 rounded-2xl text-xl text-slate-700 border border-slate-100 font-bold">
              {exercise.similarExercise}
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="flex gap-4 pb-6">
          <button
            onClick={() => navigate('/capture')}
            className="flex-1 py-4 bg-gradient-to-r from-primary-500 to-emerald-600 text-white rounded-2xl font-bold text-lg transition-transform active:scale-95 shadow-lg shadow-primary-500/20"
          >
            صوّر تمريناً آخر 📷
          </button>
          <button
            onClick={() => navigate('/')}
            className="py-4 px-6 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-2xl font-bold transition-colors"
          >
            الرئيسية
          </button>
        </div>
      </main>
    </div>
  )
}
