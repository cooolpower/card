import { globalStyle } from '@vanilla-extract/css';
import { vars } from './theme.css';

globalStyle(':root', {
  vars: {
    '--target-size': '24px',
  },
  colorScheme: 'light',
});

globalStyle('*, *::before, *::after', {
  boxSizing: 'border-box',
});

globalStyle('html', {
  fontFamily: vars.font.sans,
  scrollPaddingBottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))',
  WebkitFontSmoothing: 'antialiased',
});

globalStyle('body', {
  margin: 0,
  minBlockSize: '100dvh',
  backgroundColor: vars.color.bgCanvas,
  color: vars.color.textPrimary,
  lineHeight: 1.5,
  overflowWrap: 'break-word',
});

globalStyle('h1, h2, h3', {
  margin: 0,
  textWrap: 'balance',
  letterSpacing: '-0.02em',
});

globalStyle('p, li', {
  margin: 0,
  textWrap: 'pretty',
});

globalStyle('button, input, select, textarea', {
  fontFamily: 'inherit',
  fontSize: 'inherit',
});

globalStyle(
  ':where(button, select, textarea, input:not([type="checkbox"], [type="radio"]), [role="button"], nav a)',
  {
    minBlockSize: 'var(--target-size)',
    minInlineSize: 'var(--target-size)',
  },
);

globalStyle(':root', {
  '@media': {
    '(pointer: coarse)': {
      vars: {
        '--target-size': '44px',
      },
    },
  },
});

globalStyle('dialog:modal', {
  overscrollBehavior: 'contain',
});

globalStyle('dialog::backdrop', {
  backgroundColor: 'rgba(15, 23, 42, 0.56)',
  backdropFilter: 'blur(4px)',
  overflow: 'hidden',
  overscrollBehavior: 'contain',
});

globalStyle(':focus-visible', {
  outline: `2px solid ${vars.color.accent}`,
  outlineOffset: '2px',
});
