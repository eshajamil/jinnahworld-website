import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { pine: '#06301f', emerald2: '#0b5a3c', gold: '#c9a227', cream: '#f7f3e8', ink: '#17251f' },
    fontFamily: { display: ['"Poppins"', 'Georgia', 'serif'], body: ['"Inter"', 'system-ui', 'sans-serif'] },
  } },
  plugins: [],
};
export default config;
