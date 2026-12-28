import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

export default {
	darkMode: ["class"],
	content: [
		"./pages/**/*.{ts,tsx}",
		"./components/**/*.{ts,tsx}",
		"./app/**/*.{ts,tsx}",
		"./src/**/*.{ts,tsx}",
	],
	prefix: "",
	theme: {
		container: {
			center: true,
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			colors: {
				// Marca. Los pares texto/fondo permitidos estan en docs/ux/design-system.md
				// y se verifican en src/design/contrast.test.ts.
				brand: {
					navy: { 50: '#f0f4fa', 100: '#dde6f2', 700: '#0a3670', DEFAULT: '#022550', 900: '#011a3a' },
					orange: { 50: '#fff4ed', 300: '#ff9a5c', DEFAULT: '#ec520b', 600: '#c24106', 700: '#9f3605' },
				},
				ink: { DEFAULT: '#1a2333', muted: '#4b5567' },
				whatsapp: { DEFAULT: '#0f7a37', hover: '#0b622c' },
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				surface: 'hsl(var(--surface))',
				'surface-2': 'hsl(var(--surface-2))',
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))',
					hover: 'hsl(var(--primary-hover))',
					light: 'hsl(var(--primary-light))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))',
					light: 'hsl(var(--secondary-light))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))',
					light: 'hsl(var(--accent-light))'
				},
				success: {
					DEFAULT: 'hsl(var(--success))',
					foreground: 'hsl(var(--success-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				}
			},
			fontSize: {
				display: ['clamp(2.25rem, 1.5rem + 3.2vw, 3.75rem)', { lineHeight: '1.08', letterSpacing: '-0.02em' }],
				h1: ['clamp(1.875rem, 1.4rem + 2vw, 3rem)', { lineHeight: '1.12', letterSpacing: '-0.015em' }],
				h2: ['clamp(1.5rem, 1.2rem + 1.4vw, 2.25rem)', { lineHeight: '1.18', letterSpacing: '-0.01em' }],
				h3: ['1.125rem', { lineHeight: '1.4' }],
				lead: ['clamp(1rem, 0.95rem + 0.3vw, 1.125rem)', { lineHeight: '1.65' }],
				eyebrow: ['0.75rem', { lineHeight: '1rem', letterSpacing: '0.12em' }],
			},
			spacing: {
				section: 'clamp(3rem, 2rem + 4vw, 6rem)',
				gutter: 'clamp(1rem, 0.5rem + 2vw, 2rem)',
				header: '4rem',
				touch: '2.75rem',
			},
			borderRadius: {
				card: '1rem',
				control: '0.625rem',
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)'
			},
			backgroundImage: {
				'gradient-primary': 'var(--gradient-primary)',
				'gradient-hero': 'var(--gradient-hero)',
				'gradient-card': 'var(--gradient-card)',
				'gradient-accent': 'var(--gradient-accent)'
			},
			boxShadow: {
				card: '0 1px 2px rgb(2 37 80 / 0.06), 0 1px 3px rgb(2 37 80 / 0.08)',
				raised: '0 12px 32px -12px rgb(2 37 80 / 0.22)',
				overlay: '0 24px 60px -16px rgb(1 26 58 / 0.45)',
				'elegant': 'var(--shadow-elegant)',
				'sm': 'var(--shadow-sm)',
				'md': 'var(--shadow-md)',
				'lg': 'var(--shadow-lg)',
				'xl': 'var(--shadow-xl)'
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
				'fade-in': {
					'0%': { opacity: '0', transform: 'translateY(10px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' }
				},
				'slide-up': {
					'0%': { opacity: '0', transform: 'translateY(20px)' },
					'100%': { opacity: '1', transform: 'translateY(0)' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'fade-in': 'fade-in 0.3s ease-out',
				'slide-up': 'slide-up 0.4s ease-out'
			},
			fontFamily: {
				'poppins': ['Poppins', 'Poppins-fallback', 'sans-serif'],
				'site': ['Montserrat', 'Montserrat-fallback', 'system-ui', 'sans-serif'],
				'raleway': ['Raleway', 'sans-serif'],
				'montserrat': ['Montserrat', 'Montserrat-fallback', 'sans-serif'],
			}
		}
	},
	plugins: [tailwindcssAnimate],
} satisfies Config;
