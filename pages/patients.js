// pages/patients.js
import { useEffect, useState } from 'react'
import Layout from '../components/layout/Layout'
import { api } from '../lib/auth'
import toast from 'react-hot-toast'
import { Plus, Search, X, Edit2, Trash2, User } from 'lucide-react'

const EMPTY = { name: '', age: '', gender: 'Male', phone: '', address: '', medicalHistory: '' }

export default function Patients() {
  const [patients, setPatients] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)

  async function load() {
    try {
      const { data } = await api.get(`/patients${search ? `?search=${search}` : ''}`)
      setPatients(data)
    } catch { toast.error('Failed to load patients') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [search])

  function openAdd()       { setEditing(null); setForm(EMPTY); setModal(true) }
  function openEdit(p)     { setEditing(p); setForm({ name: p.name, age: p.age, gender: p.gender, phone: p.phone || '', address: p.address || '', medicalHistory: p.medicalHistory || '' }); setModal(true) }
  function closeModal()    { setModal(false); setEditing(null) }

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      if (editing) {
        await api.put(`/patients/${editing.id}`, form)
        toast.success('Patient updated')
      } else {
        await api.post('/patients', form)
        toast.success('Patient added')
      }
      closeModal(); load()
    } catch (err) { toast.error(err.response?.data?.error || 'Error') }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this patient?')) return
    try { await api.delete(`/patients/${id}`); toast.success('Deleted'); load() }
    catch { toast.error('Failed to delete') }
  }

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '28px' }}>Patients</h1>
          <p style={{ color: '#7a7a9a', fontSize: '14px', marginTop: '4px' }}>{patients.length} total records</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}>
          <Plus size={16} /> Add Patient
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-6" style={{ maxWidth: 360 }}>
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: '#7a7a9a' }} />
        <input className="input pl-9" placeholder="Search patients..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Table */}
      <div className="card p-0 overflow-hidden">
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              {['Name', 'Age', 'Gender', 'Phone', 'Actions'].map(h => (
                <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: '12px', color: '#7a7a9a', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: '#7a7a9a' }}>Loading...</td></tr>
            ) : patients.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: '#7a7a9a' }}>No patients found</td></tr>
            ) : patients.map((p, i) => (
              <tr key={p.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.01)' }}>
                <td style={{ padding: '14px 20px' }}>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: 'rgba(77,150,255,0.15)' }}>
                      <User size={14} style={{ color: '#4d96ff' }} />
                    </div>
                    <span style={{ fontWeight: 500 }}>{p.name}</span>
                  </div>
                </td>
                <td style={{ padding: '14px 20px', color: '#7a7a9a' }}>{p.age}</td>
                <td style={{ padding: '14px 20px', color: '#7a7a9a' }}>{p.gender}</td>
                <td style={{ padding: '14px 20px', color: '#7a7a9a', fontFamily: 'JetBrains Mono, monospace', fontSize: '13px' }}>{p.phone || '—'}</td>
                <td style={{ padding: '14px 20px' }}>
                  <div className="flex items-center gap-2">
                    <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg transition-colors" style={{ color: '#4d96ff' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(77,150,255,0.1)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <Edit2 size={14} />
                    </button>
                    <button onClick={() => handleDelete(p.id)} className="p-1.5 rounded-lg transition-colors" style={{ color: '#ff6b6b' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,107,107,0.1)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="card w-full max-w-md" style={{ maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="flex items-center justify-between mb-6">
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '20px' }}>
                {editing ? 'Edit Patient' : 'Add Patient'}
              </h2>
              <button onClick={closeModal} style={{ color: '#7a7a9a' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              {[
                { key: 'name',    label: 'Full Name', type: 'text',   placeholder: 'John Doe', required: true },
                { key: 'age',     label: 'Age',       type: 'number', placeholder: '25',        required: true },
                { key: 'phone',   label: 'Phone',     type: 'text',   placeholder: '+91 9876543210' },
                { key: 'address', label: 'Address',   type: 'text',   placeholder: 'City, State' },
              ].map(({ key, label, type, placeholder, required }) => (
                <div key={key}>
                  <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>{label}</label>
                  <input className="input" type={type} placeholder={placeholder} required={required}
                    value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
                </div>
              ))}
              <div>
                <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>Gender</label>
                <select className="input" value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value })}>
                  {['Male', 'Female', 'Other'].map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>Medical History</label>
                <textarea className="input" rows={3} placeholder="Known conditions, allergies..."
                  value={form.medicalHistory} onChange={e => setForm({ ...form, medicalHistory: e.target.value })} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal} className="btn-ghost flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1" style={{ background: 'linear-gradient(135deg, #4d96ff, #c77dff)' }}>
                  {editing ? 'Update' : 'Add Patient'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}
