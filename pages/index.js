// pages/index.js
import { useEffect } from 'react'
import { useRouter } from 'next/router'
import { isLoggedIn } from '../lib/auth'

export default function Index() {
  const router = useRouter()
  useEffect(() => {
    router.replace(isLoggedIn() ? '/dashboard' : '/login')
  }, [])
  return (
    <div style={{ minHeight: '100vh', background: '#0a0a12', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#7a7a9a', fontFamily: 'DM Sans, sans-serif' }}>
      Loading...
    </div>
  )
}
