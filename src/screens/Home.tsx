import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { Settings, LogOut, History, Trophy, Flame, Star } from 'lucide-react'
import { getExercisesForPupil } from '../lib/db'
import { MOCK_EXERCISES } from '../lib/mockData'

function getSubjectEmoji(subject: string): string {
  if (subject.includes('رياضيات')) return '🔢'
  if (subject.includes('عربية')) return '📚'
  if (subject.includes('فرنسية')) return '🇫🇷'
  if (subject.includes('علوم')) return '🔬'
  return '📝'
}

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `منذ ${mins} دقيقة`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `منذ ${hours} ساعة`
  const days = Math.floor(hours / 24)
  return `منذ ${days} يوم`
}

export function Home() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  // Merge real exercises with mock data
  const realExercises = user ? getExercisesForPupil(user.id) : []
  const exercises = realExercises.length > 0 ? realExercises : MOCK_EXERCISES

  // Stats
  const totalExercises = exercises.length
  const avgScore = totalExercises > 0
    ? Math.round((exercises.reduce((s, e) => s + (e.overallScore || 0), 0) / totalExercises) * 100)
    : 0
  const streak = Math.min(totalExercises, 5) // Simulated streak

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e8eeff] via-[#f0f4ff] to-[#f5f0ff] flex flex-col">
      {/* Header */}
      <header className="w-full bg-white/60 backdrop-blur-xl p-5 flex items-center justify-between sticky top-0 z-10 border-b border-indigo-100/50">
        <div>
          <h1 className="text-2xl font-black bg-gradient-to-r from-primary-500 to-secondary-500 bg-clip-text text-transparent">فهمني</h1>
          <p className="text-slate-500 text-sm font-medium">مرحباً {user?.displayName || 'يا بطل'}! 🌟</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => navigate('/settings')}
            className="w-10 h-10 bg-indigo-50 rounded-full flex items-center justify-center hover:bg-indigo-100 transition-colors"
          >
            <Settings className="w-5 h-5 text-indigo-400" />
          </button>
          <button
            onClick={logout}
            className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center hover:bg-red-100 transition-colors"
          >
            <LogOut className="w-5 h-5 text-red-400" />
          </button>
        </div>
      </header>

      <main className="w-full max-w-2xl mx-auto flex-1 flex flex-col p-5 gap-6">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-gradient-to-br from-amber-400 to-orange-500 p-4 rounded-2xl text-white text-center shadow-lg shadow-amber-500/20">
            <Trophy className="w-6 h-6 mx-auto mb-1" />
            <div className="text-2xl font-black">{totalExercises}</div>
            <div className="text-xs font-bold text-white/80">تمرين منجز</div>
          </div>
          <div className="bg-gradient-to-br from-primary-400 to-emerald-500 p-4 rounded-2xl text-white text-center shadow-lg shadow-primary-500/20">
            <Star className="w-6 h-6 mx-auto mb-1" />
            <div className="text-2xl font-black">{avgScore}%</div>
            <div className="text-xs font-bold text-white/80">معدل النجاح</div>
          </div>
          <div className="bg-gradient-to-br from-secondary-400 to-indigo-500 p-4 rounded-2xl text-white text-center shadow-lg shadow-secondary-500/20">
            <Flame className="w-6 h-6 mx-auto mb-1" />
            <div className="text-2xl font-black">{streak} 🔥</div>
            <div className="text-xs font-bold text-white/80">أيام متتالية</div>
          </div>
        </div>

        {/* Big capture button */}
        <button
          onClick={() => navigate('/capture')}
          className="w-full aspect-[16/9] bg-gradient-to-br from-indigo-500 via-secondary-500 to-purple-600 rounded-3xl shadow-2xl shadow-secondary-500/30 flex flex-col items-center justify-center text-white gap-3 transition-all active:scale-[0.97] hover:-translate-y-1 relative overflow-hidden group"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.2),transparent)] group-hover:opacity-80 transition-opacity" />
          <div className="absolute -bottom-8 -right-8 w-40 h-40 bg-white/10 rounded-full blur-xl" />
          <div className="absolute -top-8 -left-8 w-32 h-32 bg-white/10 rounded-full blur-xl" />
          <div className="w-18 h-18 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm text-5xl animate-bounce relative z-10" style={{ animationDuration: '2s' }}>
            📷
          </div>
          <span className="text-3xl font-black relative z-10">صوّر تمرينك</span>
          <span className="text-indigo-200 font-medium relative z-10 text-sm">التقط صورة أو اختر من المعرض</span>
        </button>

        {/* Subject chips */}
        <div>
          <h2 className="text-lg font-bold text-slate-700 mb-3">اختر المادة</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { name: 'رياضيات', emoji: '🔢', gradient: 'from-blue-50 to-indigo-50', border: 'border-blue-200', text: 'text-blue-700' },
              { name: 'لغة عربية', emoji: '📚', gradient: 'from-amber-50 to-orange-50', border: 'border-amber-200', text: 'text-amber-700' },
              { name: 'فرنسية', emoji: '🇫🇷', gradient: 'from-rose-50 to-pink-50', border: 'border-rose-200', text: 'text-rose-700' },
              { name: 'علوم', emoji: '🔬', gradient: 'from-teal-50 to-cyan-50', border: 'border-teal-200', text: 'text-teal-700' },
            ].map((subject) => (
              <button
                key={subject.name}
                onClick={() => navigate('/capture', { state: { subject: subject.name } })}
                className={`px-5 py-4 bg-gradient-to-br ${subject.gradient} rounded-2xl border ${subject.border} font-bold ${subject.text} hover:shadow-md transition-all active:scale-95 flex items-center gap-3 text-lg`}
              >
                <span className="text-2xl">{subject.emoji}</span>
                {subject.name}
              </button>
            ))}
          </div>
        </div>

        {/* Recent exercises */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-bold text-slate-700 flex items-center gap-2">
              <History className="w-5 h-5" /> آخر التمارين
            </h2>
            <span className="text-xs text-slate-400 font-bold">{exercises.length} تمرين</span>
          </div>
          <div className="space-y-3">
            {exercises.slice(0, 6).map((ex) => {
              const score = Math.round((ex.overallScore || 0) * 100)
              const isGood = score >= 70
              return (
                <button
                  key={ex.id}
                  onClick={() => navigate('/result/' + ex.id)}
                  className="w-full bg-white/70 backdrop-blur-sm p-4 rounded-2xl border border-white/80 shadow-sm flex items-center gap-4 hover:shadow-md hover:bg-white/90 transition-all text-right group"
                >
                  {/* Subject emoji */}
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 ${
                    isGood ? 'bg-emerald-50' : 'bg-amber-50'
                  }`}>
                    {getSubjectEmoji(ex.subject)}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-slate-800">{ex.subject}</p>
                      <span className="text-xs text-slate-400 font-medium">{timeAgo(ex.createdAt)}</span>
                    </div>
                    <p className="text-sm text-slate-500 truncate">{ex.transcription}</p>
                  </div>

                  {/* Score badge */}
                  <div className={`px-3 py-1.5 rounded-xl font-black text-sm ${
                    isGood
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}>
                    {score}%
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </main>
    </div>
  )
}
