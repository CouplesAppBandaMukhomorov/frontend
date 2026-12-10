import { globalStyle, style } from '@vanilla-extract/css';
import { page } from './background.css';
import { warningModalActions, warningModalContent, warningModalTitle } from './warning-modal.css';

const cardShadow = '0 6px 16px rgba(0,0,0,.08), 0 3px 6px -4px rgba(0,0,0,.12), 0 9px 28px 8px rgba(0,0,0,.05)';

export const homePage = style([page, { backgroundColor: '#FCFBFA' }]);
export const homeTopGlow = style({ position: 'absolute', top: 0, left: 'calc(50% - 338.5px)', pointerEvents: 'none' });
export const homeBackgroundGlow = style({ position: 'absolute', top: -163, left: 'calc(50% - 429.5px)', pointerEvents: 'none' });
export const homeContent = style({
  position: 'relative', width: '100%', maxWidth: 375, boxSizing: 'border-box',
  margin: '0 auto', padding: '8px 16px 104px', display: 'flex', flexDirection: 'column', gap: 16,
});
export const homeGreeting = style({
  minHeight: 32, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
});
export const homeGreetingTitle = style({ margin: 0, fontSize: 16, lineHeight: '24px', fontWeight: 700, overflowWrap: 'anywhere' });
export const homeWarningButton = style({ padding: 0, width: 32, height: 32, flexShrink: 0, fontSize: 24, color: '#FAAD14' });
export const homeBellButton = style({ padding: 0, width: 32, height: 32, fontSize: 24, color: '#FAAD14' });
export const homeCounter = style({
  height: 80, borderRadius: 20, background: '#fff', boxShadow: cardShadow,
  boxSizing: 'border-box', padding: '8px 20px 12px', textAlign: 'center',
});
export const homeCounterLabel = style({ fontSize: 14, lineHeight: '22px', marginTop: 4 });
export const homeCounterValues = style({
  display: 'flex', justifyContent: 'space-evenly', alignItems: 'center', gap: 8,
  marginTop: 8, fontSize: 16, lineHeight: '24px', fontWeight: 700, whiteSpace: 'nowrap',
});
export const homeSections = style({ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 14 });
export const homeSection = style({ display: 'flex', flexDirection: 'column', gap: 12, minWidth: 0 });
export const homeSoonSection = style([homeSection, { gap: 4 }]);
export const homeSectionTitle = style({ margin: 0, fontSize: 14, lineHeight: '22px', fontWeight: 700 });
export const homeSoonTitle = style({ fontSize: 14, lineHeight: '22px', overflowWrap: 'anywhere' });
export const homeSoonDate = style({ color: 'rgba(0,0,0,.45)', fontSize: 10, lineHeight: '15px', textTransform: 'uppercase' });
export const homeQuickActions = style({ display: 'flex', gap: 8, '@media': { '(max-width: 374px)': { flexDirection: 'column' } } });
export const homeQuickAction = style({
  flex: '1 1 0', display: 'flex', alignItems: 'center', gap: 12, minWidth: 0, minHeight: 68,
  border: 0, borderRadius: 16, padding: '12px 8px', boxSizing: 'border-box',
  background: '#fff', color: '#000', textAlign: 'left', fontSize: 14, lineHeight: '22px',
  whiteSpace: 'normal',
  boxShadow: '0 6px 8px rgba(0,0,0,.08), 0 3px 3px rgba(0,0,0,.12), 0 9px 14px rgba(0,0,0,.05)',
  cursor: 'pointer',
  selectors: { '&:focus-visible': { outline: '2px solid #EA006B', outlineOffset: 3 } },
});
export const homeQuickIcon = style({ position: 'relative', width: 32, height: 32, flexShrink: 0, fontSize: 32, lineHeight: '32px' });
export const homeQuickIdeaLabel = style({ minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' });
export const homeQuickIconBulb = style({ color: '#FAAD14' });
export const homeQuickIconHeart = style({ color: '#EA006B' });
export const homeQuickPlus = style({ position: 'absolute', bottom: 0, right: 0, fontSize: 12, lineHeight: '12px', background: '#fff', borderRadius: '50%' });
export const homeCalendarLink = style({
  display: 'flex', width: '100%', minWidth: 0, borderRadius: 20, background: '#fff',
  textDecoration: 'none', color: '#202021', overflow: 'hidden',
  selectors: { '&:hover': { color: '#202021' }, '&:focus-visible': { outline: '2px solid #EA006B', outlineOffset: 3 } },
});
export const homeCalendarDay = style({
  display: 'flex', flexDirection: 'column', flexShrink: 0, width: 52, boxSizing: 'border-box',
  padding: 8, fontSize: 14, lineHeight: '22px',
});
export const homeCalendarDayNumber = style({ fontSize: 16, lineHeight: '24px', fontWeight: 700 });
export const homeCalendarEvents = style({
  display: 'flex', flexDirection: 'column', gap: 7, flex: 1, minWidth: 0,
  boxSizing: 'border-box', padding: '6px 8px', maxHeight: 262, overflowY: 'auto', scrollbarWidth: 'thin',
});
export const homeCalendarTime = style({ display: 'flex', alignItems: 'center', gap: 8, minHeight: 16, color: '#75757A', fontSize: 12, lineHeight: '16px' });
export const homeCalendarTimeLine = style({ flex: 1, minWidth: 0, borderTop: '1px solid #E5E5E5' });
export const homeCalendarEvent = style({
  display: 'flex', flexDirection: 'column', justifyContent: 'center', minWidth: 0,
  boxSizing: 'border-box', padding: '4px 12px', border: '1px solid', borderRadius: 12,
});
export const homeCalendarEventPink = style([homeCalendarEvent, { background: '#FDC4E7', borderColor: '#EA006B' }]);
export const homeCalendarEventYellow = style([homeCalendarEvent, { background: '#FFF2D9', borderColor: '#FAAD14' }]);
export const homeCalendarEventBlue = style([homeCalendarEvent, { background: '#C6EDFF', borderColor: '#45C4FF' }]);
export const homeCalendarEventTitle = style({ fontSize: 12, lineHeight: '20px', overflowWrap: 'anywhere' });
export const homeCalendarEventTime = style({ color: '#444447', fontSize: 10, lineHeight: '15px' });
export const homeCalendarEmpty = style({ minHeight: 112, display: 'flex', alignItems: 'center', color: '#75757A', fontSize: 12 });

export const homeInviteModal = style({});
globalStyle(`${homeInviteModal}.ant-modal .ant-modal-container`, {
  borderRadius: '32px 32px 0 0', padding: '16px 24px 64px',
});
globalStyle(`${homeInviteModal} .${warningModalTitle}`, {
  alignSelf: 'stretch', margin: '8px 0 0', textAlign: 'center', fontSize: 16, lineHeight: '24px',
});
globalStyle(`${homeInviteModal} .${warningModalContent}`, { marginTop: 32, fontSize: 14, lineHeight: '22px' });
globalStyle(`${homeInviteModal} .${warningModalActions}`, { marginTop: 16 });
globalStyle(`${homeInviteModal} .${warningModalActions} button`, { minHeight: 36, fontSize: 14, lineHeight: '22px', fontWeight: 400 });
export const homeInviteIllustration = style({ position: 'relative', width: 161, height: 96, marginTop: 32 });
export const homeInviteSmileYellow = style({ position: 'absolute', left: 85.76, top: 20.76 });
export const homeInviteSmilePink = style({ position: 'absolute', left: 0, top: 0 });
export const homeInviteDescription = style({ margin: '0 0 16px' });
export const homeInviteInput = style({ width: '100%' });
globalStyle(`${homeInviteInput}.ant-input-affix-wrapper`, { borderRadius: 20, height: 40 });
globalStyle(`${homeInviteInput} .ant-input`, { color: '#1677FF', textDecoration: 'underline', textOverflow: 'ellipsis' });
export const homeCopyButton = style({ width: 24, height: 24, padding: 0, color: '#8C8C8C' });
export const homeCopyNotice = style({ borderRadius: 20, width: 'max-content', maxWidth: 'calc(100vw - 32px)', padding: '9px 12px', boxShadow: cardShadow });
globalStyle(`${homeCopyNotice} .ant-notification-notice-message`, { margin: 0, fontSize: 14, lineHeight: '22px' });
