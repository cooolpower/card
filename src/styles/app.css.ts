import { createContainer, style, styleVariants } from '@vanilla-extract/css';
import { vars } from './theme.css';

const mainContainer = createContainer();
const cardGridContainer = createContainer();
const comparisonContainer = createContainer();

export const appLayout = style({
  display: 'grid',
  gridTemplateColumns: '1fr',
  minBlockSize: '100dvh',
  '@media': {
    '(min-width: 1024px)': {
      gridTemplateColumns: '264px 1fr',
    },
  },
});

export const sidebar = style({
  display: 'none',
  flexDirection: 'column',
  justifyContent: 'space-between',
  padding: vars.space.lg,
  backgroundColor: vars.color.bgSurface,
  borderInlineEnd: `1px solid ${vars.color.border}`,
  position: 'sticky',
  insetBlockStart: 0,
  blockSize: '100dvh',
  '@media': {
    '(min-width: 1024px)': {
      display: 'flex',
    },
  },
});

export const brandRow = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0.625rem',
});

export const brandMark = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  inlineSize: '2.25rem',
  blockSize: '2.25rem',
  borderRadius: vars.radius.md,
  background: 'linear-gradient(135deg, #2563eb 0%, #4f46e5 100%)',
  color: vars.color.inkInverse,
  flexShrink: 0,
});

export const brandTitle = style({
  fontSize: '1.125rem',
  fontWeight: 700,
  color: vars.color.textPrimary,
});

export const brandSubtitle = style({
  fontSize: '0.75rem',
  color: vars.color.textMuted,
});

export const sidebarNav = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.375rem',
  marginBlockStart: vars.space.xl,
});

export const navButton = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0.75rem',
  width: '100%',
  padding: '0.75rem 0.875rem',
  borderRadius: vars.radius.md,
  border: 'none',
  backgroundColor: 'transparent',
  color: vars.color.textSecondary,
  fontWeight: 600,
  fontSize: '0.9375rem',
  cursor: 'pointer',
  textAlign: 'start',
  transition: 'background-color 150ms ease, color 150ms ease',
  ':hover': {
    backgroundColor: vars.color.bgSubtle,
    color: vars.color.textPrimary,
  },
});

export const navButtonActive = style([
  navButton,
  {
    backgroundColor: vars.color.accentSoft,
    color: vars.color.accentText,
    ':hover': {
      backgroundColor: vars.color.accentSoft,
      color: vars.color.accentText,
    },
  },
]);

export const mobileHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.space.sm,
  paddingInline: vars.space.md,
  paddingBlockStart: 'max(0.75rem, env(safe-area-inset-top, 0px))',
  paddingBlockEnd: '0.75rem',
  backgroundColor: vars.color.bgSurface,
  borderBlockEnd: `1px solid ${vars.color.border}`,
  position: 'sticky',
  insetBlockStart: 0,
  zIndex: 20,
  '@media': {
    '(min-width: 1024px)': {
      display: 'none',
    },
  },
});

export const mainColumn = style({
  display: 'flex',
  flexDirection: 'column',
  minInlineSize: 0,
});

export const mainContent = style({
  containerName: mainContainer,
  containerType: 'inline-size',
  width: '100%',
  maxInlineSize: '1200px',
  marginInline: 'auto',
  padding: vars.space.md,
  paddingBlockEnd: 'calc(5.75rem + env(safe-area-inset-bottom, 0px))',
  '@media': {
    '(min-width: 768px)': {
      padding: vars.space.lg,
      paddingBlockEnd: 'calc(5.75rem + env(safe-area-inset-bottom, 0px))',
    },
    '(min-width: 1024px)': {
      padding: vars.space.xl,
      paddingBlockEnd: vars.space.xl,
    },
  },
});

export const bottomNav = style({
  position: 'fixed',
  insetInline: 0,
  insetBlockEnd: 0,
  zIndex: 30,
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: '0.25rem',
  backgroundColor: vars.color.bgSurface,
  borderBlockStart: `1px solid ${vars.color.border}`,
  paddingBlockStart: '0.375rem',
  paddingBlockEnd: 'max(0.5rem, env(safe-area-inset-bottom, 0px))',
  paddingInlineStart: 'max(0.5rem, env(safe-area-inset-left, 0px))',
  paddingInlineEnd: 'max(0.5rem, env(safe-area-inset-right, 0px))',
  '@media': {
    '(min-width: 1024px)': {
      display: 'none',
    },
  },
});

export const bottomNavButton = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.2rem',
  border: 'none',
  backgroundColor: 'transparent',
  color: vars.color.textMuted,
  fontSize: '0.75rem',
  fontWeight: 600,
  paddingBlock: '0.25rem',
  borderRadius: vars.radius.sm,
  cursor: 'pointer',
});

export const bottomNavButtonActive = style([
  bottomNavButton,
  {
    color: vars.color.accent,
  },
]);

export const pageHeader = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'flex-end',
  justifyContent: 'space-between',
  gap: vars.space.sm,
  marginBlockEnd: vars.space.md,
  '@media': {
    '(min-width: 768px)': {
      gap: vars.space.md,
      marginBlockEnd: vars.space.lg,
    },
  },
});

export const pageTitle = style({
  fontSize: 'clamp(1.25rem, 1.05rem + 1vw, 1.75rem)',
  fontWeight: 800,
  color: vars.color.textPrimary,
});

export const pageDescription = style({
  fontSize: '0.85rem',
  color: vars.color.textSecondary,
  marginBlockStart: '0.2rem',
  '@media': {
    '(min-width: 768px)': {
      fontSize: '0.9375rem',
    },
  },
});

export const splitGrid = style({
  display: 'grid',
  gridTemplateColumns: '1fr',
  gap: vars.space.md,
  alignItems: 'start',
  '@container': {
    [`${mainContainer} (min-width: 820px)`]: {
      gridTemplateColumns: 'minmax(320px, 410px) minmax(0, 1fr)',
      gap: vars.space.lg,
    },
  },
});

export const surfaceCard = style({
  backgroundColor: vars.color.bgSurface,
  borderRadius: vars.radius.lg,
  border: `1px solid ${vars.color.border}`,
  boxShadow: vars.shadow.sm,
  padding: vars.space.md,
  '@media': {
    '(min-width: 640px)': {
      padding: vars.space.lg,
    },
  },
});

export const inputPanelSticky = style([
  surfaceCard,
  {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
    minInlineSize: 0,
    '@container': {
      [`${mainContainer} (min-width: 820px)`]: {
        position: 'sticky',
        insetBlockStart: vars.space.lg,
      },
    },
  },
]);

export const sectionHeading = style({
  fontSize: '1.05rem',
  fontWeight: 700,
  color: vars.color.textPrimary,
  marginBlockEnd: vars.space.md,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.space.sm,
});

export const fieldGroup = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem',
  marginBlockEnd: vars.space.md,
});

export const compactFieldGroup = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.4rem',
  minInlineSize: 0,
});

export const fieldHeaderRow = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '0.5rem',
  flexWrap: 'wrap',
});

export const fieldLabel = style({
  fontSize: '0.8125rem',
  fontWeight: 700,
  color: vars.color.textPrimary,
});

export const amountInputWrapper = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0.45rem',
  paddingInline: '0.75rem',
  borderRadius: vars.radius.md,
  border: `1.5px solid ${vars.color.borderStrong}`,
  backgroundColor: vars.color.bgElevated,
  selectors: {
    '&:focus-within': {
      borderColor: vars.color.accent,
      backgroundColor: vars.color.bgSurface,
    },
  },
});

export const amountInput = style({
  width: '100%',
  minInlineSize: 0,
  border: 'none',
  backgroundColor: 'transparent',
  paddingBlock: '0.55rem',
  fontSize: '1.25rem',
  fontWeight: 800,
  fontVariantNumeric: 'tabular-nums',
  color: vars.color.textPrimary,
  outline: 'none',
});

export const inlineClearButton = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  minBlockSize: '28px',
  minInlineSize: '28px',
  padding: '0.2rem',
  borderRadius: vars.radius.pill,
  border: 'none',
  backgroundColor: vars.color.bgSubtle,
  color: vars.color.textMuted,
  cursor: 'pointer',
  flexShrink: 0,
  ':hover': {
    color: vars.color.textPrimary,
    backgroundColor: vars.color.border,
  },
});

export const textInput = style({
  width: '100%',
  padding: '0.575rem 0.8rem',
  borderRadius: vars.radius.md,
  border: `1px solid ${vars.color.borderStrong}`,
  backgroundColor: vars.color.bgSurface,
  color: vars.color.textPrimary,
  fontSize: '0.875rem',
});

export const chipRow = style({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '0.4rem',
});

export const chipRail = style({
  display: 'flex',
  flexWrap: 'nowrap',
  gap: '0.375rem',
  overflowX: 'auto',
  overscrollBehaviorX: 'contain',
  scrollSnapType: 'x proximity',
  scrollbarWidth: 'none',
  paddingBlock: '0.125rem',
  marginInline: '-0.25rem',
  paddingInline: '0.25rem',
  selectors: {
    '&::-webkit-scrollbar': {
      display: 'none',
    },
  },
  '@container': {
    [`${mainContainer} (min-width: 820px)`]: {
      flexWrap: 'wrap',
      overflowX: 'visible',
      scrollSnapType: 'none',
    },
  },
});

export const chipButton = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.3rem',
  minBlockSize: '34px',
  padding: '0.35rem 0.7rem',
  borderRadius: vars.radius.pill,
  border: `1px solid ${vars.color.borderStrong}`,
  backgroundColor: vars.color.bgSurface,
  color: vars.color.textSecondary,
  fontSize: '0.8rem',
  fontWeight: 600,
  whiteSpace: 'nowrap',
  flexShrink: 0,
  scrollSnapAlign: 'start',
  cursor: 'pointer',
  transition: 'all 140ms ease',
  ':hover': {
    borderColor: vars.color.accent,
    color: vars.color.accent,
  },
});

export const chipButtonActive = style([
  chipButton,
  {
    backgroundColor: vars.color.accent,
    borderColor: vars.color.accent,
    color: vars.color.inkInverse,
    ':hover': {
      backgroundColor: vars.color.accentHover,
      borderColor: vars.color.accentHover,
      color: vars.color.inkInverse,
    },
  },
]);

export const primaryButton = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.5rem',
  padding: '0.7rem 1.1rem',
  borderRadius: vars.radius.md,
  border: 'none',
  backgroundColor: vars.color.accent,
  color: vars.color.inkInverse,
  fontWeight: 700,
  fontSize: '0.9375rem',
  cursor: 'pointer',
  transition: 'background-color 140ms ease',
  ':hover': {
    backgroundColor: vars.color.accentHover,
  },
  ':disabled': {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
});

export const secondaryButton = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.45rem',
  padding: '0.625rem 0.95rem',
  borderRadius: vars.radius.md,
  border: `1px solid ${vars.color.borderStrong}`,
  backgroundColor: vars.color.bgSurface,
  color: vars.color.textPrimary,
  fontWeight: 600,
  fontSize: '0.875rem',
  cursor: 'pointer',
  ':hover': {
    backgroundColor: vars.color.bgSubtle,
  },
});

export const ghostDangerButton = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '0.35rem',
  padding: '0.45rem 0.65rem',
  borderRadius: vars.radius.sm,
  border: 'none',
  backgroundColor: 'transparent',
  color: vars.color.danger,
  fontSize: '0.8125rem',
  fontWeight: 600,
  cursor: 'pointer',
  ':hover': {
    backgroundColor: vars.color.dangerSoft,
  },
});

export const checkboxLabel = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.5rem',
  fontSize: '0.875rem',
  color: vars.color.textSecondary,
  cursor: 'pointer',
});

export const heroRecommendation = style({
  borderRadius: vars.radius.lg,
  padding: '1.15rem',
  color: vars.color.inkInverse,
  boxShadow: vars.shadow.md,
  marginBlockEnd: vars.space.md,
  '@media': {
    '(min-width: 640px)': {
      padding: vars.space.lg,
    },
  },
});

export const cardAccentBg = styleVariants({
  navy: { background: 'linear-gradient(135deg, #0f172a 0%, #1d4ed8 100%)' },
  emerald: { background: 'linear-gradient(135deg, #064e3b 0%, #059669 100%)' },
  violet: { background: 'linear-gradient(135deg, #3b0764 0%, #7c3aed 100%)' },
  amber: { background: 'linear-gradient(135deg, #78350f 0%, #d97706 100%)' },
  rose: { background: 'linear-gradient(135deg, #881337 0%, #e11d48 100%)' },
  slate: { background: 'linear-gradient(135deg, #1e293b 0%, #475569 100%)' },
});

export const heroTopRow = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.space.sm,
});

export const badge = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '0.3rem',
  padding: '0.25rem 0.65rem',
  borderRadius: vars.radius.pill,
  fontSize: '0.75rem',
  fontWeight: 700,
});

export const badgeLight = style([
  badge,
  {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    color: vars.color.inkInverse,
  },
]);

export const badgeSuccess = style([
  badge,
  {
    backgroundColor: vars.color.successSoft,
    color: vars.color.success,
  },
]);

export const badgeWarning = style([
  badge,
  {
    backgroundColor: vars.color.warningSoft,
    color: vars.color.warning,
  },
]);

export const badgeNeutral = style([
  badge,
  {
    backgroundColor: vars.color.bgSubtle,
    color: vars.color.textSecondary,
  },
]);

export const heroBenefitAmount = style({
  fontSize: 'clamp(1.75rem, 1.4rem + 1.6vw, 2.35rem)',
  fontWeight: 800,
  marginBlock: '0.5rem 0.25rem',
});

export const recommendationList = style({
  containerName: comparisonContainer,
  containerType: 'inline-size',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.65rem',
});

export const recommendationRow = style({
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: vars.space.md,
  padding: vars.space.md,
  borderRadius: vars.radius.md,
  border: `1px solid ${vars.color.border}`,
  backgroundColor: vars.color.bgSurface,
});

export const comparisonCard = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.6rem',
  padding: '0.875rem',
  borderRadius: vars.radius.md,
  border: `1px solid ${vars.color.border}`,
  backgroundColor: vars.color.bgSurface,
  '@container': {
    [`${comparisonContainer} (min-width: 520px)`]: {
      padding: vars.space.md,
    },
  },
});

export const comparisonCardTop = style({
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: '0.75rem',
});

export const comparisonCardIdentity = style({
  minInlineSize: 0,
  flex: '1 1 auto',
  display: 'flex',
  flexDirection: 'column',
  gap: '0.25rem',
});

export const comparisonCardTitleRow = style({
  display: 'flex',
  alignItems: 'center',
  gap: '0.4rem',
  flexWrap: 'wrap',
});

export const comparisonCardName = style({
  fontSize: '0.9375rem',
  fontWeight: 700,
  color: vars.color.textPrimary,
  lineHeight: 1.3,
});

export const comparisonCardIssuer = style({
  fontSize: '0.75rem',
  color: vars.color.textMuted,
});

export const comparisonCardBenefit = style({
  flexShrink: 0,
  textAlign: 'end',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'flex-end',
  gap: '0.1rem',
  fontVariantNumeric: 'tabular-nums',
});

export const comparisonCardAmount = style({
  fontSize: '1.05rem',
  fontWeight: 800,
  lineHeight: 1.2,
  whiteSpace: 'nowrap',
});

export const comparisonCardRate = style({
  fontSize: '0.75rem',
  fontWeight: 600,
  color: vars.color.textMuted,
  whiteSpace: 'nowrap',
});

export const comparisonCardBody = style({
  display: 'flex',
  flexDirection: 'column',
  gap: '0.2rem',
});

export const comparisonCardReason = style({
  fontSize: '0.8rem',
  color: vars.color.textSecondary,
  lineHeight: 1.4,
});

export const comparisonCardWarning = style({
  fontSize: '0.75rem',
  color: '#b45309',
  lineHeight: 1.35,
});

export const comparisonCardFooter = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: '0.5rem',
  paddingBlockStart: '0.55rem',
  borderBlockStart: `1px solid ${vars.color.border}`,
});

export const comparisonCardMeta = style({
  fontSize: '0.75rem',
  color: vars.color.textMuted,
  minInlineSize: 0,
});

export const comparisonRecordButton = style([
  secondaryButton,
  {
    minBlockSize: '34px',
    padding: '0.35rem 0.7rem',
    fontSize: '0.78rem',
    whiteSpace: 'nowrap',
    flexShrink: 0,
  },
]);

export const walletContainer = style({
  containerName: cardGridContainer,
  containerType: 'inline-size',
});

export const cardGrid = style({
  display: 'grid',
  gridTemplateColumns: '1fr',
  gap: vars.space.md,
  '@container': {
    [`${cardGridContainer} (min-width: 620px)`]: {
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    },
    [`${cardGridContainer} (min-width: 980px)`]: {
      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    },
  },
});

export const kpiGrid = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))',
  gap: vars.space.md,
  marginBlockEnd: vars.space.lg,
});

export const kpiValue = style({
  fontSize: 'clamp(1.375rem, 1.15rem + 0.9vw, 1.75rem)',
  fontWeight: 800,
  color: vars.color.textPrimary,
  marginBlockStart: '0.25rem',
});

export const progressTrack = style({
  width: '100%',
  blockSize: '0.5rem',
  borderRadius: vars.radius.pill,
  backgroundColor: 'rgba(255, 255, 255, 0.24)',
  overflow: 'hidden',
  marginBlockStart: '0.5rem',
});

export const progressFill = style({
  blockSize: '100%',
  borderRadius: vars.radius.pill,
  backgroundColor: '#ffffff',
  transition: 'width 200ms ease',
});

export const modalDialog = style({
  width: 'min(92vw, 540px)',
  maxBlockSize: '90dvh',
  border: 'none',
  borderRadius: vars.radius.lg,
  padding: 0,
  backgroundColor: vars.color.bgSurface,
  color: vars.color.textPrimary,
  boxShadow: vars.shadow.lg,
  selectors: {
    '&[open]': {
      display: 'flex',
      flexDirection: 'column',
    },
  },
});

export const modalHeader = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: `${vars.space.md} ${vars.space.lg}`,
  borderBlockEnd: `1px solid ${vars.color.border}`,
});

export const modalBody = style({
  padding: vars.space.lg,
  overflowY: 'auto',
});

export const modalFooter = style({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: vars.space.sm,
  padding: `${vars.space.md} ${vars.space.lg}`,
  borderBlockStart: `1px solid ${vars.color.border}`,
});

export const syncStatusBox = style({
  padding: '0.75rem',
  borderRadius: vars.radius.md,
  backgroundColor: vars.color.bgElevated,
  border: `1px solid ${vars.color.border}`,
  display: 'flex',
  flexDirection: 'column',
  gap: '0.5rem',
});

export const toastBanner = style({
  position: 'fixed',
  insetInlineEnd: vars.space.md,
  insetBlockEnd: 'calc(5rem + env(safe-area-inset-bottom, 0px))',
  zIndex: 50,
  backgroundColor: vars.color.textPrimary,
  color: vars.color.inkInverse,
  padding: '0.75rem 1rem',
  borderRadius: vars.radius.md,
  boxShadow: vars.shadow.lg,
  fontSize: '0.875rem',
  fontWeight: 600,
  '@media': {
    '(min-width: 1024px)': {
      insetBlockEnd: vars.space.lg,
    },
  },
});
