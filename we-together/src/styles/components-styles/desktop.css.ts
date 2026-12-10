import { globalStyle } from '@vanilla-extract/css';
import * as auth from './auth.css';
import * as background from './background.css';
import * as buttons from './button.css';
import * as calendar from './calendar-day.css';
import * as calendarEvent from './calendar-event-modal.css';
import * as calendarDetails from './calendar-event-details-modal.css';
import * as cloud from './cloud.css';
import * as common from './common.css';
import * as customList from './custom-list.css';
import * as home from './home.css';
import * as ideaDetail from './idea-detail.css';
import * as ideas from './ideas.css';
import * as ideasCards from './ideas-cards.css';
import * as notifications from './notifications.css';
import * as profile from './profile.css';
import * as questionnaire from './questionnaire.css';
import * as settings from './settings.css';
import * as warning from './warning-modal.css';

// Mobile rules stay in their component styles. These overrides apply only to desktop widths.
const desktop = '(min-width: 768px)';
const desktopStyle = (selector: string, rules: Record<string, string | number>) =>
  globalStyle(selector, { '@media': { [desktop]: rules } });

// Keep scrolling available without displaying browser scrollbars on desktop.
desktopStyle('html, body, *', { scrollbarWidth: 'none' });
desktopStyle('html::-webkit-scrollbar, body::-webkit-scrollbar, *::-webkit-scrollbar', { display: 'none' });
desktopStyle('.ant-modal-root .ant-modal-mask, .ant-drawer-mask', { background: 'rgba(0, 0, 0, .3) !important', WebkitBackdropFilter: 'blur(2px)', backdropFilter: 'blur(2px)' });

desktopStyle(`${common.header}`, { width: '100%', height: 72, paddingInline: 32 });
desktopStyle(`${common.footer}`, { display: 'none' });
desktopStyle(`${common.desktopNavigation}`, { display: 'flex', position: 'fixed', top: 10, right: 32, zIndex: 30, alignItems: 'center', gap: 32, height: 52 });
desktopStyle(`${common.desktopNavigation} ${common.spaceFooterProfileSlot}`, { width: 87, height: 52 });
desktopStyle(`${buttons.filledButton}, ${buttons.outlinedButton}`, { maxWidth: 320, alignSelf: 'center' });

// Landing, sign in and cloud setup are centered instead of spanning the monitor.
desktopStyle(`${customList.margin}`, { width: 'calc(100% - 64px)', maxWidth: 920, marginInline: 'auto' });
desktopStyle(`${customList.margin} > .buttons`, { maxWidth: 360 });
desktopStyle(`${customList.margin} > .buttons .ant-btn`, { width: '100%', maxWidth: 320 });
desktopStyle(`${auth.authPage}`, { display: 'grid', placeItems: 'center', minHeight: '100dvh' });
desktopStyle(`${auth.authPageMargin}`, { width: 'calc(100% - 48px)', maxWidth: 440, margin: '24px auto', padding: 32, boxSizing: 'border-box', borderRadius: 28, background: 'rgba(255, 255, 255, .78)', backdropFilter: 'blur(16px)', boxShadow: '0 16px 48px #5C3A4B24', border: '1px solid #FFFFFFAA' });
desktopStyle(`${auth.authPageMargin} > .ant-btn:first-child`, { alignSelf: 'flex-start', width: 48 });
desktopStyle(`${auth.authPageMargin} .ant-form-item:last-child`, { marginBottom: 0, textAlign: 'center' });
desktopStyle(`${cloud.cloudPage}`, { width: 'calc(100% - 64px)', maxWidth: 600, margin: '32px auto 104px', boxSizing: 'border-box' });
desktopStyle(`${background.page}`, { minHeight: '100dvh' });

// The home screen gets room for its three sections without making the action buttons enormous.
desktopStyle(`${home.homeContent}`, { maxWidth: 1120, padding: '32px 24px 112px', gap: 24 });
desktopStyle(`${home.homeGreeting}`, { position: 'relative', justifyContent: 'center' });
desktopStyle(`${home.homeGreetingTitle}`, { fontSize: 24, lineHeight: '32px', textAlign: 'center' });
desktopStyle(`${home.homeWarningButton}`, { position: 'absolute', right: 0 });
desktopStyle(`${home.homeCounter}`, { width: '100%', maxWidth: 520, height: 96, paddingTop: 16, marginInline: 'auto' });
desktopStyle(`${home.homeBellButton}`, { marginRight: 360 });
desktopStyle(`${home.homeSections}`, { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.35fr)', gridTemplateRows: 'auto 1fr', gap: 28, paddingTop: 0 });
desktopStyle(`${home.homeSections} > section:nth-child(3)`, { gridColumn: 2, gridRow: '1 / span 2' });
desktopStyle(`${home.homeSectionTitle}`, { fontSize: 18, lineHeight: '26px' });
desktopStyle(`${home.homeQuickActions}`, { flexDirection: 'column', maxWidth: 360 });
desktopStyle(`${home.homeQuickAction}`, { flex: '0 0 auto', width: '100%' });
desktopStyle(`${home.homeCalendarLink}`, { minHeight: 280 });

// Calendar and ideas use the available width while retaining readable line lengths.
desktopStyle(`${calendar.calendarDay}`, { maxWidth: 'none', boxShadow: 'none' });
desktopStyle(`${calendar.header}`, { width: '100%', maxWidth: 1120, boxSizing: 'border-box', marginInline: 'auto', paddingInline: 24 });
desktopStyle(`${calendar.calendar}`, { width: '100%', maxWidth: 1120, marginInline: 'auto' });
desktopStyle(`${calendar.calendar} .fc-scroller`, { scrollbarWidth: 'none' });
desktopStyle(`${calendar.calendar} .fc-scroller::-webkit-scrollbar`, { display: 'none' });
desktopStyle(`${ideas.content}`, { maxWidth: 960, padding: '24px 24px 112px' });
desktopStyle(`${ideas.list}`, { marginInline: 0, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 });
desktopStyle(`${ideas.row}`, { minHeight: 76, paddingInline: 18, background: '#fff', border: '1px solid #E8E2E5', borderRadius: 14 });
desktopStyle(`${ideasCards.content}`, { maxWidth: 960, padding: '24px 24px 112px' });
desktopStyle(`${ideasCards.grid}`, { gap: 20 });
desktopStyle(`${ideasCards.column}`, { gap: 20 });
desktopStyle(`${ideasCards.card}`, { padding: 12 });
desktopStyle(`${ideasCards.photo}`, { height: 240 });
desktopStyle(`${ideaDetail.backgroundPage}`, { display: 'block' });
desktopStyle(`${ideaDetail.page}`, { position: 'fixed', inset: 0, zIndex: 40, display: 'grid', placeItems: 'center', boxSizing: 'border-box', height: '100dvh', minHeight: 0, padding: 24, overflow: 'hidden', background: 'rgba(0, 0, 0, .3)', WebkitBackdropFilter: 'blur(2px)', backdropFilter: 'blur(2px)' });
desktopStyle(`${ideaDetail.shell}`, { width: '100%', maxWidth: 760, height: 'min(850px, calc(100dvh - 48px))', minHeight: 0, overflowY: 'auto', scrollbarWidth: 'none', borderRadius: 28 });
desktopStyle(`${ideaDetail.shell}::-webkit-scrollbar`, { display: 'none' });
desktopStyle(`${ideaDetail.panel}`, { minHeight: 'calc(100% - 64px)' });
desktopStyle(`${ideaDetail.main}`, { paddingInline: 32 });
desktopStyle(`${ideaDetail.description}, ${ideaDetail.comments}`, { paddingInline: 32 });

// Profile and forms grow beyond phone width, with controls remaining easy to scan.
desktopStyle(`${profile.profileContent}`, { maxWidth: 760, marginInline: 'auto', padding: '32px 24px 112px' });
for (const selector of [profile.profileHeader, profile.profileDetails, profile.profileDivider, profile.spaceTitle, profile.spaceDetails, profile.card]) {
  desktopStyle(`${selector}`, { maxWidth: '100%' });
}
desktopStyle(`${profile.profileConnectButton}`, { maxWidth: 320, alignSelf: 'center' });
desktopStyle(`${settings.settingsContent}`, { width: 'calc(100% - 48px)', maxWidth: 680, paddingTop: 32 });
desktopStyle(`${settings.settingsActions}`, { alignItems: 'flex-start' });
desktopStyle(`${questionnaire.questionnaireContent}`, { maxWidth: 800, padding: '32px 24px 120px' });
desktopStyle(`${questionnaire.questionnaireSaveBar}`, { width: 'min(100%, 800px)', left: '50%', transform: 'translateX(-50%)' });
desktopStyle(`${questionnaire.questionnaireSaveButton}`, { width: 'min(100%, 320px)', alignSelf: 'center' });

desktopStyle(`${notifications.notificationsContent}`, { maxWidth: 800, padding: '24px 24px 112px' });
desktopStyle(`${notifications.notificationsPage} header`, { maxWidth: 1120 });
desktopStyle(`${notifications.notificationsPage} footer`, { maxWidth: 1120 });
desktopStyle(`${notifications.outlineButton}, ${notifications.primaryButton}`, { flex: '0 0 auto', minWidth: 132, maxWidth: 240 });
desktopStyle(`${notifications.proposeLink}`, { width: 'auto' });
desktopStyle(`${notifications.notificationsContent} > .ant-btn`, { maxWidth: 240, alignSelf: 'center' });

// Bottom sheets become compact dialogs on large screens.
desktopStyle(`${warning.warningModal}.ant-modal`, { width: 'min(440px, calc(100vw - 48px)) !important', maxWidth: 'none', top: '50%', transform: 'translateY(-50%)', margin: '0 auto' });
desktopStyle(`${warning.warningModal}.ant-modal .ant-modal-container`, { position: 'relative', bottom: 'auto', left: 'auto', width: '100%', maxHeight: 'calc(100dvh - 48px)', borderRadius: 24 });
desktopStyle(`${warning.warningModalHandle}`, { display: 'none' });
desktopStyle(`${warning.warningModalActions}`, { justifyContent: 'center' });
desktopStyle(`${warning.warningModalButton}`, { flex: '0 1 190px' });
desktopStyle(`${calendarEvent.eventModal}.ant-modal`, { width: 'min(640px, calc(100vw - 48px)) !important' });
desktopStyle(`${calendarEvent.eventModal}.ant-modal .ant-modal-container`, { width: '100% !important' });
desktopStyle(`${calendarEvent.footer}`, { textAlign: 'center', borderRadius: '0 0 24px 24px' });
desktopStyle(`${calendarEvent.saveButton}`, { maxWidth: 320 });
desktopStyle(`${calendarEvent.activityButton}`, { maxWidth: 320 });
desktopStyle(`${calendarDetails.modal}.ant-modal`, { width: 'min(680px, calc(100vw - 48px)) !important' });
desktopStyle(`${calendarDetails.modalRoot} .ant-modal-wrap`, { background: 'rgba(0, 0, 0, .3)', WebkitBackdropFilter: 'blur(2px)', backdropFilter: 'blur(2px)' });
desktopStyle(`${calendarDetails.modal}.ant-modal .ant-modal-container`, { bottom: 'auto', width: '100%', height: 'min(680px, calc(100dvh - 48px))', maxHeight: 'calc(100dvh - 48px)', padding: '0 !important', background: 'transparent !important', borderRadius: 24 });
desktopStyle(`${calendarDetails.modal}.ant-modal .ant-modal-body`, { padding: '0 !important', height: '100%' });
desktopStyle(`${calendarDetails.sheet}`, { height: '100%' });
desktopStyle(`${calendarDetails.hero}`, { flexBasis: 170 });
desktopStyle(`${calendarDetails.primaryButton}, ${calendarDetails.secondaryButton}`, { flex: '0 1 180px' });
