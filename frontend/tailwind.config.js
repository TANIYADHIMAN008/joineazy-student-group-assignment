export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {
    fontFamily: { display: ['"Bricolage Grotesque"', 'sans-serif'], sans: ['"Source Sans 3"', 'system-ui', 'sans-serif'] },
    colors: { ink: '#14213D', paper: '#F3F6FA', done: '#0F8F6F', due: '#C98A04', late: '#C2410C', line: '#D5DDE8' },
  } },
  plugins: [],
};
