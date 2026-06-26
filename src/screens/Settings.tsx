import { useNavigate } from 'react-router-dom'
import { ArrowRight, Volume2, Moon, Globe, Trash2 } from 'lucide-react'
import { useAuthStore } from '../store/authStore'

export function Settings() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  const handleDeleteData = () => {
    if (confirm('هل أنت متأكد؟ سيتم حذف جميع بياناتك نهائياً.')) {
      localStorage.clear()
      logout()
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
        <h1 className="text-xl font-bold text-slate-800 flex-1 text-center ml-10">الإعدادات</h1>
      </header>

      <main className="w-full max-w-md mx-auto p-6 flex flex-col gap-6">
        {/* Profile card */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-emerald-500 rounded-full flex items-center justify-center text-3xl text-white font-black mx-auto mb-3">
            {user?.displayName?.charAt(0) || '؟'}
          </div>
          <h2 className="text-xl font-bold text-slate-800">{user?.displayName}</h2>
          <p className="text-slate-400 text-sm">{user?.email}</p>
          <div className="mt-2 inline-flex px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-sm font-bold">
            {user?.role === 'pupil' ? '🎒 تلميذ' : '👨‍👩‍👧 ولي'}
            {user?.gradeLevel && ` · ${user.gradeLevel}`}
          </div>
        </div>

        {/* Settings list */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden divide-y divide-slate-50">
          <div className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
              <Volume2 className="w-5 h-5 text-blue-500" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-slate-800">القراءة الصوتية</p>
              <p className="text-sm text-slate-400">مفعّلة (تعتمد على المتصفح)</p>
            </div>
          </div>

          <div className="p-5 flex items-center gap-4">
            <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center">
              <Globe className="w-5 h-5 text-purple-500" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-slate-800">اللغة</p>
              <p className="text-sm text-slate-400">العربية</p>
            </div>
            <span className="text-xs bg-slate-100 text-slate-400 px-2 py-1 rounded-lg font-bold">قريباً: الفرنسية</span>
          </div>

          <div className="p-5 flex items-center gap-4 opacity-50">
            <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
              <Moon className="w-5 h-5 text-slate-500" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-slate-800">الوضع الليلي</p>
              <p className="text-sm text-slate-400">قريباً</p>
            </div>
          </div>
        </div>

        {/* Danger zone */}
        <div className="bg-white rounded-3xl shadow-sm border border-red-100 overflow-hidden">
          <button
            onClick={handleDeleteData}
            className="w-full p-5 flex items-center gap-4 hover:bg-red-50 transition-colors"
          >
            <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center">
              <Trash2 className="w-5 h-5 text-red-500" />
            </div>
            <div className="flex-1 text-right">
              <p className="font-bold text-red-600">حذف جميع بياناتي</p>
              <p className="text-sm text-red-400">سيتم حذف الحساب والتمارين نهائياً</p>
            </div>
          </button>
        </div>

        <button
          onClick={logout}
          className="w-full py-4 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-2xl font-bold transition-colors"
        >
          تسجيل الخروج
        </button>
      </main>
    </div>
  )
}
