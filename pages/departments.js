// pages/departments.js
import { useEffect, useState } from 'react'
import Layout from '../components/layout/Layout'
import { api } from '../lib/auth'
import toast from 'react-hot-toast'
import { Plus, X, Building2, Edit2, Trash2 } from 'lucide-react'

const EMPTY = { name: '', floor: '', totalBeds: '' }
const DEPT_COLORS = ['#4d96ff', '#6bcb77', '#c77dff', '#ffd93d', '#ff6b6b', '#f77f00']

export default function Departments() {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(EMPTY)

  async function load() {
    try { const { data } = await api.get('/departments'); setDepartments(data) }
    catch { toast.error('Failed to load') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  function openAdd()    { setEditing(null); setForm(EMPTY); setModal(true) }
  function openEdit(d)  { setEditing(d); setForm({ name: d.name, floor: d.floor || '', totalBeds: d.totalBeds || '' }); setModal(true) }
  function closeModal() { setModal(false); setEditing(null) }

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      const url = editing ? `/departments/${editing.id}` : '/departments'
      const method = editing ? 'put' : 'post'
      await api[method](url, { ...form, totalBeds: parseInt(form.totalBeds) || 0 })
      toast.success(editing ? 'Department updated' : 'Department added')
      closeModal(); load()
    } catch (err) { toast.error(err.response?.data?.error || 'Error') }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this department?')) return
    try { await api.delete(`/departments/${id}`); toast.success('Deleted'); load() }
    catch { toast.error('Cannot delete — may have linked doctors') }
  }

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '28px' }}>Departments</h1>
          <p style={{ color: '#7a7a9a', fontSize: '14px', marginTop: '4px' }}>{departments.length} departments</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={openAdd}><Plus size={16} /> Add Department</button>
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))' }}>
        {loading ? (
          <div style={{ color: '#7a7a9a', gridColumn: '1/-1', textAlign: 'center', padding: '40px' }}>Loading...</div>
        ) : departments.map((d, i) => {
          const color = DEPT_COLORS[i % DEPT_COLORS.length]
          const pct = d.totalBeds ? Math.round((d.occupiedBeds / d.totalBeds) * 100) : 0
          return (
            <div key={d.id} className="card">
              <div className="flex items-start justify-between mb-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${color}18` }}>
                  <Building2 size={20} style={{ color }} />
                </div>
                <div className="flex gap-1.5">
                  <button onClick={() => openEdit(d)} className="p-1.5 rounded-lg" style={{ color: '#4d96ff' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(77,150,255,0.1)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}><Edit2 size={13} /></button>
                  <button onClick={() => handleDelete(d.id)} className="p-1.5 rounded-lg" style={{ color: '#ff6b6b' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,107,107,0.1)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}><Trash2 size={13} /></button>
                </div>
              </div>
              <div style={{ fontWeight: 700, fontSize: '17px', marginBottom: '4px' }}>{d.name}</div>
              {d.floor && <div style={{ fontSize: '12px', color: '#7a7a9a', marginBottom: '12px' }}>Floor {d.floor}</div>}
              {d.totalBeds > 0 && (
                <>
                  <div className="flex justify-between text-xs mb-1.5" style={{ color: '#7a7a9a' }}>
                    <span>Bed Occupancy</span>
                    <span style={{ color }}>{d.occupiedBeds}/{d.totalBeds}</span>
                  </div>
                  <div style={{ height: '4px', background: 'rgba(255,255,255,0.07)', borderRadius: '2px' }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: '2px', transition: 'width 0.5s' }} />
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="card w-full max-w-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '20px' }}>{editing ? 'Edit Department' : 'Add Department'}</h2>
              <button onClick={closeModal} style={{ color: '#7a7a9a' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              {[
                { key: 'name',  label: 'Department Name', placeholder: 'Cardiology', required: true },
                { key: 'floor', label: 'Floor',           placeholder: '3rd Floor' },
              ].map(({ key, label, placeholder, required }) => (
                <div key={key}>
                  <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>{label}</label>
                  <input className="input" placeholder={placeholder} required={required}
                    value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
                </div>
              ))}
              <div>
                <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>Total Beds</label>
                <input className="input" type="number" placeholder="50" value={form.totalBeds} onChange={e => setForm({ ...form, totalBeds: e.target.value })} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal} className="btn-ghost flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1" style={{ background: 'linear-gradient(135deg, #ffd93d, #f77f00)' }}>
                  {editing ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}
