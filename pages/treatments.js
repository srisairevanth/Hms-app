// pages/treatments.js
import { useEffect, useState } from 'react'
import Layout from '../components/layout/Layout'
import { api } from '../lib/auth'
import toast from 'react-hot-toast'
import { Plus, X, Stethoscope } from 'lucide-react'

const EMPTY = { patientId: '', doctorId: '', diagnosis: '', prescription: '', treatmentDate: new Date().toISOString().split('T')[0] }

export default function Treatments() {
  const [treatments, setTreatments] = useState([])
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(EMPTY)

  async function load() {
    try {
      const [t, p, d] = await Promise.all([api.get('/treatments'), api.get('/patients'), api.get('/doctors')])
      setTreatments(t.data); setPatients(p.data); setDoctors(d.data)
    } catch { toast.error('Failed to load') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    try {
      await api.post('/treatments', form)
      toast.success('Treatment recorded!')
      setModal(false); setForm(EMPTY); load()
    } catch (err) { toast.error(err.response?.data?.error || 'Error') }
  }

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '28px' }}>Treatments</h1>
          <p style={{ color: '#7a7a9a', fontSize: '14px', marginTop: '4px' }}>{treatments.length} records</p>
        </div>
        <button className="btn-primary flex items-center gap-2" onClick={() => setModal(true)}><Plus size={16} /> Add Treatment</button>
      </div>

      <div className="grid gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}>
        {loading ? (
          <div style={{ color: '#7a7a9a', gridColumn: '1/-1', textAlign: 'center', padding: '40px' }}>Loading...</div>
        ) : treatments.length === 0 ? (
          <div style={{ color: '#7a7a9a', gridColumn: '1/-1', textAlign: 'center', padding: '40px' }}>No treatment records found</div>
        ) : treatments.map(t => (
          <div key={t.id} className="card">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'rgba(199,125,255,0.15)' }}>
                <Stethoscope size={17} style={{ color: '#c77dff' }} />
              </div>
              <div>
                <div style={{ fontWeight: 600 }}>{t.patientName}</div>
                <div style={{ fontSize: '12px', color: '#7a7a9a' }}>by {t.doctorName}</div>
              </div>
              <div style={{ marginLeft: 'auto', fontSize: '11px', color: '#7a7a9a', fontFamily: 'JetBrains Mono, monospace' }}>
                {t.treatmentDate}
              </div>
            </div>
            <div style={{ fontSize: '13px', marginBottom: '8px' }}>
              <span style={{ color: '#7a7a9a' }}>Diagnosis: </span>
              <span style={{ fontWeight: 500 }}>{t.diagnosis}</span>
            </div>
            {t.prescription && (
              <div style={{ fontSize: '13px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', padding: '10px', color: '#7a7a9a', borderLeft: '2px solid rgba(199,125,255,0.4)' }}>
                {t.prescription}
              </div>
            )}
          </div>
        ))}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)' }}>
          <div className="card w-full max-w-md">
            <div className="flex items-center justify-between mb-6">
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '20px' }}>Add Treatment</h2>
              <button onClick={() => setModal(false)} style={{ color: '#7a7a9a' }}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              {[
                { key: 'patientId', label: 'Patient', options: patients, display: p => p.name },
                { key: 'doctorId',  label: 'Doctor',  options: doctors,  display: d => `${d.name} — ${d.specialization}` },
              ].map(({ key, label, options, display }) => (
                <div key={key}>
                  <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>{label}</label>
                  <select className="input" value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} required>
                    <option value="">— Select {label} —</option>
                    {options.map(o => <option key={o.id} value={o.id}>{display(o)}</option>)}
                  </select>
                </div>
              ))}
              <div>
                <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>Diagnosis</label>
                <input className="input" placeholder="Hypertension, Diabetes..." required value={form.diagnosis} onChange={e => setForm({ ...form, diagnosis: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>Prescription</label>
                <textarea className="input" rows={3} placeholder="Medication details..." value={form.prescription} onChange={e => setForm({ ...form, prescription: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: '13px', color: '#7a7a9a', display: 'block', marginBottom: '6px' }}>Treatment Date</label>
                <input className="input" type="date" value={form.treatmentDate} onChange={e => setForm({ ...form, treatmentDate: e.target.value })} />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)} className="btn-ghost flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1" style={{ background: 'linear-gradient(135deg, #c77dff, #ff6b6b)' }}>Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  )
}
