/** @type {import('tailwindcss').Config} */
// Design tokens: single source of truth is DESIGN.md (§7 mapping, §8 Decisions V1).
// No darkMode in V1. No boxShadow tokens: flat design, separation by borders only.
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#F8F6F2', // background
          card: '#FFFFFF',
          subtle: '#F7EFEB',
          tip: '#FDF8F3',
          'user-bubble': '#EDF4F3',
        },
        'on-surface': {
          DEFAULT: '#1C1917', // text
          muted: '#625D5B',
        },
        outline: {
          DEFAULT: '#CCC5C2', // reserved
          variant: '#E8E2D9', // border
        },
        primary: {
          DEFAULT: '#115E59', // Deep Teal
          container: '#E9F3F1',
          border: '#8FD3CC',
        },
        'on-primary': {
          DEFAULT: '#FFFFFF',
          container: '#003734',
        },
        terracotta: {
          DEFAULT: '#E86A33', // voice / CTA
          container: '#FFEDE7',
        },
        'on-terracotta': {
          DEFAULT: '#1C1917',
          container: '#5A1C00', // reserved
        },
        success: {
          DEFAULT: '#166534', // success text (WCAG AA on container)
          container: '#DCFCE7',
        },
        'on-success': '#FFFFFF', // reserved
        'on-success-container': '#14532D', // reserved
        warning: {
          container: '#FEF3C7', // improve background
          border: '#F59E0B', // improve borders and dots
        },
        'on-warning-container': '#92400E', // improve text (WCAG AA)
        error: {
          DEFAULT: '#B91C1C', // error text (new, not in Stitch)
          container: '#FEE2E2',
        },
      },
      fontFamily: {
        // React Native needs one family per weight. Names match the keys
        // passed to useFonts() in app/_layout.tsx.
        display: ['PlusJakartaSans_700Bold'],
        headline: ['PlusJakartaSans_700Bold'],
        title: ['PlusJakartaSans_600SemiBold'],
        'label-lg': ['PlusJakartaSans_600SemiBold'], // CTA labels
        body: ['Inter_400Regular'],
        'body-medium': ['Inter_500Medium'],
        label: ['Inter_600SemiBold'],
      },
      // Type scale from DESIGN.md §3 (size / line height / letter spacing).
      // Pair each size with its font family through AppText, not by hand.
      fontSize: {
        'display-lg': ['36px', { lineHeight: '42px', letterSpacing: '-0.5px' }], // reserved
        'display-lg-mobile': ['26px', { lineHeight: '32px', letterSpacing: '-0.4px' }],
        'headline-lg': ['24px', { lineHeight: '30px', letterSpacing: '-0.3px' }],
        'headline-md': ['20px', { lineHeight: '26px', letterSpacing: '-0.2px' }],
        'headline-sm': ['17px', { lineHeight: '22px', letterSpacing: '-0.1px' }],
        'title-md': ['15px', { lineHeight: '20px' }],
        'body-md': ['14px', { lineHeight: '20px' }],
        'body-sm': ['13px', { lineHeight: '18px' }],
        caption: ['13px', { lineHeight: '18px' }], // = body-sm
        'label-lg': ['15px', { lineHeight: '20px' }],
        'label-md': ['12px', { lineHeight: '16px', letterSpacing: '0.2px' }],
        'label-sm': ['11px', { lineHeight: '14px', letterSpacing: '0.6px' }],
      },
      borderRadius: {
        xs: '8px',
        sm: '12px',
        md: '16px', // list items
        lg: '20px', // cards
        xl: '24px', // flashcard
        full: '9999px',
      },
      opacity: {
        disabled: '0.4',
      },
    },
  },
  plugins: [],
};
