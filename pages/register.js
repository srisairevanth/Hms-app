// pages/register.js
import { useState } from 'react'
import { useRouter } from 'next/router'
import axios from 'axios'
import toast from 'react-hot-toast'
import { saveAuth } from '../lib/auth'
import { Activity } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'STAFF' })
  const [loading, setLoading] = useState(false)

  async function handleRegister(e) {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await axios.post('/api/auth/register', form)
      saveAuth(data.token, { name: data.name, email: data.email, role: data.role })
      toast.success('Account created!')
      router.push('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.error || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'radial-gradient(ellipse at 80% 50%, rgba(199,125,255,0.06) 0%, #0a0a12 60%)' }}>
      <div style={{ width: '100%', maxWidth: 420 }}>
        <div className="flex items-center gap-3 mb-10 justify-center">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #4d96ff, #c77dff)' }}>
            <Activity size={20} color="#fff" />
          </div>
          <div>
            <div style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: '22px' }}>MediCore</div>
            <div style={{ fontSize: '11px', color: '#7a7a9a', fontFamily: 'JetBrains Mono, monospace' }}>Hospital Management System</div>
          </div>
        </div>

        <div className="card">
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '22px', marginBottom: '6px' }}>Create account</h1>
          <p style={{ color: '#7a7a9a', fontSize: '14px', marginBottom: '28px' }}>Register for system access</p>

          <form onSubmit={handleRegister} className="space-y-4">
            {[
              { key: 'name', label: 'Full Name', type: 'text', placeholder: 'Dr. John Smith' },
              { key: 'email', label: 'Email', type: 'email', placeholder: 'john@hospital.com' },
              { key: 'password', label: 'Password', type: 'password', placeholder: '••••••••' },
            ].map(({ key, label, type, placeholder }) => (
              <div key={key}>
                <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>{label}</label>
                <input className="input" type={type} placeholder={placeholder}
                  value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} required />
              </div>
            ))}
            <div>
              <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>Role</label>
              <select className="input" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                {['ADMIN', 'DOCTOR', 'STAFF', 'PATIENT'].map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <button type="submit" className="btn-primary w-full mt-2" disabled={loading}
              style={{ background: 'linear-gradient(135deg, #4d96ff, #c77dff)', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>
          <p style={{ fontSize: '13px', color: '#7a7a9a', marginTop: '20px', textAlign: 'center' }}>
            Already registered?{' '}<a href="/login" style={{ color: '#4d96ff' }}>Sign in</a>
          </p>
        </div>
      </div>
    </div>
  )
}
