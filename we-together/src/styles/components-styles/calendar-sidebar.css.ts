import { globalStyle, style } from '@vanilla-extract/css';

export const sidebarRoot = style({ bottom: '64px !important' });
globalStyle(`${sidebarRoot} .ant-drawer-mask`, { background: 'rgba(36, 35, 40, 0.08)' });
globalStyle(`${sidebarRoot} .ant-drawer-content-wrapper`, { boxShadow: '8px 0 18px rgba(36, 35, 40, 0.06)' });
globalStyle(`${sidebarRoot} .ant-drawer-content`, { background: '#fcfbfa' });
globalStyle(`${sidebarRoot} .ant-drawer-body`, { padding: '12px 8px', overflowY: 'auto' });

export const content = style({ width: '100%', color: '#242328' });
export const logoRow = style({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 45, paddingLeft: 8 });
export const logo = style({ display: 'block', width: 116, height: 38, objectFit: 'contain', objectPosition: 'left center' });
export const closeButton = style({ color: '#8a8a91', width: 28, height: 28, padding: 0 });

export const miniCalendar = style({ width: '100%', background: 'transparent' });
globalStyle(`${miniCalendar} .ant-picker-panel`, { border: '0 !important', background: 'transparent' });
globalStyle(`${miniCalendar} .ant-picker-body`, { padding: '0 !important' });
globalStyle(`${miniCalendar} .ant-picker-content`, { height: 'auto !important', tableLayout: 'fixed' });
globalStyle(`${miniCalendar} .ant-picker-content th`, { height: 32, color: '#85858a', fontSize: 10, fontWeight: 400, textTransform: 'lowercase' });
globalStyle(`${miniCalendar} .ant-picker-cell`, { height: 40, padding: 0, color: '#99999e', fontSize: 11 });
globalStyle(`${miniCalendar} .ant-picker-cell-in-view`, { color: '#242328' });
globalStyle(`${miniCalendar} .ant-picker-cell::before`, { display: 'none' });

export const monthHeader = style({ display: 'flex', alignItems: 'center', justifyContent: 'space-between', minHeight: 40, paddingLeft: 0 });
export const monthTitle = style({ fontSize: 14, fontWeight: 600, lineHeight: '20px', textTransform: 'capitalize' });
export const monthActions = style({ display: 'flex', alignItems: 'center', gap: 2 });
export const monthArrow = style({ width: 30, height: 30, padding: 0, color: '#9a9aa0' });

export const dayCell = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 27,
  height: 27,
  margin: '0 auto',
  borderRadius: '50%',
  cursor: 'pointer',
});
export const selectedDayCell = style({ background: '#bce8fb', color: '#006da0', fontWeight: 600 });

export const viewList = style({ display: 'flex', flexDirection: 'column', gap: 2, marginTop: 16 });
export const viewButton = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: 10,
  height: 38,
  padding: '0 12px',
  borderRadius: 10,
  color: '#5d5c61',
  fontSize: 14,
  textAlign: 'left',
});
export const activeView = style({ color: '#242328', fontWeight: 600 });
export const dayIcon = style({ color: '#38b8ff', fontSize: 18 });
export const weekIcon = style({ color: '#ff0087', fontSize: 18 });
export const monthIcon = style({ color: '#ff9a00', fontSize: 18 });
