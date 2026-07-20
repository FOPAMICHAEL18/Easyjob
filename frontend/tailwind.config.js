/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#FF7A00',
          dark: '#E86E00',
          darker: '#C95F00',
          50: '#FFF4E8'
        },
        secondary: {
          DEFAULT: '#188A42',
          dark: '#0F6F32'
        },
        neutral: {
          DEFAULT: '#1F2937'
        },
        ink: {
          900: '#111827',
          600: '#4B5563',
          400: '#9CA3AF'
        },
        surface: {
          50: '#F9FAFB',
          100: '#F3F4F6',
          200: '#E5E7EB'
        },
        success: '#10B981',
        danger: '#EF4444',
        warning: '#F59E0B',
        info: '#3B82F6',
        gold: '#FBBF24',
        newbadge: '#60A5FA'
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif']
      },
      borderRadius: {
        card: '12px',
        control: '8px',
        pill: '20px'
      },
      boxShadow: {
        card: '0 1px 3px rgba(0,0,0,0.1)',
        'card-hover': '0 4px 12px rgba(0,0,0,0.15)',
        toast: '0 4px 12px rgba(0,0,0,0.15)'
      },
      maxWidth: {
        mobile: '480px'
      }
    }
  },
  plugins: []
}
