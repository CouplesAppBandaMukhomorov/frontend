import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import type { CalendarRef } from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/react/timegrid';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import interactionPlugin from '@fullcalendar/react/interaction';
import classicThemePlugin from '@fullcalendar/react/themes/classic';
import ruLocale from '@fullcalendar/react/locales/ru';
import { CaretDownOutlined, MenuOutlined, PlusOutlined } from '@ant-design/icons';
import { Alert, Button, message, Spin } from 'antd';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router';
import '@fullcalendar/react/skeleton.css';
import '@fullcalendar/react/themes/classic/theme.css';
import '@fullcalendar/react/themes/classic/palette.css';
import CalendarSidebar from '../CalendarSidebar';
import CalendarEventModal from '../CalendarEventModal';
import type { EventFormDraft } from '../CalendarEventModal';
import CalendarEventDetailsModal from '../CalendarEventDetailsModal';
import WarningModal from '../WarningModal';
import type { CalendarEvent } from '../calendar-event-types';
import deleteQuestion from '../../assets/delete-question.svg';
import type { CalendarView } from '../CalendarSidebar';
import * as styles from '../../styles/components-styles/calendar-day.css';
import { getMyCouple } from '../../api/createCloud';
import type { Couple } from '../../api/createCloud';
import { createCalendarEvent, deleteCalendarEvent, getCalendarEvent, listCalendarEvents, respondToCalendarEvent, updateCalendarEvent } from '../../api/calendar';
import { getIdeasCard } from '../../api/ideas';
import { fromCalendarApi, toCalendarApi } from '../calendar-event-adapter';
import Header from '../Header';

const calendarPlugins = [classicThemePlugin, timeGridPlugin, dayGridPlugin, interactionPlugin];
const calendarViews: Record<CalendarView, string> = { day: 'timeGridDay', week: 'timeGridWeek', month: 'dayGridMonth' };
type WeekEventElement = { el: HTMLElement; harness: HTMLElement; start: number; end: number; day: string };
const eventColors = { pink: '#f9c5e7', blue: '#c6edff', yellow: '#fff1d8' };
const eventClasses = { pink: styles.pinkEvent, blue: styles.blueEvent, yellow: styles.yellowEvent };
function formatTime(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

const monthFormatter = new Intl.DateTimeFormat('ru-RU', { month: 'long' });
const weekdayFormatter = new Intl.DateTimeFormat('ru-RU', { weekday: 'short' });
const monthShortFormatter = new Intl.DateTimeFormat('ru-RU', { month: 'short' });

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function addDays(date: Date, count: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + count);
}

function weekDates(date: Date) {
  const monday = addDays(date, -((date.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
}

export default function CalendarDay() {
  const { t } = useTranslation('calendar');
  const location = useLocation();
  const navigate = useNavigate();
  const quickCreateDate = new URLSearchParams(location.search).get('create') === 'date';
  const linkedCardId = quickCreateDate ? new URLSearchParams(location.search).get('card') : null;
  const notificationEventId = new URLSearchParams(location.search).get('event');
  const linkCardId = new URLSearchParams(location.search).get('linkCard');
  const returnFolder = new URLSearchParams(location.search).get('folder') ?? 'all';
  const editEventId = new URLSearchParams(location.search).get('editEvent');
  const pickedCardId = editEventId || new URLSearchParams(location.search).has('pickActivity') ? new URLSearchParams(location.search).get('card') : null;
  const draft = (location.state as { calendarDraft?: EventFormDraft } | null)?.calendarDraft;
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(new Date()));
  const [view, setView] = useState<CalendarView>(linkCardId ? 'month' : 'day');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [eventModalOpen, setEventModalOpen] = useState(quickCreateDate && !linkedCardId);
  const [linkedCardTitle, setLinkedCardTitle] = useState('');
  const [pickedCardTitle, setPickedCardTitle] = useState('');
  const [detailOpen, setDetailOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [serverEvents, setServerEvents] = useState<CalendarEvent[]>([]);
  const [loadedRangeStart, setLoadedRangeStart] = useState<number | null>(null);
  const [eventsLoading, setEventsLoading] = useState(false);
  const [eventsError, setEventsError] = useState(false);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const [identityRetry, setIdentityRetry] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [responding, setResponding] = useState(false);
  const [eventFormVersion, setEventFormVersion] = useState(0);
  const [monthsOpen, setMonthsOpen] = useState(false);
  const [monthYears, setMonthYears] = useState(() => ({ start: new Date().getFullYear() - 2, end: new Date().getFullYear() + 2 }));
  const [couple, setCouple] = useState<Couple | null>(null);
  const todayDate = startOfDay(new Date());
  const initialScrollTime = useMemo(() => {
    const now = new Date();
    return view === 'day' && sameDay(selectedDate, now)
      ? `${formatTime(Math.max(0, now.getHours() * 60 + now.getMinutes() - 120))}:00`
      : '09:00:00';
  }, [selectedDate, view]);
  const calendarRef = useRef<HTMLDivElement>(null);
  const fullCalendarRef = useRef<CalendarRef>(null);
  const autoScrolledDay = useRef<number | null>(null);
  const monthPickerRef = useRef<HTMLElement>(null);
  const monthScrollOffset = useRef<{ width: number; left: number } | null>(null);
  const expandingMonths = useRef(false);
  const weekElements = useRef(new Map<string, WeekEventElement>());
  const layoutFrame = useRef<number | null>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const openedNotificationEventId = useRef<string | null>(null);
  const mutationVersion = useRef(0);
  const dates = useMemo(() => weekDates(selectedDate), [selectedDate]);
  useLayoutEffect(() => {
    if (!monthsOpen) return;
    const picker = monthPickerRef.current;
    const active = picker?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!picker || !active) return;
    const pickerRect = picker.getBoundingClientRect();
    const activeRect = active.getBoundingClientRect();
    picker.scrollLeft += activeRect.left - pickerRect.left - picker.clientWidth * 0.6 + activeRect.width / 2;
  }, [monthsOpen]);
  useLayoutEffect(() => {
    const picker = monthPickerRef.current;
    const previous = monthScrollOffset.current;
    if (picker && previous) picker.scrollLeft = previous.left + picker.scrollWidth - previous.width;
    monthScrollOffset.current = null;
    expandingMonths.current = false;
  }, [monthYears]);
  const extendMonthYears = (picker: HTMLElement) => {
    if (expandingMonths.current) return;
    if (picker.scrollLeft < 200) {
      expandingMonths.current = true;
      monthScrollOffset.current = { width: picker.scrollWidth, left: picker.scrollLeft };
      setMonthYears(years => ({ ...years, start: years.start - 2 }));
    } else if (picker.scrollWidth - picker.clientWidth - picker.scrollLeft < 200) {
      expandingMonths.current = true;
      setMonthYears(years => ({ ...years, end: years.end + 2 }));
    }
  };
  useEffect(() => {
    let active = true;
    getMyCouple().then(value => { if (active) setCouple(value); }).catch(() => { if (active) setEventsError(true); });
    return () => { active = false; };
  }, [identityRetry]);
  useEffect(() => {
    if (!linkedCardId) return;
    let active = true;
    getIdeasCard(linkedCardId).then(card => {
      if (!active) return;
      if (!card.is_activity || card.status !== 'active') throw new Error('card_not_schedulable');
      setLinkedCardTitle(card.title);
      setEventFormVersion(version => version + 1);
      setEventModalOpen(true);
    }).catch(() => {
      if (!active) return;
      message.error(t('errors.linkedCard'));
      navigate('/calendar', { replace: true });
    });
    return () => { active = false; };
  }, [linkedCardId, navigate, t]);
  useEffect(() => {
    if (!editEventId || !pickedCardId || !couple) return;
    let active = true;
    Promise.all([getCalendarEvent(editEventId), getIdeasCard(pickedCardId)]).then(([event, card]) => {
      if (!active) return;
      if ((event.kind !== 'date' && event.event_type !== 'shared') || !card.is_activity || card.status !== 'active') throw new Error('not_linkable');
      const next = fromCalendarApi(event, couple);
      setEditingEvent(next);
      setPickedCardTitle(card.title);
      setSelectedDate(startOfDay(next.start));
      setEventFormVersion(version => version + 1);
      setEventModalOpen(true);
    }).catch(() => { if (active) message.error(t('errors.linkedCard')); });
    return () => { active = false; };
  }, [editEventId, pickedCardId, couple, t]);
  useEffect(() => {
    if (editEventId || !pickedCardId) return;
    let active = true;
    getIdeasCard(pickedCardId).then(card => {
      if (!active) return;
      if (!card.is_activity || card.status !== 'active') throw new Error('not_linkable');
      setPickedCardTitle(card.title);
      setEditingEvent(null);
      setEventFormVersion(version => version + 1);
      setEventModalOpen(true);
    }).catch(() => { if (active) message.error(t('errors.linkedCard')); });
    return () => { active = false; };
  }, [editEventId, pickedCardId, t]);
  useEffect(() => {
    if (!notificationEventId) return;
    let active = true;
    getCalendarEvent(notificationEventId).then(event => {
      if (!active) return;
      const start = event.start.date ? new Date(`${event.start.date}T12:00:00`) : new Date(event.start.date_time ?? '');
      if (!Number.isNaN(start.getTime())) {
        setSelectedDate(startOfDay(start));
        setView('day');
      }
    }).catch(() => { if (active) setEventsError(true); });
    return () => { active = false; };
  }, [notificationEventId]);
  const changeMonth = (offset: number) => setSelectedDate(previous => new Date(previous.getFullYear(), previous.getMonth() + offset, 1));
  const openDay = (date: Date) => {
    setSelectedDate(startOfDay(date));
    setView('day');
  };
  const range = useMemo(() => {
    if (view === 'day') return [startOfDay(selectedDate), addDays(selectedDate, 1)] as const;
    if (view === 'week') {
      const start = weekDates(selectedDate)[0];
      return [start, addDays(start, 7)] as const;
    }
    const first = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
    const start = weekDates(first)[0];
    return [start, addDays(start, 42)] as const;
  }, [selectedDate, view]);
  const rangeStart = range[0].getTime();
  const rangeEnd = range[1].getTime();
  useEffect(() => {
    if (!couple) return;
    let active = true;
    queueMicrotask(() => { if (active) { setEventsLoading(true); setEventsError(false); } });
    listCalendarEvents(new Date(rangeStart), new Date(rangeEnd))
      .then(items => {
        if (!active) return;
        setServerEvents(items.map(item => fromCalendarApi(item, couple)));
        setLoadedRangeStart(rangeStart);
      })
      .catch(() => { if (active) { setServerEvents([]); setEventsError(true); } })
      .finally(() => { if (active) setEventsLoading(false); });
    return () => { active = false; };
  }, [couple, rangeStart, rangeEnd, refreshVersion]);
  useLayoutEffect(() => {
    autoScrolledDay.current = null;
  }, [rangeStart, view]);
  useLayoutEffect(() => {
    if (view !== 'day') return;
    if (loadedRangeStart !== rangeStart || autoScrolledDay.current === rangeStart) return;
    const firstEventStart = serverEvents
      .filter(event => !event.allDay && event.start.getTime() < rangeEnd && event.end.getTime() > rangeStart)
      .reduce<number | null>((earliest, event) => {
        const start = Math.max(event.start.getTime(), rangeStart);
        return earliest === null ? start : Math.min(earliest, start);
      }, null);
    if (firstEventStart !== null) {
      const start = new Date(firstEventStart);
      const minutes = Math.max(0, start.getHours() * 60 + start.getMinutes() - 60);
      fullCalendarRef.current?.getApi().scrollToTime(`${formatTime(minutes)}:00`);
    }
    autoScrolledDay.current = rangeStart;
  }, [loadedRangeStart, rangeStart, rangeEnd, serverEvents, view]);
  useEffect(() => {
    if (!couple) return;
    const refreshIfVisible = () => {
      if (document.visibilityState === 'visible') setRefreshVersion(version => version + 1);
    };
    const timer = window.setInterval(refreshIfVisible, 60_000);
    document.addEventListener('visibilitychange', refreshIfVisible);
    window.addEventListener('focus', refreshIfVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refreshIfVisible);
      window.removeEventListener('focus', refreshIfVisible);
    };
  }, [couple]);
  const calendarEvents = serverEvents;
  useEffect(() => {
    if (!notificationEventId || openedNotificationEventId.current === notificationEventId) return;
    if (serverEvents.some(event => event.id === notificationEventId)) {
      openedNotificationEventId.current = notificationEventId;
      queueMicrotask(() => {
        setSelectedEventId(notificationEventId);
        setDetailOpen(true);
      });
    }
  }, [notificationEventId, serverEvents]);
  const selectedEvent = selectedEventId ? calendarEvents.find(event => event.id === selectedEventId) ?? null : null;
  const events = useMemo(() => calendarEvents.map(event => ({
    id: event.id,
    title: event.title,
    start: event.start,
    end: event.allDay ? startOfDay(addDays(event.end, 1)) : event.end,
    allDay: event.allDay,
    color: eventColors[event.tone],
    contrastColor: '#242328',
    className: event.readOnly && view === 'month'
      ? `${styles.monthMilestone}${event.tone === 'pink' ? ` ${styles.monthMilestonePink}` : event.tone === 'yellow' ? ` ${styles.monthMilestoneYellow}` : ''}`
      : `${eventClasses[event.tone]}${event.allDay ? ` ${styles.allDayEvent}` : ''}`,
    extendedProps: { description: event.description, google: event.google, tone: event.tone, milestone: event.readOnly, duration: (event.end.getTime() - event.start.getTime()) / 60000 },
  })), [calendarEvents]);

  const layoutWeekEvents = useCallback(() => {
    layoutFrame.current = null;
    const byDay = new Map<string, WeekEventElement[]>();
    for (const event of weekElements.current.values()) {
      if (!event.harness.isConnected) continue;
      event.harness.style.setProperty('--week-start', '0px');
      event.harness.style.setProperty('--week-end', '0px');
      event.harness.style.setProperty('--week-layer', String(event.start + 1));
      const dayEvents = byDay.get(event.day) ?? [];
      dayEvents.push(event);
      byDay.set(event.day, dayEvents);
    }

    for (const dayEvents of byDay.values()) {
      dayEvents.sort((a, b) => a.start - b.start || a.end - b.end);
      const conflicts = dayEvents.map(() => new Set<number>());
      const shifted = new Set<number>();

      for (let earlier = 0; earlier < dayEvents.length; earlier += 1) {
        const first = dayEvents[earlier];
        const title = first.el.querySelector<HTMLElement>(`.${styles.eventTitle}`);
        const firstRect = first.el.getBoundingClientRect();
        const textBottom = Math.min(firstRect.bottom, title?.getBoundingClientRect().bottom ?? firstRect.top);
        for (let later = earlier + 1; later < dayEvents.length; later += 1) {
          const second = dayEvents[later];
          if (second.start >= first.end || second.end <= first.start) continue;
          const overlap = Math.min(first.end, second.end) - Math.max(first.start, second.start);
          if (overlap < 10) continue;
          if (second.el.getBoundingClientRect().top >= textBottom + 2) {
            shifted.add(later);
          } else {
            conflicts[earlier].add(later);
            conflicts[later].add(earlier);
          }
        }
      }

      const visited = new Set<number>();
      for (let index = 0; index < dayEvents.length; index += 1) {
        if (visited.has(index)) continue;
        const component: number[] = [];
        const pending = [index];
        visited.add(index);
        while (pending.length) {
          const current = pending.pop()!;
          component.push(current);
          for (const adjacent of conflicts[current]) {
            if (!visited.has(adjacent)) {
              visited.add(adjacent);
              pending.push(adjacent);
            }
          }
        }

        if (component.length === 1) {
          if (shifted.has(index)) dayEvents[index].harness.style.setProperty('--week-start', '4px');
          continue;
        }
        component.sort((a, b) => dayEvents[a].start - dayEvents[b].start || a - b);
        const laneByEvent = new Map<number, number>();
        for (const eventIndex of component) {
          let lane = 0;
          while ([...laneByEvent].some(([otherIndex, otherLane]) => otherLane === lane && conflicts[eventIndex].has(otherIndex))) lane += 1;
          laneByEvent.set(eventIndex, lane);
        }
        const laneCount = Math.max(...laneByEvent.values()) + 1;
        for (const [eventIndex, lane] of laneByEvent) {
          const harness = dayEvents[eventIndex].harness;
          harness.style.setProperty('--week-start', `${(lane / laneCount) * 100}%`);
          harness.style.setProperty('--week-end', `${((laneCount - lane - 1) / laneCount) * 100}%`);
        }
      }
    }
  }, []);

  const scheduleWeekLayout = useCallback(() => {
    if (layoutFrame.current === null) layoutFrame.current = requestAnimationFrame(layoutWeekEvents);
  }, [layoutWeekEvents]);

  useEffect(() => {
    if (view !== 'week' || !calendarRef.current) return;
    const elements = weekElements.current;
    const observer = new ResizeObserver(scheduleWeekLayout);
    observer.observe(calendarRef.current);
    return () => {
      observer.disconnect();
      if (layoutFrame.current !== null) cancelAnimationFrame(layoutFrame.current);
      layoutFrame.current = null;
      elements.clear();
    };
  }, [view, scheduleWeekLayout]);

  return (
    <main className={styles.calendarDay}>
      <Header type={linkCardId ? 'backLogo' : 'logo'} title={linkCardId ? t('event.linkCalendarEvent') : undefined} />
      <header className={styles.header}>
        <div className={styles.toolbar}>
          <div className={styles.heading}>
            <Button className={styles.menu} type="default" icon={<MenuOutlined />} aria-label={t('sidebar.open')} onClick={() => setSidebarOpen(true)} />
            <h1 className={styles.month}>
              {view === 'month' ? <Button
                type="text"
                className={styles.monthHeadingButton}
                aria-label={t(monthsOpen ? 'hideMonths' : 'showMonths')}
                aria-expanded={monthsOpen}
                onClick={() => {
                  if (!monthsOpen) setMonthYears({ start: selectedDate.getFullYear() - 2, end: selectedDate.getFullYear() + 2 });
                  setMonthsOpen(open => !open);
                }}
              >
                {monthFormatter.format(selectedDate)} {selectedDate.getFullYear()}
                <CaretDownOutlined rotate={monthsOpen ? 180 : 0} aria-hidden="true" />
              </Button> : <>{monthFormatter.format(selectedDate)} {selectedDate.getFullYear()}</>}
            </h1>
          </div>
          <div className={styles.actions}>
            <button
              className={styles.today}
              type="button"
              aria-label={t(view === 'month' ? 'goToCurrentMonth' : view === 'week' ? 'goToCurrentWeek' : 'goToToday')}
              title={t(view === 'month' ? 'currentMonth' : view === 'week' ? 'currentWeek' : 'today')}
              onClick={() => setSelectedDate(startOfDay(new Date()))}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="16" rx="2" /><path d="M8 3v4m8-4v4M4 10h16" /></svg>
            </button>
            {!linkCardId && <Button className={styles.add} icon={<PlusOutlined />} aria-label={t('event.open')} title={t('event.open')} onClick={() => { setEditingEvent(null); setEventFormVersion(version => version + 1); setEventModalOpen(true); }} />}
          </div>
        </div>
        {view === 'month' && monthsOpen && <nav
          ref={monthPickerRef}
          className={styles.monthPicker}
          aria-label={t('chooseMonth')}
          onScroll={event => extendMonthYears(event.currentTarget)}
        >
          {Array.from({ length: monthYears.end - monthYears.start + 1 }, (_, offset) => monthYears.start + offset).flatMap(year => [
            <span className={styles.monthYear} key={`year-${year}`}>{year}</span>,
            ...Array.from({ length: 12 }, (_, index) => <Button
              key={`${year}-${index}`}
              type="text"
              className={`${styles.monthOption}${year === selectedDate.getFullYear() && index === selectedDate.getMonth() ? ` ${styles.activeMonthOption}` : ''}`}
              aria-label={`${monthFormatter.format(new Date(year, index, 1))} ${year}`}
              aria-pressed={year === selectedDate.getFullYear() && index === selectedDate.getMonth()}
              onClick={() => setSelectedDate(new Date(year, index, 1))}
            >{monthShortFormatter.format(new Date(year, index, 1))}</Button>),
          ])}
        </nav>}
        {view === 'day' && <nav className={styles.dates} aria-label={t('weekdays')}>
          {dates.map(date => (
            <button
              key={date.toDateString()}
              type="button"
              className={styles.date}
              aria-label={new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', weekday: 'long' }).format(date)}
              aria-current={sameDay(date, todayDate) ? 'date' : undefined}
              aria-pressed={sameDay(date, selectedDate)}
              onClick={() => setSelectedDate(date)}
            >
              <span className={`${styles.dayNumber}${sameDay(date, todayDate) ? ` ${styles.todayDate}` : sameDay(date, selectedDate) ? ` ${styles.selectedDate}` : ''}`}>{date.getDate()}</span>
            </button>
          ))}
        </nav>}
      </header>

      {eventsError && <Alert type="error" showIcon message={t('errors.load')} action={<Button size="small" onClick={() => {
        setEventsError(false);
        if (couple) setRefreshVersion(version => version + 1);
        else setIdentityRetry(version => version + 1);
      }}>{t('errors.retry')}</Button>} />}
      <div
        ref={calendarRef}
        className={`${styles.calendar}${view === 'week' ? ` ${styles.weekCalendar}` : view === 'month' ? ` ${styles.monthCalendar}${monthsOpen ? ` ${styles.monthPickerOpenCalendar}` : ''}` : ''}`}
        aria-label={t('scheduleOn', { date: new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' }).format(selectedDate) })}
        onTouchStart={event => {
          swipeStart.current = (view === 'week' || view === 'month') && event.touches.length === 1
            ? { x: event.touches[0].clientX, y: event.touches[0].clientY }
            : null;
        }}
        onTouchEnd={event => {
          const start = swipeStart.current;
          swipeStart.current = null;
          if ((view !== 'week' && view !== 'month') || !start || event.changedTouches.length !== 1) return;
          const deltaX = event.changedTouches[0].clientX - start.x;
          const deltaY = event.changedTouches[0].clientY - start.y;
          if (Math.abs(deltaX) >= 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
            if (view === 'week') setSelectedDate(previous => addDays(previous, deltaX > 0 ? 7 : -7));
            else changeMonth(deltaX > 0 ? -1 : 1);
          }
        }}
        onTouchCancel={() => { swipeStart.current = null; }}
      >
        <FullCalendar
          ref={fullCalendarRef}
          key={`${view}-${selectedDate.toDateString()}`}
          plugins={calendarPlugins}
          locale={ruLocale}
          initialView={calendarViews[view]}
          initialDate={selectedDate}
          headerToolbar={false}
          allDaySlot={view !== 'month' && calendarEvents.some(event => event.allDay)}
          allDayHeaderContent={() => null}
          dayHeaders={view !== 'day'}
          height="100%"
          expandRows={view === 'month'}
          slotMinTime="00:00:00"
          slotMaxTime="24:00:00"
          slotDuration="01:00:00"
          slotMinHeight={60}
          slotHeaderFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
          scrollTime={initialScrollTime}
          nowIndicator
          nowIndicatorLineClass={styles.nowIndicatorLine}
          nowIndicatorDotClass={styles.nowIndicatorDot}
          nowIndicatorHeaderClass={styles.hiddenNowIndicatorHeader}
          slotEventOverlap={false}
          fixedWeekCount
          navLinks={view === 'month'}
          navLinkDayClick={openDay}
          dateClick={view === 'month' ? info => openDay(info.date) : undefined}
          eventClick={info => {
            const eventId = info.event.id;
            if (linkCardId) {
              void getCalendarEvent(eventId).then(async item => {
                if (item.kind !== 'date' && item.event_type !== 'shared') { message.error(t('errors.onlySharedLinkable')); return; }
                await updateCalendarEvent(eventId, { card_id: linkCardId, ...(item.agreement ? { version: item.agreement.version } : {}) }, item.recurring_event_id ? 'series' : undefined);
                navigate(`/ideas/${encodeURIComponent(returnFolder)}?edit=${encodeURIComponent(linkCardId)}`);
              }).catch(() => message.error(t('errors.linkEvent')));
              return;
            }
            setSelectedEventId(eventId);
            setDetailOpen(true);
            const currentMutationVersion = mutationVersion.current;
            getCalendarEvent(eventId)
              .then(item => { if (mutationVersion.current === currentMutationVersion) setServerEvents(previous => previous.map(event => event.id === eventId ? fromCalendarApi(item, couple) : event)); })
              .catch(() => message.error(t('errors.load')));
          }}
          dayMaxEvents={view === 'month' ? 4 : undefined}
          moreLinkContent={view === 'month' ? () => '...' : undefined}
          moreLinkClass={view === 'month' ? styles.monthMoreLink : undefined}
          moreLinkClick={view === 'month' ? 'popover' : undefined}
          dayCellTopContent={view === 'month' ? info => <span className={`${styles.monthDayNumber}${sameDay(info.date, todayDate) ? ` ${styles.monthToday}` : ''}`}>{info.date.getDate()}</span> : undefined}
          dayCellClass={view === 'month' ? info => info.isOther ? styles.otherMonthDay : '' : undefined}
          dayHeaderContent={view === 'month' ? info => weekdayFormatter.format(info.date) : view === 'week' ? info => (
            <span className={styles.weekDayHeader}>
              <span>{weekdayFormatter.format(info.date)}</span>
              <span>{info.date.getDate()}</span>
            </span>
          ) : undefined}
          dayHeaderClass={view === 'week' ? info => sameDay(info.date, todayDate)
            ? `${styles.selectedWeekDay} ${styles.todayWeekDay}`
            : sameDay(info.date, selectedDate) ? styles.selectedWeekDay : '' : undefined}
          events={events}
          eventDidMount={info => {
            if (info.view.type !== 'timeGridWeek' || info.event.allDay || !info.event.start || !info.event.end || !info.el.parentElement) return;
            const start = info.event.start;
            const end = info.event.end;
            const harness = info.el.parentElement;
            harness.classList.add(styles.weekEventHarness);
            weekElements.current.set(info.event.id, {
              el: info.el,
              harness,
              start: start.getHours() * 60 + start.getMinutes(),
              end: end.getHours() * 60 + end.getMinutes(),
              day: start.toDateString(),
            });
            scheduleWeekLayout();
          }}
          eventWillUnmount={info => { weekElements.current.delete(info.event.id); }}
          eventContent={info => {
            const { description, google, duration } = info.event.extendedProps;
            if (view === 'month') return <span className={info.event.extendedProps.milestone ? styles.monthMilestoneText : styles.monthEventText} style={info.event.extendedProps.milestone ? undefined : { color: { pink: '#ea006b', blue: '#006da0', yellow: '#f39800' }[info.event.extendedProps.tone as CalendarEvent['tone']] }} title={info.event.title}>
              {!info.event.extendedProps.milestone && <span className={styles.monthEventDot} style={{ backgroundColor: eventColors[info.event.extendedProps.tone as CalendarEvent['tone']] }} />}
              <span className={styles.monthEventTitle}>{info.event.title}</span>
            </span>;
            return (
              <div className={`${styles.eventContent}${view === 'week' ? ` ${styles.weekEventContent}` : ''}`}>
                <span className={styles.eventTitle}>{info.event.title}</span>
                {google && view !== 'week' && <span className={styles.google} aria-label={t('googleImported')}>G</span>}
                {view === 'day' && !info.event.allDay && duration >= 45 && <span className={styles.eventTime}>{formatTime(info.event.start!.getHours() * 60 + info.event.start!.getMinutes())}–{formatTime(info.event.end!.getHours() * 60 + info.event.end!.getMinutes())}</span>}
                {view === 'day' && !info.event.allDay && duration >= 60 && description && <span className={styles.eventDescription}>{description}</span>}
              </div>
            );
          }}
        />
        {eventsLoading && <Spin className={styles.loading} aria-label={t('loading')} />}
      </div>
      <CalendarSidebar
        open={sidebarOpen}
        selectedDate={selectedDate}
        view={view}
        onClose={() => setSidebarOpen(false)}
        onDateChange={date => setSelectedDate(startOfDay(date))}
        onViewChange={nextView => {
          if (nextView !== view) setMonthsOpen(false);
          setView(nextView);
        }}
      />
      <CalendarEventDetailsModal
        event={selectedEvent}
        members={couple?.members}
        currentUserId={couple?.members.find(member => member.role === couple.my_role)?.id}
        responding={responding}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        onEdit={() => {
          if (!selectedEvent || selectedEvent.readOnly || selectedEvent.creatorId !== couple?.members.find(member => member.role === couple.my_role)?.id) return;
          setEditingEvent(selectedEvent);
          setEventFormVersion(version => version + 1);
          setDetailOpen(false);
          setEventModalOpen(true);
        }}
        onDelete={() => {
          if (!selectedEvent || selectedEvent.readOnly || selectedEvent.creatorId !== couple?.members.find(member => member.role === couple.my_role)?.id) return;
          setDetailOpen(false);
          setDeleteOpen(true);
        }}
        onRespond={async status => {
          if (!selectedEvent || selectedEvent.agreementVersion === undefined || responding) return;
          setResponding(true);
          try {
            const updated = await respondToCalendarEvent(selectedEvent.id, status === 'accepted' ? 'confirm' : 'decline', selectedEvent.agreementVersion);
            mutationVersion.current += 1;
            setServerEvents(previous => previous.map(event => event.id === selectedEvent.id ? fromCalendarApi(updated, couple) : event));
            setRefreshVersion(version => version + 1);
          } catch {
            message.error(t('errors.save'));
            setRefreshVersion(version => version + 1);
          } finally {
            setResponding(false);
          }
        }}
      />
      <CalendarEventModal
        open={eventModalOpen}
        selectedDate={selectedDate}
        formVersion={eventFormVersion}
        role={couple?.my_role}
        members={couple?.members}
        event={editingEvent}
        initialCalendar={quickCreateDate ? 'shared' : 'mine'}
        initialTitle={linkedCardId ? linkedCardTitle : undefined}
        initialCardId={linkedCardId ?? undefined}
        pickedCardId={pickedCardId ?? undefined}
        pickedCardTitle={pickedCardTitle}
        draft={draft}
        sharedOnly={Boolean(linkedCardId)}
        onPickActivity={formDraft => navigate(editingEvent ? `/ideas?pickEvent=${encodeURIComponent(editingEvent.id)}` : '/ideas?pickActivity=1', { state: { calendarDraft: formDraft } })}
        onClose={() => { setEventModalOpen(false); if (quickCreateDate || editEventId || pickedCardId) navigate('/calendar', { replace: true, state: null }); }}
        onSave={async (event, cardId) => {
          if (editingEvent && editingEvent.creatorId !== couple?.members.find(member => member.role === couple.my_role)?.id) return;
          try {
            const payload: Omit<ReturnType<typeof toCalendarApi>, 'card_id'> & { version?: number; card_id?: string | null } = toCalendarApi(event);
            if (editingEvent && (editingEvent.cardId ?? null) !== (cardId ?? null)) payload.card_id = cardId ?? null;
            const repeatChanged = Boolean(editingEvent && event.repeat !== editingEvent.repeat);
            if (editingEvent && !repeatChanged) delete payload.recurrence;
            if (editingEvent && (event.notification === editingEvent.notification || (!editingEvent.notification && event.notification === 'default'))) delete payload.reminders;
            if (repeatChanged && event.repeat === 'none') payload.recurrence = null;
            if (editingEvent?.agreementVersion !== undefined) payload.version = editingEvent.agreementVersion;
            const saved = editingEvent
              ? await updateCalendarEvent(editingEvent.id, payload, editingEvent.recurringEventId ? repeatChanged || 'card_id' in payload ? 'series' : 'occurrence' : undefined)
              : await createCalendarEvent({ ...toCalendarApi(event), kind: event.tone === 'blue' ? 'date' : 'event', ...(cardId ? { card_id: cardId } : {}) });
            mutationVersion.current += 1;
            const next = fromCalendarApi(saved, couple);
            setServerEvents(previous => [...previous.filter(item => item.id !== (editingEvent?.id ?? next.id)), next]);
            setSelectedEventId(next.id);
            setEventModalOpen(false);
            if (quickCreateDate || editEventId || pickedCardId) navigate('/calendar', { replace: true, state: null });
            setDetailOpen(true);
            setRefreshVersion(version => version + 1);
          } catch {
            message.error(t('errors.save'));
          }
        }}
      />
      <WarningModal
        open={deleteOpen}
        onClose={() => { setDeleteOpen(false); setDetailOpen(true); }}
        title={t('details.deleteTitle')}
        image={{ src: deleteQuestion }}
        ariaLabel={t('details.deleteTitle')}
        actions={[
          { label: t('details.cancel'), variant: 'secondary', onClick: () => { setDeleteOpen(false); setDetailOpen(true); } },
          { label: t('details.deleteConfirm'), onClick: async () => {
            if (!selectedEvent || selectedEvent.readOnly || deleting || selectedEvent.creatorId !== couple?.members.find(member => member.role === couple.my_role)?.id) return;
            setDeleting(true);
            try {
              await deleteCalendarEvent(selectedEvent.id);
              mutationVersion.current += 1;
              setServerEvents(previous => previous.filter(event => event.id !== selectedEvent.id));
              setDeleteOpen(false);
              setSelectedEventId(null);
              setRefreshVersion(version => version + 1);
            } catch {
              message.error(t('errors.delete'));
            } finally {
              setDeleting(false);
            }
          } },
        ]}
      />
    </main>
  );
}
