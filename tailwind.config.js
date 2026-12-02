/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        space: '#050814',
        panel: 'rgba(10, 16, 36, 0.72)',
      },
    },
  },
  plugins: [],
};
