import { useState } from 'react'
import { UserPlus, TrendingUp, AlertTriangle } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { getLinkedPupils, linkPupilToParent, getPupilStats } from '../lib/db'
import { MOCK_EXERCISES, getMockStats } from '../lib/mockData'

export function ParentDashboard() {

  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const pupils = user ? getLinkedPupils(user.id) : []

  const [linkEmail, setLinkEmail] = useState('')
  const [linkError, setLinkError] = useState<string | null>(null)
  const [linkSuccess, setLinkSuccess] = useState(false)
  const [showLink, setShowLink] = useState(false)

  const handleLinkPupil = () => {
    if (!user || !linkEmail.trim()) return
    setLinkError(null)
    setLinkSuccess(false)

    const result = linkPupilToParent(user.id, linkEmail)
    if (result.success) {
      setLinkSuccess(true)
      setLinkEmail('')
      setTimeout(() => setLinkSuccess(false), 3000)
    } else {
      setLinkError(result.error || 'خطأ في ربط الحساب')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#e8eeff] to-[#f5f0ff] flex flex-col">
      {/* Header */}
      <header className="w-full bg-white/60 backdrop-blur-xl p-5 flex items-center justify-between sticky top-0 z-10 border-b border-indigo-100/50">
        <div>
          <h1 className="text-2xl font-black text-accent-600">لوحة الولي</h1>
          <p className="text-slate-400 text-sm font-medium">مرحباً {user?.displayName} 👋</p>
        </div>
        <button
          onClick={logout}
          className="px-4 py-2 bg-red-50 text-red-500 rounded-xl font-bold text-sm hover:bg-red-100 transition-colors"
        >
          خروج
        </button>
      </header>

      <main className="w-full max-w-4xl mx-auto p-6 flex flex-col gap-6">
        {/* Link pupil section */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
              <UserPlus className="w-5 h-5" /> ربط حساب تلميذ
            </h2>
            <button
              onClick={() => setShowLink(!showLink)}
              className="text-sm text-accent-600 font-bold"
            >
              {showLink ? 'إغلاق' : '+ ربط تلميذ'}
            </button>
          </div>

          {showLink && (
            <div className="flex gap-3">
              <input
                type="email"
                value={linkEmail}
                onChange={(e) => setLinkEmail(e.target.value)}
                placeholder="البريد الإلكتروني للتلميذ"
                className="flex-1 px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 focus:border-accent-400 outline-none font-sans"
                dir="ltr"
              />
              <button
                onClick={handleLinkPupil}
                className="px-6 py-3 bg-accent-500 text-white rounded-2xl font-bold hover:bg-accent-600 transition-colors"
              >
                ربط
              </button>
            </div>
          )}

          {linkError && (
            <p className="mt-3 text-sm text-red-600 font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> {linkError}
            </p>
          )}
          {linkSuccess && (
            <p className="mt-3 text-sm text-primary-600 font-bold">✅ تم ربط الحساب بنجاح!</p>
          )}
        </div>

        {/* Pupils list */}
        {pupils.length === 0 ? (
          <div className="bg-white p-10 rounded-3xl shadow-sm border border-slate-100 text-center">
            <div className="text-5xl mb-4">👨‍👩‍👧</div>
            <h3 className="text-lg font-bold text-slate-700 mb-2">لا يوجد تلاميذ مرتبطين</h3>
            <p className="text-slate-400">قم بربط حساب تلميذ لمتابعة أدائه</p>
          </div>
        ) : (
          pupils.map((pupil) => {
            let stats = getPupilStats(pupil.id)
            const isMock = stats.totalExercises === 0
            
            // If the pupil has no exercises, show the mock data for demonstration
            if (isMock) {
              const mockStats = getMockStats()
              stats = {
                totalExercises: mockStats.totalExercises,
                avgScore: mockStats.avgScore,
                recentExercises: MOCK_EXERCISES.slice(0, 5),
                recurringMistakes: [
                  { type: 'إعراب', count: 3, subject: 'لغة عربية' },
                  { type: 'خطأ_في_القسمة', count: 2, subject: 'رياضيات' }
                ]
              }
            }

            return (
              <div key={pupil.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                {/* Pupil header */}
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-14 h-14 bg-gradient-to-br from-secondary-400 to-blue-500 rounded-full flex items-center justify-center text-2xl text-white font-black">
                    {pupil.displayName.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                      {pupil.displayName}
                      {isMock && <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-lg font-bold">بيانات تجريبية</span>}
                    </h3>
                    <p className="text-sm text-slate-400">{pupil.gradeLevel || 'غير محدد'}</p>
                  </div>
                </div>

                {/* Stats grid */}
                <div className="grid grid-cols-2 gap-4 mb-5">
                  <div className="p-4 bg-primary-50 rounded-2xl">
                    <div className="text-3xl font-black text-primary-600 mb-1">{stats.totalExercises}</div>
                    <div className="text-sm font-bold text-primary-800/60">تمرين منجز</div>
                  </div>
                  <div className="p-4 bg-secondary-50 rounded-2xl">
                    <div className="text-3xl font-black text-secondary-600 mb-1">{stats.avgScore}%</div>
                    <div className="text-sm font-bold text-secondary-800/60">متوسط النجاح</div>
                  </div>
                </div>

                {/* Recurring mistakes */}
                {stats.recurringMistakes.length > 0 && (
                  <div className="mb-5">
                    <h4 className="text-sm font-bold text-slate-500 mb-3 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" /> الأخطاء المتكررة
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {stats.recurringMistakes.slice(0, 5).map((m, i) => (
                        <span key={i} className="px-3 py-1.5 bg-amber-50 text-amber-700 rounded-xl text-sm font-bold border border-amber-100">
                          {m.type} ({m.count}×)
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recent exercises */}
                {stats.recentExercises.length > 0 && (
                  <div>
                    <h4 className="text-sm font-bold text-slate-500 mb-3 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" /> آخر التمارين
                    </h4>
                    <div className="space-y-2">
                      {stats.recentExercises.map((ex) => (
                        <div key={ex.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
                          <div className={`text-lg font-black ${(ex.overallScore || 0) >= 0.7 ? 'text-primary-500' : 'text-amber-500'}`}>
                            {Math.round((ex.overallScore || 0) * 100)}%
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-700 text-sm truncate">{ex.subject}</p>
                            <p className="text-xs text-slate-400 truncate">{ex.transcription}</p>
                          </div>
                          <span className="text-xs text-slate-400">
                            {new Date(ex.createdAt).toLocaleDateString('ar-DZ')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )
          })
        )}
      </main>
    </div>
  )
}
