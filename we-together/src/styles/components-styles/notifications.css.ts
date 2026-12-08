import { globalStyle, style } from '@vanilla-extract/css';

export const notificationsContent = style({
  width: '100%',
  maxWidth: 375,
  boxSizing: 'border-box',
  margin: '0 auto',
  padding: '8px 8px 96px',
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
});

export const notificationsPage = style({});
globalStyle(`${notificationsPage} header`, { maxWidth: 375, margin: '0 auto' });
globalStyle(`${notificationsPage} footer`, { maxWidth: 375, left: '50%', transform: 'translateX(-50%)', background: 'rgba(253, 196, 231, .45)' });

export const heading = style({ display: 'flex', alignItems: 'baseline', gap: 8, paddingLeft: 8, marginBottom: 2 });
export const title = style({ margin: '0 !important', fontSize: '24px !important', lineHeight: '32px !important' });
export const count = style({ color: '#EA006B', fontSize: 24, lineHeight: '32px', fontWeight: 700 });
export const center = style({ padding: '40px 0', textAlign: 'center' });
export const list = style({ display: 'flex', flexDirection: 'column', gap: 16 });
export const card = style({ borderRadius: 16, border: 0, boxShadow: '0 6px 16px rgba(0,0,0,.12), 0 3px 6px rgba(0,0,0,.08)' });
globalStyle(`${card} .ant-card-body`, { padding: '12px 16px' });
export const cardTop = style({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: 20, marginBottom: 4 });
export const time = style({ color: '#777780', fontSize: 14, lineHeight: '20px' });
export const dismiss = style({ flexShrink: 0, color: '#444447', background: '#FAFAFA' });
export const message = style({ display: 'block', fontSize: 16, lineHeight: '22px', fontWeight: 700, overflowWrap: 'anywhere' });
export const description = style({ margin: '6px 0 0 !important', fontSize: 16, lineHeight: '24px', overflowWrap: 'anywhere' });
export const actions = style({ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 });
export const outlineButton = style({ flex: '1 1 0', minWidth: 0, height: 32, borderRadius: 18, borderColor: '#EA006B', color: '#EA006B' });
export const primaryButton = style({ flex: '1 1 0', minWidth: 0, height: 32, marginTop: 12, borderRadius: 18, background: 'linear-gradient(90deg, #E453C5, #E5279A)', border: 0, fontWeight: 600, selectors: { [`${actions} &`]: { marginTop: 0 } } });
export const proposeLink = style({ width: '100%', height: 24, padding: 0, textAlign: 'right', color: '#EA006B' });
export const proposal = style({ marginTop: 8 });
export const formControl = style({ width: '100%' });
export const proposalSubmit = style({ marginTop: 16 });
