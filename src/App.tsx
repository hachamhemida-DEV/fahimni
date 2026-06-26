import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'

import { Welcome } from './screens/Welcome'
import { Home } from './screens/Home'
import { ParentDashboard } from './screens/ParentDashboard'
import { Capture } from './screens/Capture'
import { Result } from './screens/Result'
import { Settings } from './screens/Settings'

function App() {
  const { user, isLoading, initialize } = useAuthStore()

  useEffect(() => {
    initialize()
  }, [])

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-[#e0e8ff] via-[#eef2ff] to-[#f5f0ff]">
        <div className="text-5xl mb-4 animate-bounce">📚</div>
        <h1 className="text-3xl font-black text-primary-600 mb-2">فهمني</h1>
        <p className="text-slate-400 font-medium animate-pulse">جاري التحميل...</p>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        {!user ? (
          <>
            <Route path="/" element={<Welcome />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        ) : user.role === 'parent' ? (
          <>
            <Route path="/" element={<ParentDashboard />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        ) : (
          <>
            <Route path="/" element={<Home />} />
            <Route path="/capture" element={<Capture />} />
            <Route path="/result/:id" element={<Result />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
  )
}

export default App
