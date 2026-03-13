// pages/_app.js
import '../styles/globals.css'
import { Toaster } from 'react-hot-toast'

export default function App({ Component, pageProps }) {
  return (
    <>
      <Component {...pageProps} />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#111120',
            color: '#e8e8f0',
            border: '1px solid rgba(255,255,255,0.07)',
            borderRadius: '12px',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#6bcb77', secondary: '#111120' } },
          error:   { iconTheme: { primary: '#ff6b6b', secondary: '#111120' } },
        }}
      />
    </>
  )
}
