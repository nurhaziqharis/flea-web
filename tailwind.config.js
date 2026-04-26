/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"SF Pro Text"',
          'system-ui',
          '"Segoe UI"',
          'Roboto',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
      },
      colors: {
        ios: {
          blue: '#0071e3',
          'blue-hover': '#0077ed',
          background: '#f5f5f7',
          surface: '#ffffff',
          border: 'rgba(0,0,0,0.08)',
          text: '#1d1d1f',
          subtext: '#6e6e73',
        },
      },
      boxShadow: {
        ios: '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)',
        'ios-lg': '0 10px 30px rgba(0,0,0,0.08)',
      },
    },
  },
  plugins: [],
}
