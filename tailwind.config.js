/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // BOKE NANO AG Client Brand Colors (Deep Blue & Silver)
        primary: {
          50: '#e6f0f8',
          100: '#cce1f1',
          200: '#99c3e3',
          300: '#66a5d5',
          400: '#3387c7',
          500: '#009688', // Main Teal
          600: '#00796b',
          700: '#00695c',
          800: '#004d40',
          900: '#00251a',
        },
        accent: {
          50: '#e0f2f1',
          100: '#b2dfdb',
          200: '#80cbc4',
          300: '#4db6ac',
          400: '#26a69a',
          500: '#009688', // Teal
          600: '#00897b',
          700: '#00796b',
          800: '#00695c',
          900: '#004d40',
        },
        dark: {
          50: '#f5f5f7',
          100: '#ebebef',
          200: '#d7d7df',
          300: '#c3c3cf',
          400: '#afafbf',
          500: '#9b9baf',
          600: '#7c7c8c',
          700: '#2d2d30', // Dark gray
          800: '#1e1e1e', // Darker
          900: '#121212', // Darkest
        },
        // Semantic Colors
        success: {
          50: '#f0f9f0',
          100: '#e1f3e1',
          200: '#c3e7c3',
          300: '#a5dba5',
          400: '#87cf87',
          500: '#4CAF50',
          600: '#3d8b40',
          700: '#2e6730',
          800: '#1e4320',
          900: '#0f2010',
        },
        warning: {
          50: '#fff8e1',
          100: '#ffecb3',
          200: '#ffe082',
          300: '#ffd54f',
          400: '#ffca28',
          500: '#FF9800',
          600: '#f57c00',
          700: '#ef6c00',
          800: '#e65100',
          900: '#bf360c',
        },
        error: {
          50: '#ffebee',
          100: '#ffcdd2',
          200: '#ef9a9a',
          300: '#e57373',
          400: '#ef5350',
          500: '#F44336',
          600: '#e53935',
          700: '#d32f2f',
          800: '#c62828',
          900: '#b71c1c',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'pulse-subtle': 'pulseSubtle 2s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'float': 'float 3s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.8' },
        },
        glow: {
          '0%': { boxShadow: '0 0 5px rgba(0, 150, 136, 0.2), 0 0 10px rgba(0, 150, 136, 0.2), 0 0 15px rgba(0, 150, 136, 0.2)' },
          '100%': { boxShadow: '0 0 10px rgba(0, 150, 136, 0.4), 0 0 20px rgba(0, 150, 136, 0.4), 0 0 30px rgba(0, 150, 136, 0.4)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
      boxShadow: {
        'boke': '0 4px 6px -1px rgba(0, 150, 136, 0.1), 0 2px 4px -1px rgba(0, 150, 136, 0.06)',
        'boke-lg': '0 10px 15px -3px rgba(0, 150, 136, 0.1), 0 4px 6px -2px rgba(0, 150, 136, 0.05)',
        'glow-sm': '0 0 10px rgba(0, 150, 136, 0.3)',
        'glow-md': '0 0 20px rgba(0, 150, 136, 0.4)',
        'glow-lg': '0 0 30px rgba(0, 150, 136, 0.5)',
        'inner-glow': 'inset 0 0 10px rgba(0, 150, 136, 0.2)',
      },
      backdropBlur: {
        xs: '2px',
      },
      screens: {
        'xs': '320px',
        'sm': '640px',
        'md': '768px',
        'lg': '1024px',
        'xl': '1280px',
        '2xl': '1536px',
        // Device-specific breakpoints
        'mobile': {'max': '767px'},
        'tablet': {'min': '768px', 'max': '1023px'},
        'desktop': {'min': '1024px'},
      },
    },
  },
  plugins: [],
};