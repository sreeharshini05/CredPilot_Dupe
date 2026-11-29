export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { navy: { DEFAULT: '#101D33', 2: '#193B65' }, paper: '#F5F7FA', card: '#FFFFFF', ink: '#0F172A', mute: '#64748B', line: '#E2E8F0', up: '#C0562F', down: '#2E8B6F', amber: '#C98A1B', danger: '#B54747', teal2: '#16A89A' },
    borderRadius: { DEFAULT: '10px' },
    fontFamily: { serif: ['Manrope', 'system-ui', 'sans-serif'], sans: ['Inter', 'system-ui', 'sans-serif'] } } },
  plugins: [] }
