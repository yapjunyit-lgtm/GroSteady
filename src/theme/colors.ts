export const theme = {
  colors: {
    primary: '#007800',       // Forest green — main brand
    primaryDark: '#006400',
    primaryDarker: '#005000',
    primaryDeep: '#003c00',
    primaryLight: '#309030',
    primaryLighter: '#54b054',
    background: '#fcfcfc',    // White background
    surface: '#ffffff',       // Card surfaces
    surfaceAlt: '#f0f0f0',    // Alternate surface
    surfaceBorder: '#e4e4e4', // Surface borders
    surfaceBorderLight: '#f0f0f0',
    text: '#0c0c0c',          // Primary text
    textSecondary: '#3c3c3c', // Secondary text
    textMuted: '#787878',     // Muted text
    textLight: '#909090',     // Light text
    danger: '#dc2626',
    warning: '#d89818',
    success: '#007800',
    info: '#3b82f6',
    quantum: '#7c3aed',       // Purple for quantum features
  },
  radius: {
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    full: '9999px',
  },
  shadow: {
    card: '0 1px 3px rgba(0,0,0,0.08)',
    elevated: '0 2px 8px rgba(0,0,0,0.1)',
    button: '0 2px 4px rgba(0,0,0,0.06)',
  },
} as const;
