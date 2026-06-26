import { useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { LogIn, UserPlus, GraduationCap, Users } from 'lucide-react'

const GRADE_LEVELS = [
  'سنة 1 ابتدائي',
  'سنة 2 ابتدائي',
  'سنة 3 ابتدائي',
  'سنة 4 ابتدائي',
  'سنة 5 ابتدائي',
]

export function Welcome() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [grade, setGrade] = useState(GRADE_LEVELS[2])
  const [role, setRole] = useState<'pupil' | 'parent'>('pupil')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const authSignup = useAuthStore((s) => s.signup)
  const authLogin = useAuthStore((s) => s.login)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    setTimeout(() => {
      if (isLogin) {
        const result = authLogin(email, password)
        if (!result.success) setError(result.error || 'خطأ في تسجيل الدخول')
      } else {
        if (!name.trim()) {
          setError('يرجى إدخال الاسم')
          setLoading(false)
          return
        }
        const result = authSignup(email, password, role, name, grade)
        if (!result.success) setError(result.error || 'خطأ في إنشاء الحساب')
      }
      setLoading(false)
    }, 300)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-gradient-to-br from-[#e0e8ff] via-[#eef2ff] to-[#f5f0ff]">
      {/* Floating decorative shapes */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-10 w-32 h-32 bg-primary-500/10 rounded-full blur-2xl animate-pulse" />
        <div className="absolute bottom-32 left-10 w-40 h-40 bg-secondary-500/10 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 right-1/3 w-24 h-24 bg-accent-500/10 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="w-full max-w-md bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-slate-200/50 overflow-hidden border border-white/50 relative z-10">
        {/* Header */}
        <div className="bg-gradient-to-br from-primary-500 to-emerald-600 p-10 text-white text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(255,255,255,0.15),transparent)]" />
          <div className="relative z-10">
            <div className="text-6xl mb-3">📚</div>
            <h1 className="text-5xl font-black mb-2 tracking-tight drop-shadow-sm">فهمني</h1>
            <p className="text-emerald-100 text-lg font-medium">صوّر... افهم... صحّح</p>
          </div>
        </div>

        <div className="p-8">
          <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">
            {isLogin ? 'تسجيل الدخول 👋' : 'حساب جديد ✨'}
          </h2>

          {error && (
            <div className="mb-5 p-4 bg-red-50 text-red-600 rounded-2xl text-sm font-bold border border-red-100 text-center">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Role selection (signup only) */}
            {!isLogin && (
              <div className="flex gap-3 mb-4">
                <button
                  type="button"
                  onClick={() => setRole('pupil')}
                  className={`flex-1 py-4 px-4 rounded-2xl font-bold transition-all flex flex-col items-center gap-2 ${
                    role === 'pupil'
                      ? 'bg-gradient-to-br from-secondary-500 to-blue-600 text-white shadow-lg shadow-secondary-500/30 scale-105'
                      : 'bg-slate-50 text-slate-400 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  <GraduationCap className="w-6 h-6" />
                  <span>تلميذ 🎒</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('parent')}
                  className={`flex-1 py-4 px-4 rounded-2xl font-bold transition-all flex flex-col items-center gap-2 ${
                    role === 'parent'
                      ? 'bg-gradient-to-br from-accent-500 to-purple-600 text-white shadow-lg shadow-accent-500/30 scale-105'
                      : 'bg-slate-50 text-slate-400 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  <Users className="w-6 h-6" />
                  <span>ولي 👨‍👩‍👧</span>
                </button>
              </div>
            )}

            {/* Name (signup only) */}
            {!isLogin && (
              <div>
                <label className="block text-sm font-bold text-slate-600 mb-2">
                  {role === 'pupil' ? 'اسم التلميذ' : 'اسم الولي'}
                </label>
                <input
                  type="text"
                  required={!isLogin}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-5 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-100 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all font-sans text-lg"
                  placeholder={role === 'pupil' ? 'مثال: أحمد' : 'مثال: محمد'}
                />
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-sm font-bold text-slate-600 mb-2">البريد الإلكتروني</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-5 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-100 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all font-sans text-lg"
                placeholder="example@email.com"
                dir="ltr"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-bold text-slate-600 mb-2">كلمة المرور</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-5 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-100 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all font-sans text-lg"
                placeholder="••••••••"
                dir="ltr"
                minLength={4}
              />
            </div>

            {/* Grade level (pupil signup only) */}
            {!isLogin && role === 'pupil' && (
              <div>
                <label className="block text-sm font-bold text-slate-600 mb-2">المستوى الدراسي</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full px-5 py-3.5 rounded-2xl bg-slate-50 border-2 border-slate-100 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/10 outline-none transition-all font-sans text-lg appearance-none cursor-pointer"
                >
                  {GRADE_LEVELS.map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 mt-2 bg-gradient-to-r from-primary-500 to-emerald-600 hover:from-primary-600 hover:to-emerald-700 text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all active:scale-[0.97] disabled:opacity-50 shadow-xl shadow-primary-500/25"
            >
              {loading ? (
                <span className="animate-pulse">جاري التحميل...</span>
              ) : isLogin ? (
                <>تسجيل الدخول <LogIn className="w-5 h-5" /></>
              ) : (
                <>إنشاء الحساب <UserPlus className="w-5 h-5" /></>
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => { setIsLogin(!isLogin); setError(null) }}
              className="text-primary-600 hover:text-primary-700 font-bold text-sm"
            >
              {isLogin ? 'ليس لديك حساب؟ سجّل الآن' : 'لديك حساب؟ سجّل دخولك'}
            </button>
          </div>
        </div>
      </div>

      <p className="mt-6 text-xs text-slate-400 max-w-xs text-center relative z-10">
        🔒 بياناتك آمنة ومحمية. لا يتم مشاركة صور التمارين مع أي طرف خارجي.
      </p>
    </div>
  )
}
