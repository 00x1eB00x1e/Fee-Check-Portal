import React, { useState, useEffect } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import ParentCheckPage from './pages/ParentCheckPage'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'

function AppContent() {
  const [page, setPage] = useState('parent')
  const { isAdminLoggedIn, logout } = useApp()

  const [dark, setDark] = useState(() => localStorage.getItem('fc_theme') === 'dark')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
    localStorage.setItem('fc_theme', dark ? 'dark' : 'light')
  }, [dark])

  function handleLogout() {
    logout()
    setPage('parent')
  }

  const showDashboard = page === 'admin-dashboard' && isAdminLoggedIn

  return (
    <div className="app">
      <nav className="nav">
        <div className="nav-inner">
          <button className="nav-brand" onClick={() => setPage('parent')}>
            <span className="nav-logo">📚</span>
            <span>Nifty Shine Tuition Center</span>
          </button>
          <div className="nav-actions">
            {isAdminLoggedIn ? (
              <>
                <button
                  className={`btn btn-ghost btn-sm ${showDashboard ? 'btn-ghost-active' : ''}`}
                  onClick={() => setPage('admin-dashboard')}
                >
                  Dashboard
                </button>
                <button className="btn btn-outline btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <button
                className="btn btn-primary-sm"
                onClick={() => setPage('admin-login')}
              >
                Admin Login
              </button>
            )}
            <button
              className="theme-toggle"
              onClick={() => setDark(d => !d)}
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {dark ? '☀️' : '🌙'}
            </button>
          </div>
        </div>
      </nav>

      <main>
        {page === 'parent' && <ParentCheckPage />}
        {page === 'admin-login' && (
          <AdminLogin onSuccess={() => setPage('admin-dashboard')} />
        )}
        {page === 'admin-dashboard' && (
          isAdminLoggedIn
            ? <AdminDashboard />
            : <AdminLogin onSuccess={() => setPage('admin-dashboard')} />
        )}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}
