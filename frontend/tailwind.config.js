/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: { colors: { navy: '#374151', green: '#0B7A3B', gold: '#C9A227', ink: '#374151', mist: '#F4F6F8' }, fontFamily: { sans: ['DM Sans', 'sans-serif'], display: ['Playfair Display', 'serif'] } } },
  plugins: [],
}
