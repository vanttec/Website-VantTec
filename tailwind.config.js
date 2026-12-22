/** @type {import('tailwindcss').Config} */
import { nextui } from "@nextui-org/react";

const config = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./node_modules/@nextui-org/theme/dist/**/*.{js,ts,jsx,tsx}"
  ],
  mode: "jit",
  theme: {
    extend: {
      colors: {
        // RoboBoat 2027 (Theme C) — see docs/roboboat-2027/
        bg: 'var(--color-bg)',
        surface: 'var(--color-surface)',
        'surface-raised': 'var(--color-surface-raised)',
        glass: 'var(--color-glass)',
        border: 'var(--color-border)',
        'border-strong': 'var(--color-border-strong)',
        text: 'var(--color-text)',
        'text-2': 'var(--color-text-2)',
        muted: 'var(--color-muted)',
        accent: 'var(--color-accent)',
        'accent-ink': 'var(--color-accent-ink)',
        focus: 'var(--color-focus)',
        data: 'var(--color-data)',
        success: 'var(--color-success)',
        pending: 'var(--color-pending)',
        error: 'var(--color-error)',
        primary: "#050816",
        secondary: "#aaa6c3",
        tertiary: "#151030",
        "black-100": "#100d25",
        "black-200": "#090325",
        "white-100": "#f3f3f3",
        uuv: {
          cyan:   '#49C1D2',
          deep:   '#0491AD',
          orange: '#F0900D',
          amber:  '#EFA232',
          yellow: '#E4D321',
          fire:   '#F86515',
          dark:   '#062a35',
          darker: '#041820',
        },
      },
      boxShadow: {
        card: "0px 35px 120px -15px #211e35",
        float: "0 12px 32px rgb(6 18 40 / .40)",
      },
      screens: {
        xs: "450px",
      },
      backgroundImage: {
        "hero-pattern": "url('/src/assets/herobg.png')",
      },
      fontFamily: {
        roboto:       ['Roboto', 'sans-serif'],
        nunito:       ['Nunito', 'sans-serif'],
        quicksand:    ['Quicksand', 'sans-serif'],
        montserrat:   ['Montserrat', 'sans-serif'],
        raleway:      ['Raleway', 'sans-serif'],
        urbanist:     ['Urbanist', 'sans-serif'],
        leagueSpartan:['League Spartan', 'sans-serif'],
        inter:        ['Inter', 'sans-serif'],
        // RoboBoat 2027 (Theme C)
        display:      ['Quicksand', 'Nunito', 'system-ui', 'sans-serif'],
        mono:         ['"JetBrains Mono"', 'ui-monospace', 'Menlo', 'monospace'],
      },

      // ── RoboBoat 2027 design tokens (Theme C · Navy & Buoy Yellow) ──
      // Values resolve from CSS vars defined under .rb27 in index.css, so these
      // utilities only render Theme C inside the RoboBoat pages. See
      // docs/roboboat-2027/ for the design guide these names come from.
      fontSize: {
        display: ['96px', { lineHeight: '92px', letterSpacing: '-0.02em', fontWeight: '700' }],
        h1: ['64px', { lineHeight: '64px', letterSpacing: '-0.02em', fontWeight: '700' }],
        h2: ['48px', { lineHeight: '52px', letterSpacing: '-0.01em', fontWeight: '700' }],
        h3: ['32px', { lineHeight: '38px', letterSpacing: '-0.01em', fontWeight: '700' }],
        h4: ['22px', { lineHeight: '28px', fontWeight: '700' }],
        'body-lg': ['20px', '32px'],
        body: ['17px', '28px'],
        small: ['15px', '24px'],
        caption: ['13px', { lineHeight: '20px', fontWeight: '600' }],
        eyebrow: ['12px', { lineHeight: '16px', letterSpacing: '0.14em', fontWeight: '500' }],
        stat: ['72px', { lineHeight: '72px', letterSpacing: '-0.03em', fontWeight: '800' }],
        'm-display': ['48px', { lineHeight: '50px', fontWeight: '700' }],
        'm-h1': ['40px', { lineHeight: '44px', fontWeight: '700' }],
        'm-h2': ['32px', { lineHeight: '36px', fontWeight: '700' }],
        'm-h3': ['24px', { lineHeight: '30px', fontWeight: '700' }],
        'm-h4': ['19px', { lineHeight: '26px', fontWeight: '700' }],
        'm-body-lg': ['18px', '28px'],
        'm-body': ['16px', '26px'],
        'm-small': ['14px', '22px'],
        'm-stat': ['48px', { lineHeight: '48px', fontWeight: '800' }],
      },
      spacing: { 18: '72px' },
      maxWidth: { content: '1280px', prose: '720px' },
      // Existing call sites were pinned to literal values before this override,
      // so the rest of the site keeps Tailwind's original 2/6/8px radii.
      borderRadius: { sm: '8px', md: '16px', lg: '24px' },
      transitionTimingFunction: { sea: 'cubic-bezier(.22,.8,.24,1)' },
      transitionDuration: { hover: '180ms', expand: '320ms', enter: '520ms' },
    },
  },
  darkMode: "class",
  plugins: [
    require('daisyui'),
    nextui()
  ],
};

export default config;