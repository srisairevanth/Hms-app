// pages/dashboard.js
import { useEffect, useState } from 'react'
import Layout from '../components/layout/Layout'
import { api } from '../lib/auth'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Users, UserCheck, Calendar, Building2, Activity, TrendingUp } from 'lucide-react'

const STAT_CARDS = (s) => [
  { label: 'Total Patients',     value: s.totalPatients,     icon: Users,      color: '#4d96ff' },
  { label: 'Total Doctors',      value: s.totalDoctors,      icon: UserCheck,  color: '#6bcb77' },
  { label: 'Appointments',       value: s.totalAppointments, icon: Calendar,   color: '#c77dff' },
  { label: 'Departments',        value: s.totalDepartments,  icon: Building2,  color: '#ffd93d' },
  { label: 'Available Doctors',  value: s.availableDoctors,  icon: Activity,   color: '#6bcb77' },
  { label: 'Pending Appts',      value: s.pendingAppts,      icon: TrendingUp, color: '#f77f00' },
]

const PIE_COLORS = ['#ffd93d', '#4d96ff', '#6bcb77', '#ff6b6b', '#c77dff']

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/dashboard/stats').then(r => setStats(r.data)).catch(console.error).finally(() => setLoading(false))
  }, [])

  const pieData = stats ? [
    { name: 'Pending',   value: parseInt(stats.pendingAppts)   || 0 },
    { name: 'Confirmed', value: parseInt(stats.confirmedAppts) || 0 },
    { name: 'Completed', value: parseInt(stats.completedAppts) || 0 },
  ] : []

  const barData = stats ? [
    { name: 'Patients',  count: parseInt(stats.totalPatients)     || 0 },
    { name: 'Doctors',   count: parseInt(stats.totalDoctors)      || 0 },
    { name: 'Appts',     count: parseInt(stats.totalAppointments) || 0 },
    { name: 'Depts',     count: parseInt(stats.totalDepartments)  || 0 },
  ] : []

  return (
    <Layout>
      <div className="mb-8">
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 700, fontSize: '28px', color: '#e8e8f0' }}>Dashboard</h1>
        <p style={{ color: '#7a7a9a', fontSize: '14px', marginTop: '4px' }}>Hospital overview at a glance</p>
      </div>

      {loading ? (
        <div style={{ color: '#7a7a9a', textAlign: 'center', marginTop: '80px' }}>Loading stats...</div>
      ) : (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-2 gap-4 mb-8" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
            {STAT_CARDS(stats || {}).map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="card flex items-center gap-4">
                <div className="rounded-xl p-3" style={{ background: `${color}18` }}>
                  <Icon size={22} style={{ color }} />
                </div>
                <div>
                  <div style={{ fontSize: '28px', fontWeight: 700, fontFamily: 'Syne, sans-serif', color: '#e8e8f0', lineHeight: 1 }}>
                    {value ?? 0}
                  </div>
                  <div style={{ fontSize: '13px', color: '#7a7a9a', marginTop: '4px' }}>{label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Charts */}
          <div className="grid gap-6" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="card">
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 600, fontSize: '16px', marginBottom: '20px' }}>Overview</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={barData}>
                  <XAxis dataKey="name" stroke="#7a7a9a" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#7a7a9a" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ background: '#111120', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '10px', color: '#e8e8f0' }} />
                  <Bar dataKey="count" fill="#4d96ff" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <h2 style={{ fontFamily: 'Syne, sans-serif', fontWeight: 600, fontSize: '16px', marginBottom: '20px' }}>Appointment Status</h2>
              <div className="flex items-center gap-6">
                <ResponsiveContainer width={160} height={160}>
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" paddingAngle={3}>
                      {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2">
                  {pieData.map((d, i) => (
                    <div key={d.name} className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i] }} />
                      <span style={{ fontSize: '13px', color: '#7a7a9a' }}>{d.name}</span>
                      <span style={{ fontSize: '13px', fontWeight: 600, marginLeft: 'auto' }}>{d.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </Layout>
  )
}
