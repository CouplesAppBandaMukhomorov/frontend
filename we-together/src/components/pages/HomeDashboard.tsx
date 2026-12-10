import { useEffect, useMemo, useState } from 'react';
import { BellOutlined, BulbFilled, CheckCircleOutlined, CopyOutlined, ExclamationCircleOutlined, HeartFilled, PlusCircleOutlined, ShareAltOutlined } from '@ant-design/icons';
import { Alert, Button, Input, Spin, notification } from 'antd';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { Temporal } from 'temporal-polyfill';
import { listCalendarEvents } from '../../api/calendar';
import { getCloudError } from '../../api/client';
import type { Couple } from '../../api/createCloud';
import { createInvitation } from '../../api/invitation';
import homeBackgroundGlow from '../../assets/home-background-glow.svg';
import homeTopGlow from '../../assets/home-top-glow.svg';
import homeSmilePink from '../../assets/home-smile-pink.svg';
import homeSmileYellow from '../../assets/home-smile-yellow.svg';
import { fromCalendarApi } from '../calendar-event-adapter';
import type { CalendarEvent } from '../calendar-event-types';
import * as styles from '../../styles/components-styles/home.css';
import Footer from '../Footer';
import Header from '../Header';
import WarningModal from '../WarningModal';

const dateFormatter = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
const timeFormatter = new Intl.DateTimeFormat('ru-RU', { hour: 'numeric', minute: '2-digit' });
const weekdayFormatter = new Intl.DateTimeFormat('ru-RU', { weekday: 'short' });

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function elapsedSince(value: string) {
  try {
    const start = Temporal.PlainDate.from(value);
    const today = Temporal.Now.plainDateISO();
    if (Temporal.PlainDate.compare(start, today) > 0) return { years: 0, months: 0, days: 0 };
    const duration = start.until(today, { largestUnit: 'years' });
    return { years: duration.years, months: duration.months, days: duration.days };
  } catch {
    return { years: 0, months: 0, days: 0 };
  }
}

function eventTime(event: CalendarEvent, allDay: string) {
  if (event.allDay) return allDay;
  const start = timeFormatter.format(event.start);
  const end = timeFormatter.format(event.end);
  return start === end ? start : `${start}–${end}`;
}

export default function HomeDashboard({ couple }: { couple: Couple }) {
  const { t } = useTranslation('cloud');
  const { t: calendarT } = useTranslation('calendar');
  const navigate = useNavigate();
  const [notificationApi, notificationContext] = notification.useNotification({ placement: 'top', top: 20 });
  const [today, setToday] = useState(() => startOfDay(new Date()));
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [eventsError, setEventsError] = useState('');
  const [eventsRetry, setEventsRetry] = useState(0);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [inviteExpiresAt, setInviteExpiresAt] = useState('');
  const [inviteLoading, setInviteLoading] = useState(false);
  const [inviteError, setInviteError] = useState('');

  const own = couple.members.find(member => member.role === couple.my_role);
  const partner = couple.members.find(member => member.role !== couple.my_role);
  const elapsed = elapsedSince(couple.together_since);
  const elapsedParts = [
    elapsed.years > 0 && t('home.years', { count: elapsed.years }),
    elapsed.months > 0 && t('home.months', { count: elapsed.months }),
    (elapsed.days > 0 || (!elapsed.years && !elapsed.months)) && t('home.days', { count: elapsed.days }),
  ].filter(Boolean);
  const nextDay = useMemo(() => new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1), [today]);

  useEffect(() => {
    const refreshToday = () => {
      const current = startOfDay(new Date());
      setToday(previous => previous.getTime() === current.getTime() ? previous : current);
    };
    const timer = window.setInterval(refreshToday, 60_000);
    document.addEventListener('visibilitychange', refreshToday);
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', refreshToday); };
  }, []);

  useEffect(() => {
    let active = true;
    const horizon = new Date(today.getFullYear() + 1, today.getMonth(), today.getDate() + 1);
    listCalendarEvents(today, horizon).then(items => {
      if (!active) return;
      setEvents(items.map(item => fromCalendarApi(item, couple)).sort((first, second) => first.start.getTime() - second.start.getTime()));
      setEventsError('');
    }).catch((error: unknown) => {
      if (active) setEventsError(getCloudError(error));
    }).finally(() => { if (active) setEventsLoading(false); });
    return () => { active = false; };
  }, [couple, today, eventsRetry]);

  const dayEvents = events.filter(event => event.start < nextDay && event.end >= today);
  const upcoming = events.find(event => event.end >= (event.allDay ? today : new Date()));
  const firstTime = dayEvents.find(event => !event.allDay);
  const lastTime = [...dayEvents].reverse().find(event => !event.allDay);
  const inviteLink = inviteCode ? `${window.location.origin}/cloud/join?code=${encodeURIComponent(inviteCode)}` : '';

  const loadInvitation = async () => {
    if (inviteLoading) return;
    setInviteLoading(true);
    setInviteError('');
    try {
      const invitation = await createInvitation();
      setInviteCode(invitation.code);
      setInviteExpiresAt(invitation.expires_at);
    } catch (error: unknown) {
      setInviteError(getCloudError(error));
    } finally {
      setInviteLoading(false);
    }
  };

  const openInvitation = () => {
    setInviteOpen(true);
    if (!inviteCode || !inviteExpiresAt || new Date(inviteExpiresAt).getTime() <= Date.now()) void loadInvitation();
  };

  const copyInvitation = async () => {
    if (!inviteLink) return;
    try {
      await navigator.clipboard.writeText(inviteLink);
      notificationApi.success({ message: t('home.linkCopied'), icon: <CheckCircleOutlined style={{ color: '#52C41A' }} />, closable: false, className: styles.homeCopyNotice, duration: 3 });
    } catch {
      notificationApi.error({ message: t('home.copyFailed'), duration: 3 });
    }
  };

  const shareInvitation = async () => {
    if (!inviteLink) return;
    if (!navigator.share) { await copyInvitation(); return; }
    try {
      await navigator.share({ url: inviteLink });
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      notificationApi.error({ message: t('home.shareFailed'), duration: 3 });
    }
  };

  return <div className={styles.homePage}>
    {notificationContext}
    <img className={styles.homeTopGlow} src={homeTopGlow} alt="" aria-hidden="true" />
    <img className={styles.homeBackgroundGlow} src={homeBackgroundGlow} alt="" aria-hidden="true" />
    <Header type="logo" rightAction={<Button type="text" className={styles.homeBellButton} icon={<BellOutlined />} aria-label={t('notifications.title')} onClick={() => navigate('/notifications')} />} />
    <main className={styles.homeContent}>
      <div className={styles.homeGreeting}>
        <h1 className={styles.homeGreetingTitle}>{partner
          ? t('home.greetingTwo', { first: own?.display_name ?? '', second: partner.display_name })
          : t('home.greetingOne', { first: own?.display_name ?? '' })}</h1>
        {!partner && <Button type="text" className={styles.homeWarningButton} icon={<ExclamationCircleOutlined />} aria-label={t('home.invitationWarning')} onClick={openInvitation} />}
      </div>
      <div className={styles.homeCounter}>
        <div className={styles.homeCounterLabel}>{t('home.togetherAlready')}</div>
        <div className={styles.homeCounterValues}>{elapsedParts.map((part, index) => <span key={index}>{part}</span>)}</div>
      </div>
      <div className={styles.homeSections}>
        <section className={styles.homeSoonSection}>
          <h2 className={styles.homeSectionTitle}>{t('home.soon')}</h2>
          {upcoming ? <div>
            <div className={styles.homeSoonTitle}>{upcoming.title}</div>
            <div className={styles.homeSoonDate}>{dateFormatter.format(upcoming.start)}</div>
          </div> : <div className={styles.homeSoonTitle}>{eventsLoading ? t('home.loadingEvents') : t('home.noUpcoming')}</div>}
        </section>
        <section className={styles.homeSection}>
          <h2 className={styles.homeSectionTitle}>{t('home.quickActions')}</h2>
          <div className={styles.homeQuickActions}>
            <Button type="text" className={styles.homeQuickAction} onClick={() => navigate('/ideas')}>
              <span className={`${styles.homeQuickIcon} ${styles.homeQuickIconBulb}`}><BulbFilled /><PlusCircleOutlined className={styles.homeQuickPlus} /></span>
              <span className={styles.homeQuickIdeaLabel}>{t('home.addIdea')}</span>
            </Button>
            <Button type="text" className={styles.homeQuickAction} onClick={() => navigate('/calendar?create=date')}>
              <span className={`${styles.homeQuickIcon} ${styles.homeQuickIconHeart}`}><HeartFilled /><PlusCircleOutlined className={styles.homeQuickPlus} /></span>
              <span>{t('home.planDate')}</span>
            </Button>
          </div>
        </section>
        <section className={styles.homeSection}>
          <h2 className={styles.homeSectionTitle}>{t('home.calendarTitle')}</h2>
          {eventsError && <Alert type="error" showIcon message={eventsError} action={<Button size="small" onClick={() => { setEventsLoading(true); setEventsRetry(value => value + 1); }}>{t('home.retry')}</Button>} />}
          <Link to="/calendar" className={styles.homeCalendarLink} aria-label={t('home.openCalendar')}>
            <div className={styles.homeCalendarDay}><span>{weekdayFormatter.format(today).replace(/^./, letter => letter.toLocaleUpperCase('ru-RU'))}</span><span className={styles.homeCalendarDayNumber}>{today.getDate()}</span></div>
            <div className={styles.homeCalendarEvents}>
              {firstTime && <div className={styles.homeCalendarTime}><span>{timeFormatter.format(firstTime.start)}</span><span className={styles.homeCalendarTimeLine} /></div>}
              {dayEvents.map(event => <div key={event.id} className={event.tone === 'blue' ? styles.homeCalendarEventBlue : event.tone === 'yellow' ? styles.homeCalendarEventYellow : styles.homeCalendarEventPink}>
                <span className={styles.homeCalendarEventTitle}>{event.title}</span>
                <span className={styles.homeCalendarEventTime}>{eventTime(event, calendarT('event.allDay'))}</span>
              </div>)}
              {!dayEvents.length && <div className={styles.homeCalendarEmpty}>{eventsLoading ? <Spin size="small" /> : t('home.noEventsToday')}</div>}
              {lastTime && <div className={styles.homeCalendarTime}><span>{timeFormatter.format(lastTime.end)}</span><span className={styles.homeCalendarTimeLine} /></div>}
            </div>
          </Link>
        </section>
      </div>
    </main>
    <Footer role={couple.my_role} displayName={own?.display_name} members={couple.members} daysTogether={couple.days_together} withNavigation />
    <WarningModal
      open={inviteOpen}
      onClose={() => setInviteOpen(false)}
      title={t('home.invitationTitle')}
      titleFirst
      className={styles.homeInviteModal}
      illustration={<div className={styles.homeInviteIllustration} aria-hidden="true"><img className={styles.homeInviteSmileYellow} src={homeSmileYellow} alt="" /><img className={styles.homeInviteSmilePink} src={homeSmilePink} alt="" /></div>}
      actions={[{ label: <><ShareAltOutlined /> {inviteError ? t('home.retryInvitation') : t('home.share')}</>, variant: 'secondary', disabled: inviteLoading || (!inviteLink && !inviteError), onClick: inviteError ? () => { void loadInvitation(); } : () => { void shareInvitation(); } }]}
    >
      <p className={styles.homeInviteDescription}>{t('home.invitationDescription')}</p>
      {inviteError && <Alert type="error" showIcon message={inviteError} />}
      <Input className={styles.homeInviteInput} size="large" value={inviteLink} readOnly placeholder={inviteLoading ? t('home.invitationLoading') : ''} suffix={<Button type="text" className={styles.homeCopyButton} icon={<CopyOutlined />} aria-label={t('home.copyLink')} disabled={!inviteLink} onClick={() => { void copyInvitation(); }} />} />
    </WarningModal>
  </div>;
}
