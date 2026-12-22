import { style } from '@vanilla-extract/css';

export const settingsContent = style({
  display: 'flex',
  flexDirection: 'column',
  width: 'calc(100% - 32px)',
  maxWidth: 343,
  margin: '0 auto',
  padding: '20px 0 180px',
  gap: 16,
  boxSizing: 'border-box',
});

export const settingsTitle = style({
  margin: 0,
  fontSize: 24,
  lineHeight: '30px',
  fontWeight: 700,
  color: '#292935',
});

export const settingsAvatarRow = style({
  display: 'flex',
  alignItems: 'center',
  gap: 16,
});

export const settingsAvatarButton = style({
  position: 'relative',
  flexShrink: 0,
  width: 64,
  height: 64,
  padding: 0,
  border: 0,
  borderRadius: '50%',
  background: '#EA006B',
  color: '#fff',
  fontSize: 28,
  fontWeight: 700,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  selectors: {
    '&:focus-visible': { outline: '2px solid #EA006B', outlineOffset: 4 },
  },
});

export const settingsAvatarAction = style({ alignSelf: 'flex-start', padding: 0 });

export const settingsAvatarImage = style({
  width: '100%',
  height: '100%',
  objectFit: 'cover',
  borderRadius: '50%',
});

export const settingsAvatarEdit = style({
  position: 'absolute',
  right: 0,
  bottom: 0,
  display: 'grid',
  placeItems: 'center',
  width: 21,
  height: 21,
  border: '1px solid #292935',
  borderRadius: '50%',
  background: '#fff',
  color: '#292935',
  fontSize: 12,
});

export const settingsName = style({ flex: 1, minWidth: 0 });

export const settingsField = style({
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  width: '100%',
  fontSize: 14,
  color: '#292935',
});

export const settingsInput = style({
  width: '100%',
  minHeight: 34,
  borderRadius: 18,
});

export const settingsDivider = style({
  width: '100%',
  height: 1,
  background: '#D9DDE3',
  margin: '0 0 2px',
});

export const settingsActions = style({
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
});

