/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './**/*.{ts,tsx}', '!./node_modules/**', '!./dist/**'],
  theme: {
    extend: {
      colors: {
        /* هوية EgyScribe: ليل لازوردي + ذهب قديم */
        ink: '#0B1220',
        surface: '#121B2E',
        elevated: '#19243B',
        line: '#22304A',
        gold: { DEFAULT: '#E8B04A', soft: '#F3CC82', deep: '#C48A1F' },
        ivory: '#EAF0F8',
        mute: '#94A3BB',

        /* أسماء قديمة للتوافق مع ملفات المكوّنات الحالية. احذفها بعد تحديث الملفات */
        darkbg: '#0B1220',
        cardbg: '#121B2E',
        dodgerblue: '#E8B04A',
      },
      fontFamily: {
        sans: ['Cairo', 'Segoe UI', 'Tahoma', 'system-ui', 'sans-serif'],
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
};
