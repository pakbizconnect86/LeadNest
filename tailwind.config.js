export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { brand: { DEFAULT: '#7c3aed', dark: '#6d28d9', light: '#f5f3ff' }, navy: '#14123a' },
    fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] }
  } },
  plugins: []
}
