// components/layout/Layout.js
import { useEffect } from 'react'
import { useRouter } from 'next/router'
import Sidebar from './Sidebar'
import { isLoggedIn } from '../../lib/auth'

export default function Layout({ children }) {
  const router = useRouter()

  useEffect(() => {
    if (!isLoggedIn()) router.push('/login')
  }, [])

  return (
    <div className="flex min-h-screen" style={{ background: '#0a0a12' }}>
      <Sidebar />
      <main className="flex-1 ml-60 p-8 min-h-screen">
        {children}
      </main>
    </div>
  )
}
