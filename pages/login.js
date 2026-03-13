// pages/login.js
import { useState } from 'react'
import { useRouter } from 'next/router'
import axios from 'axios'
import toast from 'react-hot-toast'
import { saveAuth } from '../lib/auth'
import { Activity, Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await axios.post('/api/auth/login', form)
      saveAuth(data.token, { name: data.name, email: data.email, role: data.role })
      toast.success(`Welcome back, ${data.name}!`)
      router.push('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'radial-gradient(ellipse at 20% 50%, rgba(77,150,255,0.06) 0%, #0a0a12 60%)' }}>

      <div style={{ width: '100%', maxWidth: 420 }}>
        {/* Logo */}
        <div className="flex items-center gap-3 mb-10 justify-center">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #4d96ff, #c77dff)' }}>
            <Activity size={20} color="#fff" />
          </div>
          <div>
            <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '22px', color: '#e8e8f0' }}>MediCore</div>
            <div style={{ fontSize: '11px', color: '#7a7a9a', fontFamily: 'JetBrains Mono, monospace' }}>Hospital Management System</div>
          </div>
        </div>

        <div className="card">
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '22px', marginBottom: '6px' }}>Sign in</h1>
          <p style={{ color: '#7a7a9a', fontSize: '14px', marginBottom: '28px' }}>Enter your credentials to access the system</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>Email</label>
              <input className="input" type="email" placeholder="doctor@hospital.com"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>Password</label>
              <div className="relative">
                <input className="input pr-10" type={showPass ? 'text' : 'password'} placeholder="••••••••"
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: '#7a7a9a' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" className="btn-primary w-full mt-2" disabled={loading}
              style={{ background: 'linear-gradient(135deg, #4d96ff, #c77dff)', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p style={{ fontSize: '13px', color: '#7a7a9a', marginTop: '20px', textAlign: 'center' }}>
            No account?{' '}
            <a href="/register" style={{ color: '#4d96ff', cursor: 'pointer' }}>Register here</a>
          </p>
        </div>

        {/* Demo credentials */}
        <div className="card mt-4" style={{ fontSize: '12px', color: '#7a7a9a' }}>
          <div style={{ fontFamily: 'JetBrains Mono, monospace', marginBottom: '6px', color: '#4d96ff' }}>Demo credentials</div>
          <div>Email: <span style={{ color: '#e8e8f0' }}>admin@hms.com</span></div>
          <div>Password: <span style={{ color: '#e8e8f0' }}>admin123</span></div>
        </div>
      </div>
    </div>
  )
}
