import { globalStyle, style } from '@vanilla-extract/css';

export const calendarDay = style({
  position: 'relative',
  zIndex: 1,
  display: 'flex',
  flexDirection: 'column',
  height: '100dvh',
  minHeight: 420,
  maxWidth: 720,
  width: '100%',
  minWidth: 0,
  boxSizing: 'border-box',
  overflow: 'hidden',
  margin: '0 auto',
  background: '#fcfbfa',
  color: '#242328',
  fontFamily: "'SF Pro Text', 'SF Pro', Arial, sans-serif",
});

export const header = style({
  flex: 'none',
  padding: '14px 8px 0',
  background: '#fcfbfa',
});

export const logo = style({
  display: 'block',
  width: 116,
  height: 38,
  margin: '0 0 7px 8px',
  objectFit: 'contain',
  objectPosition: 'left center',
});

export const toolbar = style({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 12,
  minHeight: 42,
  padding: 0,
});

export const month = style({
  margin: 0,
  fontSize: 18,
  fontWeight: 600,
  lineHeight: '24px',
  textTransform: 'capitalize',
});

export const heading = style({ display: 'flex', alignItems: 'center', gap: 8 });

export const menu = style({
  display: 'grid',
  flex: 'none',
  placeItems: 'center',
  width: 32,
  height: 32,
  padding: 0,
  border: '1px solid #006da0 !important',
  borderRadius: 12,
  background: '#c6edff !important',
  color: '#006da0 !important',
});
export const monthHeadingButton = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  gap: 8,
  minHeight: 32,
  height: 'auto',
  padding: '0 !important',
  background: 'transparent !important',
  boxShadow: 'none !important',
  color: '#242328 !important',
  fontSize: 'inherit',
  fontWeight: 'inherit',
  lineHeight: 'inherit',
  textTransform: 'inherit',
  whiteSpace: 'nowrap',
  selectors: {
    '&:focus-visible': { outline: '2px solid #006da0', outlineOffset: 2 },
  },
});
globalStyle(`${monthHeadingButton} .anticon`, { fontSize: 12 });
export const monthPicker = style({
  display: 'flex',
  gap: 8,
  overflowX: 'auto',
  scrollbarWidth: 'none',
  padding: '8px 0 10px',
});
globalStyle(`${monthPicker}::-webkit-scrollbar`, { display: 'none' });
export const monthYear = style({
  display: 'grid',
  flex: '0 0 auto',
  placeItems: 'center',
  height: 32,
  padding: '0 4px',
  color: '#202021',
  fontSize: 13,
  fontWeight: 600,
});
export const monthOption = style({
  flex: '0 0 45px',
  width: 45,
  minWidth: 45,
  height: 32,
  padding: '0 !important',
  borderRadius: '12px !important',
  background: '#c6edff !important',
  color: '#202021 !important',
  textTransform: 'lowercase',
});
export const activeMonthOption = style({
  background: '#006da0 !important',
  color: '#fff !important',
});
globalStyle(`${menu} .anticon`, { fontSize: 16 });

export const actions = style({ display: 'flex', alignItems: 'center', gap: 8 });
globalStyle(`${actions} button`, {
  display: 'grid',
  placeItems: 'center',
  width: 33,
  height: 33,
  padding: 0,
  borderRadius: 12,
  cursor: 'pointer',
});
globalStyle(`${actions} button:focus-visible`, {
  outline: '2px solid #006da0',
  outlineOffset: 2,
});

export const today = style({
  border: '1px solid #ff9a00',
  background: '#fff3da',
  color: '#ff9a00',
});
globalStyle(`${today} svg`, {
  width: 17,
  height: 17,
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
});

export const add = style({
  display: 'flex !important',
  alignItems: 'center',
  justifyContent: 'center',
  border: '1px solid #ff0087',
  background: '#ffe0f0',
  color: '#ff0087',
  selectors: { '&:disabled': { cursor: 'default', opacity: 0.7 } },
});
globalStyle(`${add} .anticon`, { fontSize: 17 });
globalStyle(`${add} .anticon svg`, { width: 17, height: 17 });

export const dates = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
  gap: 2,
  height: 52,
  alignItems: 'center',
  borderBottom: '1px solid #e8e4e2',
});

export const date = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 3,
  minWidth: 0,
  height: 43,
  border: 0,
  borderRadius: 8,
  background: 'transparent',
  color: 'inherit',
  cursor: 'pointer',
  selectors: {
    '&:focus-visible': { outline: '2px solid #006da0', outlineOffset: 2 },
  },
});

export const selectedDate = style({ background: 'rgba(0, 0, 0, 0.06)', fontWeight: 600 });
export const todayDate = style({ background: '#fdc4e7', color: '#7b0038' });
export const dayNumber = style({
  display: 'grid',
  placeItems: 'center',
  width: 28,
  height: 28,
  borderRadius: 8,
  fontSize: 13,
  fontWeight: 500,
});

export const calendar = style({
  position: 'relative',
  flex: 1,
  minHeight: 0,
  minWidth: 0,
  paddingBottom: 64,
  vars: {
    '--fc-classic-today': 'transparent',
    '--fc-classic-background': '#fcfbfa',
    '--fc-classic-now': '#7b0038',
  },
});
export const loading = style({
  position: 'absolute',
  top: 16,
  right: 16,
  zIndex: 2,
});
export const nowIndicatorLine = style({
  insetInlineStart: '3px !important',
  borderTop: '3px solid #7b0038 !important',
  transform: 'translateY(-1.5px)',
});
export const nowIndicatorDot = style({
  width: 7,
  height: 7,
  borderRadius: '50%',
  background: '#7b0038',
  transform: 'translateY(-3.5px)',
});
export const hiddenNowIndicatorHeader = style({ display: 'none' });
globalStyle(`${calendar} :has(> ${nowIndicatorLine})`, { zIndex: '2000 !important' });
export const weekCalendar = style({
  background: '#fff',
  touchAction: 'pan-y',
  vars: { '--fc-classic-background': '#fff' },
});
export const monthCalendar = style({
  background: '#fff',
  touchAction: 'pan-y',
  overflow: 'hidden',
  vars: { '--fc-classic-background': '#fff' },
});
export const monthPickerOpenCalendar = style({});
globalStyle(`${monthCalendar} > div`, { height: '100%', minHeight: 0 });
globalStyle(`${monthCalendar} [role="rowgroup"]:has([role="cell"][data-date])`, { minHeight: 0 });
globalStyle(`${monthCalendar} [role="rowgroup"]:has([role="cell"][data-date]) > [role="row"]`, { minHeight: 0 });
globalStyle(`${monthCalendar} [role="columnheader"]`, {
  height: 30,
  border: '0 !important',
  background: '#fcfbfa',
  color: '#333',
  fontSize: 11,
  fontWeight: 500,
  textTransform: 'lowercase',
});
globalStyle(`${monthCalendar} [role="cell"][data-date]`, {
  minWidth: 0,
  overflow: 'hidden',
  borderColor: '#dadce0',
  cursor: 'pointer',
});
globalStyle(`${monthCalendar} [role="cell"][data-date] > [role="presentation"]`, {
  display: 'flex',
  justifyContent: 'center',
  minHeight: 25,
});
globalStyle(`${monthPickerOpenCalendar} [role="cell"][data-date] > [role="presentation"]`, {
  minHeight: 19,
  paddingBlock: '0 !important',
});
globalStyle(`${monthCalendar} [role="cell"][data-date] [role="link"]`, {
  display: 'flex !important',
  justifyContent: 'center !important',
  width: '100%',
});
globalStyle(`${monthPickerOpenCalendar} [role="cell"][data-date] [role="link"]`, { paddingBlock: '0 !important' });
globalStyle(`${monthCalendar} [role="cell"][data-date] a`, { color: '#333', textDecoration: 'none' });
export const monthDayNumber = style({
  display: 'grid',
  placeItems: 'center',
  width: 22,
  height: 22,
  margin: '2px auto 1px',
  borderRadius: 6,
  fontSize: 12,
  color: '#333',
});
globalStyle(`${monthPickerOpenCalendar} ${monthDayNumber}`, { height: 18, margin: '1px auto 0' });
export const monthToday = style({ background: '#fdc4e7', color: '#7b0038' });
export const otherMonthDay = style({ color: 'var(--colorTextTertiary, #00000073)' });
globalStyle(`${otherMonthDay} ${monthDayNumber}`, { color: 'var(--colorTextTertiary, #00000073)' });
export const monthEventText = style({
  display: 'flex',
  alignItems: 'center',
  gap: 2,
  overflow: 'hidden',
  width: '100%',
  minWidth: 0,
  fontSize: 10,
  lineHeight: '13px',
});
export const monthEventDot = style({ flex: '0 0 5px', width: 5, height: 5, borderRadius: '50%' });
export const monthEventTitle = style({ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' });
export const monthMoreLink = style({
  display: 'block',
  height: 14,
  margin: '0 !important',
  padding: '0 2px !important',
  border: '0 !important',
  background: 'transparent !important',
  boxShadow: 'none !important',
  color: '#202021 !important',
  fontSize: 12,
  fontWeight: 700,
  lineHeight: '14px',
});
export const monthMilestone = style({
  border: '0 !important', borderRadius: '2px !important',
  vars: { '--milestone-bg': '#c6edff', '--milestone-accent': '#45c4ff', '--milestone-text': '#006da0' },
});
export const monthMilestonePink = style({
  vars: { '--milestone-bg': '#fdc4e7', '--milestone-accent': '#ea006b', '--milestone-text': '#a6004d' },
});
export const monthMilestoneYellow = style({
  vars: { '--milestone-bg': '#fff2d9', '--milestone-accent': '#faad14', '--milestone-text': '#aa6900' },
});
export const monthMilestoneText = style({
  display: 'block',
  width: '100%',
  overflow: 'hidden',
  borderLeft: '4px solid var(--milestone-accent)',
  paddingLeft: 2,
  color: 'var(--milestone-text)',
  fontSize: 9,
  lineHeight: '13px',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
});
globalStyle(`${monthCalendar} [role="listitem"]`, { minWidth: 0, overflow: 'hidden', border: '0 !important', background: 'transparent !important' });
globalStyle(`${monthCalendar} [role="listitem"] > *`, { minWidth: 0, overflow: 'hidden', padding: '0 !important' });
globalStyle(`${monthCalendar} [role="listitem"] > * > *`, { padding: '0 !important' });
globalStyle(`${monthCalendar} [role="listitem"]:has(${monthMilestoneText})`, { background: 'var(--milestone-bg) !important' });
globalStyle(`${monthCalendar} [role="listitem"]:has(${monthEventText})`, { height: '14px !important', margin: '0 !important' });
export const weekDayHeader = style({
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 2,
  minHeight: 48,
  borderRadius: 8,
  fontSize: 10,
  fontWeight: 400,
  lineHeight: '15px',
});
export const selectedWeekDay = style({
  position: 'relative',
  isolation: 'isolate',
  vars: { '--week-day-highlight': 'rgba(0, 0, 0, 0.06)' },
  selectors: {
    '&::before': {
      position: 'absolute',
      zIndex: 0,
      inset: '2px 3px',
      borderRadius: 8,
      background: 'var(--week-day-highlight)',
      content: '""',
    },
  },
});
export const todayWeekDay = style({
  color: '#7b0038',
  vars: { '--week-day-highlight': '#fdc4e7' },
});
globalStyle(`${weekDayHeader} span:last-child`, { fontSize: 12, fontWeight: 500 });
globalStyle(`${weekCalendar} ${weekDayHeader}`, { width: '100%' });
globalStyle(`${weekCalendar} [role="columnheader"][data-date]`, { border: 0, background: '#fcfbfa' });
globalStyle(`${weekCalendar} :has(> div > [role="columnheader"][data-date]) > div:first-child`, { border: 0, background: '#fcfbfa' });
globalStyle(`${weekCalendar} :has(> div > [role="columnheader"][data-date]) > div:nth-child(2)`, { borderInlineEnd: 0 });
globalStyle(`${selectedWeekDay} ${weekDayHeader}`, { position: 'relative', zIndex: 1 });
globalStyle(`${weekCalendar} *::-webkit-scrollbar`, { display: 'none' });
globalStyle(`${weekCalendar} *`, { scrollbarWidth: 'none' });
export const weekEventHarness = style({
  insetInlineStart: 'var(--week-start, 0px) !important',
  insetInlineEnd: 'var(--week-end, 0px) !important',
  zIndex: 'var(--week-layer, 1) !important',
});
globalStyle(`${calendar} > div`, {
  width: '100%',
  height: '100%',
  fontFamily: 'inherit',
  fontSize: 12,
});

export const pinkEvent = style({
  border: '1px solid #ff0087 !important',
  background: '#f9c5e7 !important',
  color: '#242328 !important',
  borderRadius: '12px !important',
});

export const blueEvent = style({
  border: '1px solid #38b8ff !important',
  background: '#c6edff !important',
  color: '#242328 !important',
  borderRadius: '12px !important',
});

export const yellowEvent = style({
  border: '1px solid #ff9a00 !important',
  background: '#fff1d8 !important',
  color: '#242328 !important',
  borderRadius: '12px !important',
});

export const allDayEvent = style({
  height: '22px !important',
  minHeight: '22px !important',
  margin: '1px 3px !important',
  borderRadius: '4px !important',
});

export const eventContent = style({
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  height: '100%',
  overflow: 'hidden',
  padding: '4px 13px 3px 6px',
  fontSize: 12,
  lineHeight: '15px',
});

export const weekEventContent = style({
  gap: 0,
  padding: '2px 2px 1px',
  fontSize: 10,
  lineHeight: '11px',
});
globalStyle(`${weekCalendar} ${pinkEvent}`, { border: '0 !important', borderRadius: '3px !important', background: '#fdc4e7 !important' });
globalStyle(`${weekCalendar} ${blueEvent}`, { border: '0 !important', borderRadius: '3px !important', background: '#c6edff !important' });
globalStyle(`${weekCalendar} ${yellowEvent}`, { border: '0 !important', borderRadius: '3px !important', background: '#fff2d9 !important' });
for (const eventClass of [pinkEvent, blueEvent, yellowEvent]) {
  globalStyle(`${monthCalendar} ${eventClass}`, {
    display: 'block !important',
    height: '14px !important',
    minHeight: '14px !important',
    margin: '0 !important',
    padding: '0 !important',
    border: '0 !important',
    borderRadius: '0 !important',
    background: 'transparent !important',
    boxShadow: 'none !important',
  });
  globalStyle(`${monthCalendar} ${eventClass} > *`, { height: '14px', minHeight: 0, padding: '0 !important' });
  globalStyle(`${monthCalendar} ${eventClass} > :first-child:not(:last-child)`, { display: 'none !important' });
}

export const eventTitle = style({
  display: '-webkit-box',
  overflow: 'hidden',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 2,
});
globalStyle(`${allDayEvent} ${eventTitle}`, { WebkitLineClamp: 1, whiteSpace: 'nowrap' });
globalStyle(`${weekEventContent} ${eventTitle}`, {
  display: 'block',
  overflow: 'visible',
  WebkitLineClamp: 'unset',
  overflowWrap: 'anywhere',
});

export const eventTime = style({ color: '#474149', fontSize: 11, whiteSpace: 'nowrap' });

export const eventDescription = style({
  display: '-webkit-box',
  overflow: 'hidden',
  marginTop: 5,
  fontSize: 11,
  fontStyle: 'italic',
  lineHeight: '17px',
  WebkitBoxOrient: 'vertical',
  WebkitLineClamp: 2,
});

export const google = style({
  position: 'absolute',
  top: 5,
  right: 7,
  color: '#f5007b',
  fontSize: 11,
  fontWeight: 700,
});
globalStyle(`${yellowEvent} ${google}`, { color: '#f39800' });
globalStyle(`${weekEventContent} ${google}`, { top: 1, right: 2, fontSize: 7 });
