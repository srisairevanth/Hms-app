// pages/doctors.js
import { useEffect, useState } from 'react'
import Layout from '../components/layout/Layout'
import { api } from '../lib/auth'
import toast from 'react-hot-toast'
import { Plus, Search, X, Edit2, Trash2, Stethoscope } from 'lucide-react'

const EMPTY = { name: '', specialization: '', email: '', phone: '', availabilityStatus: 'AVAILABLE', departmentId: '' }

const STATUS_CLASS = { AVAILABLE: 'tag-available', BUSY: 'tag-busy', OFF_DUTY: 'tag-off' }

export default function Doctors() {
  const [doctors, setDoctors] = useState([])
  const [departments, setDepartments] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)

  async function load() {
    try {
      const [d, depts] = await Promise.all([api.get('/doctors'), api.get('/departments')])
      setDoctors(d.data)
      setDepartments(depts.data)
    } catch { toast.error('Failed to load') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const filtered = doctors.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.specialization.toLowerCase().includes(search.toLowerCase())
  )

  function openAdd()    { setEditing(null); setForm(EMPTY); setModal(true) }
  function openEdit(d)  { setEditing(d); setForm({ name: d.name, specialization: d.specialization, email: d.email || '', phone: d.phone || '', availabilityStatus: d.availabilityStatus, departmentId: d.departmentId || '' }); setModal(true) }
  function closeModal() { setModal(false); setEditing(null) }

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      if (editing) { await api.put(`/doctors/${editing.id}`, form); toast.success('Doctor updated') }
      else         { await api.post('/doctors', form); toast.success('Doctor added') }
      closeModal(); load()
    } catch (err) { toast.error(err.response?.data?.error || 'Error') }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this doctor?')) return
    try { await api.delete(`/doctors/${id}`); toast.success('Deleted'); load() }
    catch { toast.error('Failed to delete') }
  }

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '28px' }}>Doctors</h1>
          <p style={{ color: '#7a7a9a', fontSize: '14px', marginTop: '4px' }}>{doctors.length} registered doctors</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}><Plus size={16} /> Add Doctor</button>
      </div>

      <div className="relative mb-6" style={{ maxWidth: 360 }}>
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#7a7a9a' }} />
        <input className="input pl-9" placeholder="Search by name or specialization..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}>
        {loading ? (
          <div style={{ color: '#7a7a9a', gridColumn: '1/-1', textAlign: 'center', padding: '40px' }}>Loading...</div>
        ) : filtered.map(d => (
          <div key={d.id} className="card hover:border-opacity-30 transition-all">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'rgba(107,203,119,0.15)' }}>
                  <Stethoscope size={18} style={{ color: '#6bcb77' }} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '15px' }}>{d.name}</div>
                  <div style={{ fontSize: '12px', color: '#7a7a9a' }}>{d.specialization}</div>
                </div>
              </div>
              <span className={`badge ${STATUS_CLASS[d.availabilityStatus] || 'tag-off'}`}>
                {d.availabilityStatus?.replace('_', ' ')}
              </span>
            </div>
            {d.departmentName && <div style={{ fontSize: '12px', color: '#7a7a9a', marginBottom: '8px' }}>🏥 {d.departmentName}</div>}
            {d.phone && <div style={{ fontSize: '12px', color: '#7a7a9a', fontFamily: 'JetBrains Mono, monospace' }}>{d.phone}</div>}
            <div className="flex gap-2 mt-4 pt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <button onClick={() => openEdit(d)} className="btn-ghost flex-1 text-xs flex items-center justify-center gap-1.5"><Edit2 size={12} /> Edit</button>
              <button onClick={() => handleDelete(d.id)} className="btn-danger flex-1 text-xs flex items-center justify-center gap-1.5"><Trash2 size={12} /> Delete</button>
            </div>
          </div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="card w-full max-w-md" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="flex items-center justify-between mb-6">
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '20px' }}>{editing ? 'Edit Doctor' : 'Add Doctor'}</h2>
              <button onClick={closeModal} style={{ color: '#7a7a9a' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              {[
                { key: 'name',           label: 'Full Name',      type: 'text',  placeholder: 'Dr. Jane Smith', required: true },
                { key: 'specialization', label: 'Specialization', type: 'text',  placeholder: 'Cardiology',     required: true },
                { key: 'email',          label: 'Email',          type: 'email', placeholder: 'jane@hospital.com' },
                { key: 'phone',          label: 'Phone',          type: 'text',  placeholder: '+91 9876543210' },
              ].map(({ key, label, type, placeholder, required }) => (
                <div key={key}>
                  <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>{label}</label>
                  <input className="input" type={type} placeholder={placeholder} required={required}
                    value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
                </div>
              ))}
              <div>
                <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>Availability</label>
                <select className="input" value={form.availabilityStatus} onChange={e => setForm({ ...form, availabilityStatus: e.target.value })}>
                  {['AVAILABLE', 'BUSY', 'OFF_DUTY'].map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>Department</label>
                <select className="input" value={form.departmentId} onChange={e => setForm({ ...form, departmentId: e.target.value })}>
                  <option value="">— Select Department —</option>
                  {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal} className="btn-ghost flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1" style={{ background: 'linear-gradient(135deg, #6bcb77, #4d96ff)' }}>
                  {editing ? 'Update' : 'Add Doctor'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}
