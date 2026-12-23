/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{ts,tsx}'],
    future: { hoverOnlyWhenSupported: true },
    theme: {
        extend: {
            fontFamily: {
                display: ['Marcellus', 'Georgia', 'serif'],
                sans: ['"DM Sans Variable"', 'system-ui', 'sans-serif'],
            },
            // Tomados del logo: tinta #221E45 y oro #C7AF7F.
            colors: {
                night: { 700: '#322C5E', 800: '#221E45', 900: '#1B1839', 950: '#14112E' },
                gold: { 100: '#F4EDDD', 300: '#DCC89C', 400: '#C7AF7F', 700: '#745B2B' },
                mist: { DEFAULT: '#F5F4FA', 200: '#ECEAF5', 300: '#DFDCEC' },
                ink: { DEFAULT: '#221E45', soft: '#5D5878' },
                danger: { DEFAULT: '#A8324A', soft: '#FBEDF0' },
                ok: { DEFAULT: '#2B6B50', soft: '#E8F3EE' },
            },
            transitionTimingFunction: {
                out: 'cubic-bezier(0.23, 1, 0.32, 1)',
                drawer: 'cubic-bezier(0.32, 0.72, 0, 1)',
            },
        },
    },
    plugins: [],
};
