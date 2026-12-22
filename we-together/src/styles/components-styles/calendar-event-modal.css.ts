import { globalStyle, style } from '@vanilla-extract/css';

export const eventModal = style({
  width: '100%',
  maxWidth: '100vw',
});

globalStyle(`${eventModal}.ant-modal .ant-modal-container`, {
  width: '100% !important',
  padding: 0,
  background: '#fff',
});

export const sheet = style({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  color: '#242328',
  fontFamily: "'SF Pro Text', 'SF Pro', Arial, sans-serif",
  fontSize: 14,
  lineHeight: '20px',
});

export const heading = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 12,
  padding: '16px 24px 12px',
});
globalStyle(`${heading} h2`, {
  margin: 0,
  fontSize: 16,
  lineHeight: '24px',
  fontWeight: 700,
});

export const intro = style({
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
  padding: '4px 24px 16px',
});

export const nameInput = style({
  height: 32,
  padding: '0 10px',
  border: 0,
  borderBottom: '2px solid #d9d9d9',
  borderRadius: 0,
  boxShadow: 'none !important',
  fontSize: 16,
  fontWeight: 600,
});
globalStyle(`${nameInput}::placeholder`, { color: '#bfbfbf' });
globalStyle(`${nameInput}:focus, ${nameInput}:hover`, { borderBottomColor: '#ff0087' });

export const calendarChoice = style({
  display: 'flex',
  width: '100%',
  height: 30,
  padding: 2,
  borderRadius: 18,
  background: '#f5f5f5',
});
globalStyle(`${calendarChoice} .ant-radio-button-wrapper`, {
  flex: '1 1 0',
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
globalStyle(`${calendarChoice} .ant-radio-button-wrapper::before`, { display: 'none' });
globalStyle(`${calendarChoice} .ant-radio-button-wrapper-checked`, {
  border: '1px solid #ff0087 !important',
  background: '#fdc4e7 !important',
  color: '#ea006b !important',
  lineHeight: '24px',
  fontWeight: 600,
});
export const sharedCalendarChoice = style({});
globalStyle(`${sharedCalendarChoice} .ant-radio-button-wrapper-checked`, {
  borderColor: '#006da0 !important',
  background: '#c6edff !important',
  color: '#006da0 !important',
});
export const inviteeCalendarChoice = style({});
globalStyle(`${inviteeCalendarChoice} .ant-radio-button-wrapper-checked`, {
  borderColor: '#faad14 !important',
  background: '#fff2d9 !important',
  color: '#faad14 !important',
  fontWeight: 700,
});

export const section = style({
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  padding: '16px 24px',
  borderTop: '1px solid #ffb4db',
});

export const allDayRow = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  minHeight: 28,
  marginBottom: 2,
});
globalStyle(`${allDayRow} .ant-switch`, { minWidth: 44, height: 22, background: '#bfbfbf' });
globalStyle(`${allDayRow} .ant-switch.ant-switch-checked`, { background: '#ff0087' });

export const dateRow = style({
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  width: '100%',
  minHeight: 32,
});

export const datePicker = style({
  flex: '1 1 0',
  minWidth: 0,
  padding: 0,
  border: 0,
  boxShadow: 'none !important',
  fontSize: 14,
});
globalStyle(`${datePicker} .ant-picker-suffix`, { display: 'none' });
globalStyle(`${datePicker} input`, { fontSize: 14 });

export const timePicker = style({
  flex: '0 0 56px',
  width: 56,
  minWidth: 0,
  padding: 0,
  border: 0,
  boxShadow: 'none !important',
});
globalStyle(`${timePicker} .ant-picker-suffix`, { display: 'none' });
globalStyle(`${timePicker} input`, { fontSize: 14, textAlign: 'right' });

export const selectRow = style({
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  width: '100%',
  minHeight: 36,
});

export const rowIcon = style({
  flex: '0 0 19px',
  width: 19,
  color: '#ff0087',
  fontSize: 17,
  textAlign: 'center',
});

export const select = style({
  flex: 1,
  minWidth: 0,
});
globalStyle(`${select} .ant-select-selector`, {
  height: '32px !important',
  border: '0 !important',
  borderRadius: '18px !important',
  background: '#f5f5f5 !important',
  boxShadow: 'none !important',
});
globalStyle(`${select} .ant-select-selection-item, ${select} .ant-select-selection-placeholder`, {
  lineHeight: '30px !important',
  fontSize: 14,
});
globalStyle(`${select} .ant-select-selection-placeholder`, { color: '#bfbfbf' });
globalStyle(`${select} .ant-select-arrow`, { color: '#bfbfbf' });

export const description = style({
  flex: 1,
  minWidth: 0,
  minHeight: 52,
  padding: '8px 10px',
  border: '1px solid #d9d9d9',
  borderRadius: 16,
  boxShadow: 'none !important',
  fontSize: 14,
  resize: 'none',
});
globalStyle(`${description}::placeholder`, { color: '#bfbfbf' });
globalStyle(`${description}:focus, ${description}:hover`, { borderColor: '#ff0087' });

export const activitySection = style({
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
  padding: '20px 24px',
  borderTop: '1px solid #ffb4db',
});
export const activityButton = style({
  height: 34,
  border: '1px solid #ff0087 !important',
  borderRadius: '18px !important',
  background: '#fff !important',
  color: '#ff0087 !important',
  fontSize: 14,
});
export const activitySelect = style({ width: '100%' });
globalStyle(`${activitySelect}.ant-select .ant-select-selector`, { borderRadius: '18px !important' });
export const linkedActivity = style({
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
  color: '#242328',
});
export const linkedActivityTitle = style({ marginLeft: 31, fontSize: 14, lineHeight: '20px', fontWeight: 700, overflowWrap: 'anywhere' });
export const linkedActivityMeta = style({ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, lineHeight: '20px' });
export const linkedActivityAvatar = style({ display: 'inline-grid', placeItems: 'center', flex: '0 0 23px', width: 23, height: 23, borderRadius: '50%', overflow: 'hidden', background: '#ea006b', color: '#fff', fontSize: 11, fontWeight: 700 });

export const footer = style({
  padding: '12px 24px 20px',
  borderRadius: '16px 16px 0 0',
  background: '#fdc4e7',
});
export const saveButton = style({
  height: 40,
  border: 0,
  borderRadius: '20px !important',
  background: '#f0b5d5 !important',
  color: '#b788a3 !important',
  fontSize: 16,
  fontWeight: 700,
});
globalStyle(`${saveButton}:not(:disabled)`, { background: '#ea006b !important', color: '#fff !important' });
