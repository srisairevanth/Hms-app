// lib/pusher.js
import Pusher from 'pusher'

export const pusherServer = new Pusher({
  appId:   process.env.PUSHER_APP_ID,
  key:     process.env.PUSHER_KEY,
  secret:  process.env.PUSHER_SECRET,
  cluster: process.env.PUSHER_CLUSTER,
  useTLS:  true,
})

export async function broadcastEvent(channel, event, data) {
  try {
    await pusherServer.trigger(channel, event, data)
  } catch (err) {
    console.error('Pusher broadcast error:', err)
  }
}

// Channel names used across the app
export const CHANNELS = {
  APPOINTMENTS: 'appointments',
  ALERTS:       'alerts',
  DASHBOARD:    'dashboard',
}

// Event names
export const EVENTS = {
  APPOINTMENT_BOOKED:    'appointment-booked',
  APPOINTMENT_CANCELLED: 'appointment-cancelled',
  APPOINTMENT_UPDATED:   'appointment-updated',
  DOCTOR_UPDATED:        'doctor-updated',
  EMERGENCY_ALERT:       'emergency-alert',
  PATIENT_ADMITTED:      'patient-admitted',
  STATS_UPDATED:         'stats-updated',
}
