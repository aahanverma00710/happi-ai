/** Design tokens. Mirrored as Tailwind theme variables in src/index.css — keep both in sync. */
export const colors = {
  ink: '#2C2E3C',
  body: '#6B6C78',
  muted: '#4A4B58',
  page: '#F7F8F9',
  card: '#FFFFFF',
  border: '#ECEDF0',
  inputBorder: '#DCDDE2',
  subtle: '#F4F5F7',
  coral: '#FD6F63',
  coralText: '#B23B30',
  blush: '#FDEDEA',
  ringTrack: '#EEEFF2',
  userBubble: '#EAF0FF',
  toastBg: '#F1EBF8',
  toastText: '#4A2A73',
} as const

export const radii = {
  card: 20,
  loginCard: 28,
  onboardingCard: 24,
  input: 14,
  bubble: 18,
  bubbleTail: 6,
} as const

export const shadows = {
  loginCard: '0 24px 60px rgba(44,46,60,0.10)',
} as const

export const gradients = {
  logo: 'radial-gradient(circle at 35% 30%, #FFC36B, #FD6F63 70%)',
  glow:
    'radial-gradient(700px 520px at 0% 0%, #FFD6CC, transparent 70%), radial-gradient(620px 520px at 100% 100%, #FFE2BF, transparent 70%), #FFFFFF',
} as const

/** Minimum touch target in px. */
export const TOUCH_TARGET = 44
