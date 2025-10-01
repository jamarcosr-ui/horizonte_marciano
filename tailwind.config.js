/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "c:/Users/jamar/Documents/horizonte-marciano/public/index.php",
  ],
  theme: {
    extend: {
      fontFamily: {
        'sans': ['"Exo"', 'sans-serif'],
      },
      colors: {
        'brand': {
          'light': '#ffad6b',
          'DEFAULT': '#ea6612',
          'dark': '#c05600',
        },
        'background': '#0D0C1D',
        'surface': '#1E1B33',
        'primary': '#FFFFFF',
        'secondary': '#a9a4d4',
        panel: "#0b0f19",
      },
    },
  },
  plugins: [],
};