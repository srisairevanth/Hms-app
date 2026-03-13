// components/layout/Sidebar.js
import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import { clearAuth, getUser } from '../../lib/auth'
import {
  LayoutDashboard, Users, UserCheck, Calendar,
  Stethoscope, Building2, Bell, LogOut, Activity
} from 'lucide-react'

const NAV = [
  { href: '/dashboard',    label: 'Dashboard',    icon: LayoutDashboard },
  { href: '/patients',     label: 'Patients',     icon: Users },
  { href: '/doctors',      label: 'Doctors',      icon: UserCheck },
  { href: '/appointments', label: 'Appointments', icon: Calendar },
  { href: '/treatments',   label: 'Treatments',   icon: Stethoscope },
  { href: '/departments',  label: 'Departments',  icon: Building2 },
]

export default function Sidebar() {
  const router = useRouter()
  const [user, setUser] = useState(null)

  useEffect(() => {
    setUser(getUser())
  }, [])

  function logout() {
    clearAuth()
    router.push('/login')
  }

  return (
    <aside style={{ background: '#0d0d1a', borderRight: '1px solid rgba(255,255,255,0.06)' }}
      className="fixed top-0 left-0 h-screen w-60 flex flex-col z-40">

      {/* Logo */}
      <div className="px-6 py-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #4d96ff, #c77dff)' }}>
          <Activity size={16} color="#fff" />
        </div>
        <div>
          <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '15px', color: '#e8e8f0', lineHeight: 1 }}>MediCore</div>
          <div style={{ fontSize: '10px', color: '#7a7a9a', fontFamily: 'JetBrains Mono, monospace' }}>HMS v1.0</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 space-y-0.5">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = router.pathname.startsWith(href)
          return (
            <Link key={href} href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-150"
              style={{
                color: active ? '#e8e8f0' : '#7a7a9a',
                background: active ? 'rgba(77,150,255,0.12)' : 'transparent',
                fontWeight: active ? 500 : 400,
              }}>
              <Icon size={17} style={{ color: active ? '#4d96ff' : '#7a7a9a' }} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* User + Logout */}
      <div className="px-3 pb-6 space-y-1">
        <div className="px-3 py-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.03)' }}>
          <div style={{ fontSize: '13px', fontWeight: 500, color: '#e8e8f0' }}>{user?.name || 'User'}</div>
          <div style={{ fontSize: '11px', color: '#7a7a9a' }}>{user?.role || 'STAFF'}</div>
        </div>
        <button onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm w-full transition-all"
          style={{ color: '#ff6b6b' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,107,107,0.08)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
          <LogOut size={17} />
          Logout
        </button>
      </div>
    </aside>
  )
}
