import { globalStyle, style } from '@vanilla-extract/css';

export const modalRoot = style({});
export const modal = style({ width: '100vw', maxWidth: '100vw' });
globalStyle('#calendar-page > .ant-modal-root', { position: 'relative', zIndex: 10 });
globalStyle(`${modal}.ant-modal .ant-modal-container`, {
  bottom: 64,
  width: '100vw',
  height: 'calc(100dvh - 64px)',
  maxHeight: 'calc(100dvh - 64px)',
  overflow: 'hidden',
  padding: 0,
  borderRadius: 0,
  background: 'transparent',
  boxShadow: 'none',
});

export const sheet = style({
  display: 'flex', flexDirection: 'column', height: 'calc(100dvh - 64px)',
  color: '#242328', fontFamily: "'SF Pro Text', 'SF Pro', Arial, sans-serif", fontSize: 14, lineHeight: '21px',
});
export const pinkSheet = style({ color: '#87003e' });
export const blueSheet = style({ color: '#006da0' });
export const yellowSheet = style({ color: '#f39800' });
export const rejectedSheet = style({ color: '#606060' });
export const hero = style({
  display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flex: '0 0 220px',
  padding: '12px 16px', background: '#f9c5e7',
});
globalStyle(`${blueSheet} ${hero}`, { background: '#c6edff' });
globalStyle(`${yellowSheet} ${hero}`, { background: '#fff1d8' });
globalStyle(`${rejectedSheet} ${hero}`, { background: '#c4c4c4' });
globalStyle(`${hero} .ant-btn`, { color: '#242328', fontSize: 20 });
export const body = style({
  display: 'flex', flex: 1, flexDirection: 'column', gap: 18, marginTop: -18,
  minHeight: 0, overflowY: 'auto', scrollbarWidth: 'none',
  padding: '32px 24px 24px', borderRadius: '30px 30px 0 0', background: '#fff',
});
globalStyle(`${body}::-webkit-scrollbar`, { display: 'none' });
export const titleRow = style({ display: 'grid', gridTemplateColumns: '23px minmax(0, 1fr)', alignItems: 'start', columnGap: 8 });
globalStyle(`${titleRow} h3`, { margin: 0, color: 'inherit', fontSize: 17, lineHeight: '23px', fontWeight: 700, overflowWrap: 'anywhere' });
export const caret = style({
  flex: '0 0 0', width: 0, height: 0, marginTop: 6,
  borderTop: '6px solid transparent', borderBottom: '6px solid transparent', borderLeft: '8px solid currentColor',
});
export const when = style({ marginTop: -10, marginLeft: 31, color: '#242328', whiteSpace: 'pre-wrap' });
export const repeat = style({ marginTop: -10, marginLeft: 31, color: '#242328' });
export const status = style({ display: 'grid', gridTemplateColumns: '23px minmax(0, 1fr)', alignItems: 'start', columnGap: 8, marginTop: 6, color: 'inherit' });
globalStyle(`${status} .anticon`, { marginTop: 2, fontSize: 17 });
export const rejected = style({ color: '#ff4545' });
export const accepted = style({ color: '#006da0' });
export const actions = style({ display: 'flex', gap: 8, marginTop: -4 });
export const primaryButton = style({ flex: 1, height: 32, border: 0, borderRadius: '20px !important', background: '#006da0 !important', color: '#fff !important', fontWeight: 700 });
export const secondaryButton = style({ flex: 1, height: 32, border: '1px solid #006da0 !important', borderRadius: '20px !important', background: '#fff !important', color: '#006da0 !important' });
export const row = style({ display: 'grid', gridTemplateColumns: '23px minmax(0, 1fr)', alignItems: 'start', columnGap: 8, color: '#242328', overflowWrap: 'anywhere' });
globalStyle(`${row} .anticon`, { marginTop: 2, color: '#006da0', fontSize: 17 });
globalStyle(`${pinkSheet} ${row} .anticon`, { color: '#87003e' });
globalStyle(`${yellowSheet} ${row} .anticon`, { color: '#f39800' });
export const description = style({ whiteSpace: 'pre-wrap' });
export const google = style({ flex: '0 0 18px', color: '#f39800', fontSize: 20, fontWeight: 700 });
export const linkedCard = style({ display: 'grid', gridTemplateColumns: '23px minmax(0, 1fr)', alignItems: 'center', columnGap: 8, rowGap: 12, marginTop: 16, paddingTop: 24, borderTop: '1px solid #006da0', color: '#242328' });
export const linkedCardTitle = style({ gridColumn: 2, gridRow: 1, fontSize: 14, lineHeight: '21px', overflowWrap: 'anywhere' });
export const linkedCardAvatar = style({ display: 'grid', gridColumn: 1, gridRow: 2, placeItems: 'center', width: 23, height: 23, borderRadius: '50%', overflow: 'hidden', background: '#ea006b', color: '#fff', fontSize: 11, fontWeight: 700 });
export const linkedCardMeta = style({ gridColumn: 2, gridRow: 2, minWidth: 0, overflowWrap: 'anywhere' });
export const linkedCardLink = style({ display: 'grid', gridColumn: '1 / -1', gridRow: 3, gridTemplateColumns: '23px minmax(0, 1fr)', alignItems: 'center', columnGap: 8, marginTop: 12, color: '#006da0', textDecoration: 'none' });
globalStyle(`${linkedCardLink} .anticon`, { fontSize: 17 });
