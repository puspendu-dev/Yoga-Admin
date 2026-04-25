/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#6e30e8",
        "teal-soft": "#e0f2f1",
        "lavender-soft": "#f3e5f5",
      },

    },
  },
  plugins: [],
}