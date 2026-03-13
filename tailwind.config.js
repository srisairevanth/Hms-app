/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0a0a12',
        card: '#111120',
        border: 'rgba(255,255,255,0.07)',
        c1: '#ff6b6b',
        c2: '#ffd93d',
        c3: '#6bcb77',
        c4: '#4d96ff',
        c5: '#c77dff',
        c6: '#f77f00',
        muted: '#7a7a9a',
      },
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        dm: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
