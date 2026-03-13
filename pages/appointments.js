// pages/appointments.js
import { useEffect, useState } from 'react'
import Layout from '../components/layout/Layout'
import { api } from '../lib/auth'
import toast from 'react-hot-toast'
import { Plus, X, Calendar, Filter } from 'lucide-react'

const EMPTY = { patientId: '', doctorId: '', appointmentTime: '', notes: '' }
const STATUS_CLASS = { PENDING: 'tag-pending', CONFIRMED: 'tag-confirmed', IN_PROGRESS: 'tag-inprogress', COMPLETED: 'tag-completed', CANCELLED: 'tag-cancelled' }

export default function Appointments() {
  const [appointments, setAppointments] = useState([])
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [filterStatus, setFilterStatus] = useState('')

  async function load() {
    try {
      const [a, p, d] = await Promise.all([api.get('/appointments'), api.get('/patients'), api.get('/doctors')])
      setAppointments(a.data); setPatients(p.data); setDoctors(d.data)
    } catch { toast.error('Failed to load') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const filtered = filterStatus ? appointments.filter(a => a.status === filterStatus) : appointments

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      await api.post('/appointments', form)
      toast.success('Appointment booked!')
      setModal(false); setForm(EMPTY); load()
    } catch (err) { toast.error(err.response?.data?.error || 'Error') }
  }

  async function updateStatus(id, status) {
    try { await api.put(`/appointments/${id}`, { status }); toast.success(`Status → ${status}`); load() }
    catch { toast.error('Failed to update') }
  }

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '28px' }}>Appointments</h1>
          <p style={{ color: '#7a7a9a', fontSize: '14px', marginTop: '4px' }}>{appointments.length} total</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setModal(true)}><Plus size={16} /> Book Appointment</button>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-3 mb-6">
        <Filter size={14} style={{ color: '#7a7a9a' }} />
        {['', 'PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].map(s => (
          <button key={s} onClick={() => setFilterStatus(s)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{
              background: filterStatus === s ? 'rgba(77,150,255,0.2)' : 'rgba(255,255,255,0.04)',
              color: filterStatus === s ? '#4d96ff' : '#7a7a9a',
              border: filterStatus === s ? '1px solid rgba(77,150,255,0.3)' : '1px solid transparent',
            }}>
            {s || 'All'}
          </button>
        ))}
      </div>

      <div className="card p-0 overflow-hidden">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              {['Patient', 'Doctor', 'Date & Time', 'Status', 'Actions'].map(h => (
                <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: '12px', color: '#7a7a9a', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: '#7a7a9a' }}>Loading...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: '#7a7a9a' }}>No appointments found</td></tr>
            ) : filtered.map((a, i) => (
              <tr key={a.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                <td style={{ padding: '14px 20px', fontWeight: 500 }}>{a.patientName}</td>
                <td style={{ padding: '14px 20px', color: '#7a7a9a' }}>
                  <div>{a.doctorName}</div>
                  <div style={{ fontSize: '11px', color: '#4d4d6a' }}>{a.doctorSpecialization}</div>
                </td>
                <td style={{ padding: '14px 20px', color: '#7a7a9a', fontFamily: 'JetBrains Mono, monospace', fontSize: '12px' }}>
                  {a.appointmentTime ? new Date(a.appointmentTime).toLocaleString() : '—'}
                </td>
                <td style={{ padding: '14px 20px' }}>
                  <span className={`badge ${STATUS_CLASS[a.status] || ''}`}>{a.status}</span>
                </td>
                <td style={{ padding: '14px 20px' }}>
                  <select
                    value={a.status}
                    onChange={e => updateStatus(a.id, e.target.value)}
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', color: '#e8e8f0', borderRadius: '8px', padding: '4px 8px', fontSize: '12px', cursor: 'pointer' }}>
                    {['PENDING', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="card w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '20px' }}>Book Appointment</h2>
              <button onClick={() => setModal(false)} style={{ color: '#7a7a9a' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>Patient</label>
                <select className="input" value={form.patientId} onChange={e => setForm({ ...form, patientId: e.target.value })} required>
                  <option value="">— Select Patient —</option>
                  {patients.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>Doctor</label>
                <select className="input" value={form.doctorId} onChange={e => setForm({ ...form, doctorId: e.target.value })} required>
                  <option value="">— Select Doctor —</option>
                  {doctors.map(d => <option key={d.id} value={d.id}>{d.name} — {d.specialization}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>Date & Time</label>
                <input className="input" type="datetime-local" required value={form.appointmentTime} onChange={e => setForm({ ...form, appointmentTime: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>Notes</label>
                <textarea className="input" rows={3} placeholder="Reason for visit..." value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)} className="btn-ghost flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1" style={{ background: 'linear-gradient(135deg, #c77dff, #4d96ff)' }}>Book</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}
