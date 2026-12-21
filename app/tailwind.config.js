/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
        mono: ['"Space Mono"', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        nat: {
          ink: '#0d1117',
          panel: '#151b26',
          border: '#2d3a4f',
          sun: '#facc15',
          teal: '#14b8a6',
          coral: '#f97316',
          cream: '#fef3c7',
        },
      },
    },
  },
  plugins: [],
};
