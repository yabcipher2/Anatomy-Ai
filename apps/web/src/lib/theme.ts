/**
 * Design System & Theme Configuration
 * Premium Medical Education Visual Identity
 */

// ============================================
// COLOR PALETTE
// ============================================

export const colors = {
  // Primary Brand
  primary: {
    50: '#EFF6FF',
    100: '#DBEAFE',
    200: '#BFDBFE',
    300: '#93C5FD',
    400: '#60A5FA',
    500: '#3B82F6',
    600: '#2563EB',
    700: '#1D4ED8',
    800: '#1E40AF',
    900: '#1E3A8A',
  },

  // Anatomy System Colors (Accent Colors)
  systems: {
    cardiovascular: {
      name: 'Cardiovascular',
      color: '#DC2626',
      light: '#FEE2E2',
      dark: '#7F1D1D',
    },
    respiratory: {
      name: 'Respiratory',
      color: '#0891B2',
      light: '#CFFAFE',
      dark: '#164E63',
    },
    skeletal: {
      name: 'Skeletal',
      color: '#A16207',
      light: '#FEF3C7',
      dark: '#54380C',
    },
    muscular: {
      name: 'Muscular',
      color: '#EA580C',
      light: '#FFEDD5',
      dark: '#7C2D12',
    },
    nervous: {
      name: 'Nervous',
      color: '#7C3AED',
      light: '#F3E8FF',
      dark: '#4C1D95',
    },
    endocrine: {
      name: 'Endocrine',
      color: '#DB2777',
      light: '#FCE7F3',
      dark: '#831843',
    },
    digestive: {
      name: 'Digestive',
      color: '#B45309',
      light: '#FEF3C7',
      dark: '#54380C',
    },
    integumentary: {
      name: 'Integumentary',
      color: '#D97706',
      light: '#FEF3C7',
      dark: '#78350F',
    },
    lymphatic: {
      name: 'Lymphatic',
      color: '#0369A1',
      light: '#E0F2FE',
      dark: '#082F49',
    },
  },

  // Semantic Colors
  semantic: {
    success: '#10B981',
    successLight: '#D1FAE5',
    warning: '#F59E0B',
    warningLight: '#FEF3C7',
    error: '#EF4444',
    errorLight: '#FEE2E2',
    info: '#3B82F6',
    infoLight: '#DBEAFE',
  },

  // Neutral Palette
  neutral: {
    0: '#FFFFFF',
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },
};

// ============================================
// TYPOGRAPHY
// ============================================

export const typography = {
  fontFamily: {
    base: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Open Sans", "Helvetica Neue", sans-serif',
    mono: '"SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace',
  },

  fontSize: {
    xs: '12px',
    sm: '14px',
    base: '16px',
    lg: '18px',
    xl: '20px',
    '2xl': '24px',
    '3xl': '28px',
    '4xl': '36px',
    '5xl': '48px',
  },

  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },

  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.6,
    loose: 1.75,
  },

  // Type Scale (for headings, body text, captions)
  headings: {
    h1: { size: '48px', weight: 700, lineHeight: 1.2 },
    h2: { size: '36px', weight: 700, lineHeight: 1.25 },
    h3: { size: '28px', weight: 600, lineHeight: 1.3 },
    h4: { size: '20px', weight: 600, lineHeight: 1.4 },
  },

  body: {
    base: { size: '16px', weight: 400, lineHeight: 1.5 },
    sm: { size: '14px', weight: 400, lineHeight: 1.5 },
  },

  caption: {
    base: { size: '12px', weight: 400, lineHeight: 1.4 },
  },
};

// ============================================
// SPACING SYSTEM
// ============================================

export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  '2xl': '48px',
  '3xl': '64px',
};

// ============================================
// BORDER RADIUS
// ============================================

export const borderRadius = {
  none: '0',
  sm: '4px',
  base: '8px',
  lg: '12px',
  xl: '16px',
  '2xl': '20px',
  full: '9999px',
};

// ============================================
// SHADOWS
// ============================================

export const shadows = {
  none: 'none',
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  base: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
  '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
};

// ============================================
// ANIMATIONS & TRANSITIONS
// ============================================

export const animations = {
  timing: {
    fast: '150ms',
    normal: '300ms',
    slow: '500ms',
  },

  easing: {
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    linear: 'linear',
  },

  // For future GSAP animations
  gsap: {
    // Camera transitions for 3D viewer
    cameraTransition: {
      duration: 1.5,
      ease: 'power2.inOut',
    },
    // General UI animations
    uiTransition: {
      duration: 0.3,
      ease: 'power2.out',
    },
    // Complex educational animations
    educationAnimation: {
      duration: 2.5,
      ease: 'sine.inOut',
    },
  },
};

// ============================================
// RESPONSIVE BREAKPOINTS
// ============================================

export const breakpoints = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
};

export const breakpointLabels = {
  xs: 'xs',
  sm: 'sm',
  md: 'md',
  lg: 'lg',
  xl: 'xl',
  '2xl': '2xl',
};

// ============================================
// COMPONENT VARIANTS
// ============================================

export const components = {
  button: {
    sizes: {
      sm: { padding: '6px 12px', fontSize: '14px' },
      md: { padding: '8px 16px', fontSize: '16px' },
      lg: { padding: '12px 24px', fontSize: '16px' },
      xl: { padding: '14px 32px', fontSize: '18px' },
    },
    minTouchTarget: '44px', // WCAG accessible touch target
  },

  card: {
    padding: '24px',
    borderRadius: '12px',
    shadow: 'sm',
  },

  input: {
    height: '44px', // Touch-friendly
    padding: '8px 16px',
    borderRadius: '8px',
    fontSize: '16px',
  },

  badge: {
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 600,
  },
};

// ============================================
// HELPER FUNCTIONS
// ============================================

export function getSystemColor(systemName: string | undefined): typeof colors.systems.cardiovascular {
  if (!systemName) return colors.systems.cardiovascular;

  const systemKey = systemName
    .toLowerCase()
    .replace(/\s+/g, '_') as keyof typeof colors.systems;

  return colors.systems[systemKey] || colors.systems.cardiovascular;
}

export function getSystemColorBySlug(slug: string): string {
  const systemName = slug.replace(/-/g, '_').toLowerCase() as keyof typeof colors.systems;
  return colors.systems[systemName]?.color || colors.primary[600];
}

// ============================================
// EXPORT ALL
// ============================================

export const theme = {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  animations,
  breakpoints,
  components,
};

export default theme;
