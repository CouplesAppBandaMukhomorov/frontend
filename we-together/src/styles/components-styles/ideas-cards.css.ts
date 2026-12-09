import { style, globalStyle } from '@vanilla-extract/css';

export const page = style({ minHeight: '100vh', background: '#FCFBFA', fontFamily: '"SF Pro Display", sans-serif' });
export const content = style({ width: '100%', maxWidth: 375, minHeight: '100vh', margin: '0 auto', padding: '22px 16px 96px', boxSizing: 'border-box' });
export const header = style({ display: 'flex', alignItems: 'center', gap: 8, height: 50 });
export const back = style({ width: 32, padding: 0, color: '#222' });
export const logo = style({ width: 115, height: 40, objectFit: 'contain' });
export const heading = style({ display: 'flex', alignItems: 'center', gap: 14, margin: '8px 0 16px' });
export const tabs = style({ display: 'flex', flex: 1, flexWrap: 'wrap', alignItems: 'baseline', gap: '0 12px' });
export const tab = style({ padding: 0, height: 36, color: '#999', fontSize: 22, fontWeight: 700 });
export const activeTab = style([tab, { color: '#111' }]);
export const count = style({ color: '#ED0070', marginLeft: 5 });
export const add = style({ width: 30, height: 30, padding: 0, border: '2px solid #F00070', borderRadius: '50%', color: '#F00070', fontSize: 17, flexShrink: 0 });
export const searchLine = style({ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 });
export const search = style({ height: 34, border: 0, borderRadius: 20, background: '#F2F1F1', boxShadow: 'none !important' });
globalStyle(`${search} input`, { background: 'transparent', fontSize: 14 });
export const filter = style({ color: '#F00070', fontSize: 20, padding: 0, width: 24 });
export const grid = style({ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8, alignItems: 'start' });
export const column = style({ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 0 });
export const card = style({ position: 'relative', display: 'flex', flexDirection: 'column', padding: 6, borderRadius: 16, background: '#fff', boxShadow: '0 5px 11px #00000022', minWidth: 0, overflow: 'hidden' });
export const openLink = style({ position: 'absolute', inset: 0, zIndex: 1, borderRadius: 16, selectors: { '&:focus-visible': { outline: '3px solid #EA006B', outlineOffset: -3 } } });
export const photo = style({ width: '100%', height: 158, objectFit: 'cover', borderRadius: 10, marginBottom: 5, background: '#eee' });
export const author = style({ display: 'flex', alignItems: 'center', gap: 4, paddingRight: 20, fontSize: 11, lineHeight: '16px', color: '#444' });
export const avatar = style({ width: 15, height: 15, borderRadius: '50%', background: '#F00070', color: '#fff', display: 'inline-grid', placeItems: 'center', flexShrink: 0, fontSize: 9 });
export const partnerAvatar = style([avatar, { background: '#FAAD14' }]);
export const title = style({ margin: '1px 0 0', fontSize: 14, fontWeight: 700, lineHeight: '21px', maxHeight: 63, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflowWrap: 'anywhere', paddingRight: 12 });
export const meta = style({ display: 'flex', alignItems: 'center', gap: 3, minHeight: 16, fontSize: 11, lineHeight: '16px', color: '#9C0045' });
export const price = style([meta, { color: '#777' }]);
export const done = style([meta, { color: '#40B928' }]);
export const reactions = style({ display: 'flex', alignSelf: 'flex-end', gap: 3, marginTop: 2, padding: '2px 6px', borderRadius: 12, background: '#F2F2F2', fontSize: 11 });
export const more = style({ position: 'absolute', right: 7, top: 7, width: 24, height: 24, padding: 0, borderRadius: 12, background: '#FFFFFFDB', color: '#222', zIndex: 2, fontSize: 17 });
export const moreCenter = style([more, { top: '50%', transform: 'translateY(-50%)' }]);
export const message = style({ textAlign: 'center', color: '#777', padding: '32px 0', fontSize: 14 });
export const form = style({ display: 'flex', flexDirection: 'column', gap: 12 });
export const formDivider = style({ width: 'calc(100% + 40px)', minWidth: 'calc(100% + 40px)', margin: '6px -20px 2px' });
globalStyle(`${formDivider}.ant-divider-horizontal`, { borderBlockStart: '1px solid #FDC4E7' });
export const kindRow = style({ display: 'flex', alignItems: 'center', gap: 4, width: '100%' });
export const kindChoice = style({ display: 'flex', flex: 1, minWidth: 0, height: 30, padding: 2, borderRadius: 18, background: '#f5f5f5' });
export const kindInfo = style({ flex: '0 0 16px', width: 16, minWidth: 16, height: 24, padding: 0, color: '#bfbfbf', fontSize: 16 });
globalStyle(`${kindChoice} .ant-radio-button-wrapper`, {
  flex: '1 1 0',
  minWidth: 0,
  height: 26,
  padding: '0 4px',
  border: 0,
  borderRadius: '16px !important',
  background: 'transparent',
  boxShadow: 'none !important',
  color: '#242328',
  fontSize: 14,
  lineHeight: '26px',
  textAlign: 'center',
});
globalStyle(`${kindChoice} .ant-radio-button-wrapper::before`, { display: 'none' });
globalStyle(`${kindChoice} .ant-radio-button-wrapper-checked`, {
  border: '1px solid #ff0087 !important',
  background: '#fdc4e7 !important',
  color: '#ea006b !important',
  lineHeight: '24px',
  fontWeight: 600,
});
export const formLine = style({ display: 'flex', gap: 16, alignItems: 'center' });
export const photoField = style({ position: 'relative', flex: '0 0 64px', width: 64, height: 64 });
export const imagePlaceholder = style({ display: 'grid', placeItems: 'center', width: 64, height: 64, padding: 0, border: '1px dashed #aaa', borderRadius: '16px !important', color: '#aaa', overflow: 'hidden', fontSize: 24 });
globalStyle(`${imagePlaceholder} img`, { display: 'block', width: '100%', height: '100%', objectFit: 'cover' });
export const removePhoto = style({ position: 'absolute', top: -8, right: -8, zIndex: 1, width: 22, height: 22, padding: 0, borderRadius: '50%', background: '#fff', color: '#EA006B', boxShadow: '0 1px 5px #0003' });
export const cardTitleInput = style({ flex: 1, minWidth: 0 });
export const field = style({ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13 });
export const fieldError = style({ color: '#D9363E', fontSize: 12, lineHeight: '16px' });
export const priceLine = style({ display: 'flex', alignItems: 'center', gap: 8 });
globalStyle(`${priceLine} .ant-input`, { flex: 1, minWidth: 0 });
export const currencySelect = style({ flex: '0 0 120px', width: 120, borderRadius: 999 });
globalStyle(`${currencySelect}.ant-select .ant-select-selector`, { borderRadius: '999px !important' });
export const roundSelect = style({ width: '100%', borderRadius: 16 });
globalStyle(`${roundSelect}.ant-select .ant-select-selector`, { borderRadius: '16px !important' });
globalStyle(`${form} .ant-input`, { borderRadius: '16px !important' });
globalStyle(`${form} .ant-input-affix-wrapper`, { borderRadius: '16px !important' });
globalStyle(`${form} .ant-select-selector`, { borderRadius: '16px !important' });
export const linkCalendarButton = style({ height: 34, border: '1px solid #ff0087 !important', borderRadius: '18px !important', background: '#fff !important', color: '#ff0087 !important', fontSize: 14, fontWeight: 600 });
export const linkedEventDate = style({ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, lineHeight: '22px', color: '#242328' });
export const linkedEventDot = style({ display: 'inline-block', flex: '0 0 6px', width: 6, height: 6, borderRadius: '50%', background: '#ea006b' });
export const saveArea = style({ margin: '6px -20px 0', padding: '12px 20px 20px', borderRadius: '16px 16px 0 0', background: '#fdc4e7' });
export const save = style({ height: 40, border: 0, borderRadius: '20px !important', background: '#f0b5d5 !important', color: '#b788a3 !important', fontSize: 16, fontWeight: 700 });
globalStyle(`${save}:not(:disabled)`, { background: '#ea006b !important', color: '#fff !important' });
