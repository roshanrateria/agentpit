/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: [
        "./src/**/*.{js,jsx,ts,tsx}",
        "./public/index.html"
    ],
    theme: {
        extend: {
            fontFamily: {
                heading: ['Barlow Condensed', 'sans-serif'],
                body: ['Inter', 'sans-serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
            colors: {
                background: '#050505',
                foreground: '#FFFFFF',
                card: {
                    DEFAULT: '#0A0A0A',
                    foreground: '#FFFFFF'
                },
                surface: '#111111',
                primary: {
                    DEFAULT: '#00F0FF',
                    foreground: '#000000',
                    glow: 'rgba(0, 240, 255, 0.5)'
                },
                secondary: {
                    DEFAULT: '#161618',
                    foreground: '#A1A1AA'
                },
                accent: {
                    lime: '#CCFF00',
                    danger: '#FF0055',
                    warning: '#FFD600',
                    DEFAULT: '#00F0FF'
                },
                muted: {
                    DEFAULT: '#1a1a1a',
                    foreground: '#A1A1AA'
                },
                destructive: {
                    DEFAULT: '#FF0055',
                    foreground: '#FFFFFF'
                },
                border: '#333333',
                input: '#111111',
                ring: '#00F0FF',
            },
            borderRadius: {
                lg: '0.5rem',
                md: '0.375rem',
                sm: '0.25rem'
            },
            boxShadow: {
                neon: '0 0 20px rgba(0, 240, 255, 0.3)',
                'neon-strong': '0 0 30px rgba(0, 240, 255, 0.5)',
                'neon-lime': '0 0 20px rgba(204, 255, 0, 0.3)',
                'neon-danger': '0 0 20px rgba(255, 0, 85, 0.3)',
                ambient: '0 10px 40px -10px rgba(0,0,0,0.8)',
            },
            keyframes: {
                'accordion-down': {
                    from: { height: '0' },
                    to: { height: 'var(--radix-accordion-content-height)' }
                },
                'accordion-up': {
                    from: { height: 'var(--radix-accordion-content-height)' },
                    to: { height: '0' }
                },
                'pulse-neon': {
                    '0%, 100%': { boxShadow: '0 0 20px rgba(0, 240, 255, 0.3)' },
                    '50%': { boxShadow: '0 0 40px rgba(0, 240, 255, 0.6)' }
                },
                'slide-up': {
                    from: { transform: 'translateY(10px)', opacity: '0' },
                    to: { transform: 'translateY(0)', opacity: '1' }
                },
                'race-line': {
                    '0%': { width: '0%' },
                    '100%': { width: '100%' }
                },
                'glow-pulse': {
                    '0%, 100%': { opacity: '0.5' },
                    '50%': { opacity: '1' }
                },
                shimmer: {
                    '0%': { backgroundPosition: '-200% 0' },
                    '100%': { backgroundPosition: '200% 0' }
                }
            },
            animation: {
                'accordion-down': 'accordion-down 0.2s ease-out',
                'accordion-up': 'accordion-up 0.2s ease-out',
                'pulse-neon': 'pulse-neon 2s ease-in-out infinite',
                'slide-up': 'slide-up 0.3s ease-out',
                'race-line': 'race-line 2s ease-out',
                'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
                shimmer: 'shimmer 2s linear infinite',
            },
            backgroundImage: {
                'grid-pattern': 'linear-gradient(rgba(0, 240, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 240, 255, 0.03) 1px, transparent 1px)',
                'gradient-radial': 'radial-gradient(circle at 50% 50%, var(--tw-gradient-stops))',
            },
            backgroundSize: {
                'grid': '50px 50px',
            }
        }
    },
    plugins: [require("tailwindcss-animate")],
};
