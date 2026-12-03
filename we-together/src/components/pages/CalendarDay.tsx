import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import timeGridPlugin from '@fullcalendar/react/timegrid';
import dayGridPlugin from '@fullcalendar/react/daygrid';
import interactionPlugin from '@fullcalendar/react/interaction';
import classicThemePlugin from '@fullcalendar/react/themes/classic';
import ruLocale from '@fullcalendar/react/locales/ru';
import { CaretDownOutlined, MenuOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { useTranslation } from 'react-i18next';
import '@fullcalendar/react/skeleton.css';
import '@fullcalendar/react/themes/classic/theme.css';
import '@fullcalendar/react/themes/classic/palette.css';
import logo from '../../assets/logo.svg';
import CalendarSidebar from '../CalendarSidebar';
import CalendarEventModal from '../CalendarEventModal';
import CalendarEventDetailsModal from '../CalendarEventDetailsModal';
import WarningModal from '../WarningModal';
import type { CalendarEvent } from '../calendar-event-types';
import deleteQuestion from '../../assets/delete-question.svg';
import type { CalendarView } from '../CalendarSidebar';
import * as styles from '../../styles/components-styles/calendar-day.css';
import { getMyCouple } from '../../api/createCloud';
import type { Couple } from '../../api/createCloud';
import { getMyProfile } from '../../api/users';
import type { UserProfile } from '../../api/users';

const calendarPlugins = [classicThemePlugin, timeGridPlugin, dayGridPlugin, interactionPlugin];
const calendarViews: Record<CalendarView, string> = { day: 'timeGridDay', week: 'timeGridWeek', month: 'dayGridMonth' };
type MockEvent = { titleKey: string; start: number; end: number; tone: 'pink' | 'blue' | 'yellow'; descriptionKey?: string; google?: boolean; creatorRole?: 'creator' | 'invitee'; repeat?: string; notification?: string };
type WeekEventElement = { el: HTMLElement; harness: HTMLElement; start: number; end: number; day: string };
const eventColors = { pink: '#f9c5e7', blue: '#c6edff', yellow: '#fff1d8' };
const eventClasses = { pink: styles.pinkEvent, blue: styles.blueEvent, yellow: styles.yellowEvent };

const WEEKDAY_EVENTS: MockEvent[][] = [
  [
    { titleKey: 'breakfastTogether', start: 9 * 60, end: 9 * 60 + 40, tone: 'yellow', google: true },
    { titleKey: 'morningTasks', start: 9 * 60 + 10, end: 10 * 60 + 10, tone: 'pink' },
    { titleKey: 'call', start: 11 * 60, end: 11 * 60 + 25, tone: 'pink' },
    { titleKey: 'plansTogether', start: 12 * 60 + 30, end: 14 * 60, tone: 'yellow' },
    { titleKey: 'buyGroceries', start: 13 * 60, end: 13 * 60 + 40, tone: 'pink' },
    { titleKey: 'walk', start: 18 * 60, end: 19 * 60, tone: 'blue', descriptionKey: 'meetAtPark', creatorRole: 'invitee' },
    { titleKey: 'eveningAtHome', start: 18 * 60 + 10, end: 20 * 60, tone: 'yellow' },
  ],
  [
    { titleKey: 'tripToCenterTogether', start: 9 * 60, end: 9 * 60 + 40, tone: 'blue', descriptionKey: 'tripToCenterDetails', repeat: 'weekly', notification: '1day' },
    { titleKey: 'teachingMath', start: 10 * 60 + 15, end: 12 * 60 + 30, tone: 'pink', descriptionKey: 'teachingMathDetails', google: true },
    { titleKey: 'workMeeting', start: 10 * 60 + 30, end: 11 * 60 + 40, tone: 'yellow' },
    { titleKey: 'lunch', start: 13 * 60, end: 13 * 60 + 30, tone: 'yellow', google: true },
    { titleKey: 'pickUpParcel', start: 13 * 60 + 25, end: 13 * 60 + 50, tone: 'pink' },
    { titleKey: 'dateAtRestaurant', start: 20 * 60, end: 21 * 60, tone: 'blue', descriptionKey: 'tableForTwo' },
  ],
  [
    { titleKey: 'morningRoutine', start: 9 * 60 + 15, end: 9 * 60 + 35, tone: 'pink' },
    { titleKey: 'classAtNvk', start: 10 * 60 + 30, end: 12 * 60, tone: 'yellow' },
    { titleKey: 'lunch', start: 13 * 60, end: 13 * 60 + 40, tone: 'pink' },
    { titleKey: 'helpMom', start: 17 * 60 + 40, end: 18 * 60 + 25, tone: 'pink' },
  ],
  [
    { titleKey: 'tripToCenter', start: 9 * 60, end: 10 * 60, tone: 'blue', descriptionKey: 'getDocuments' },
    { titleKey: 'workMeeting', start: 10 * 60, end: 12 * 60 + 15, tone: 'pink' },
    { titleKey: 'walkWithSasha', start: 10 * 60 + 10, end: 11 * 60 + 30, tone: 'yellow' },
    { titleKey: 'dinner', start: 18 * 60, end: 19 * 60, tone: 'pink', descriptionKey: 'groceriesOnTheWay' },
  ],
  [
    { titleKey: 'breakfast', start: 9 * 60, end: 9 * 60 + 30, tone: 'yellow' },
    { titleKey: 'teachingMath', start: 10 * 60 + 15, end: 12 * 60 + 30, tone: 'pink', descriptionKey: 'prepareMaterials' },
    { titleKey: 'lunch', start: 13 * 60, end: 13 * 60 + 40, tone: 'yellow' },
    { titleKey: 'dateAtRestaurant', start: 20 * 60, end: 21 * 60, tone: 'blue' },
  ],
  [
    { titleKey: 'tripOutOfTown', start: 10 * 60, end: 14 * 60, tone: 'blue', descriptionKey: 'takeWaterAndCamera' },
    { titleKey: 'buyFlowers', start: 12 * 60, end: 12 * 60 + 20, tone: 'pink' },
    { titleKey: 'dinner', start: 19 * 60, end: 20 * 60, tone: 'yellow' },
  ],
  [
    { titleKey: 'lateBreakfast', start: 10 * 60, end: 11 * 60, tone: 'yellow' },
    { titleKey: 'walkInPark', start: 12 * 60, end: 13 * 60 + 30, tone: 'pink', descriptionKey: 'meetAtEntrance' },
    { titleKey: 'movie', start: 18 * 60 + 30, end: 20 * 60, tone: 'blue' },
  ],
];

function formatTime(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

function atTime(date: Date, minutes: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), Math.floor(minutes / 60), minutes % 60);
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

function eventStorageKey(coupleId: string) {
  return `we-together-calendar-demo-edits-${coupleId}`;
}

function readEventEdits(coupleId: string): Record<string, CalendarEvent | null> {
  try {
    const stored = JSON.parse(localStorage.getItem(eventStorageKey(coupleId)) ?? '{}') as Record<string, CalendarEvent | null>;
    return Object.fromEntries(Object.entries(stored).map(([id, event]) => [id, event && {
      ...event,
      start: new Date(event.start),
      end: new Date(event.end),
    }]));
  } catch {
    return {};
  }
}

export default function CalendarDay() {
  const { t } = useTranslation('calendar');
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(new Date()));
  const [view, setView] = useState<CalendarView>('day');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [eventEdits, setEventEdits] = useState<Record<string, CalendarEvent | null>>({});
  const [eventFormVersion, setEventFormVersion] = useState(0);
  const [monthsOpen, setMonthsOpen] = useState(false);
  const [monthYears, setMonthYears] = useState(() => ({ start: new Date().getFullYear() - 2, end: new Date().getFullYear() + 2 }));
  const [couple, setCouple] = useState<Couple | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const todayDate = startOfDay(new Date());
  const calendarRef = useRef<HTMLDivElement>(null);
  const monthPickerRef = useRef<HTMLElement>(null);
  const monthScrollOffset = useRef<{ width: number; left: number } | null>(null);
  const expandingMonths = useRef(false);
  const weekElements = useRef(new Map<string, WeekEventElement>());
  const layoutFrame = useRef<number | null>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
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
    getMyCouple().then(value => { if (active) { setEventEdits(readEventEdits(value.id)); setCouple(value); } }).catch(() => {});
    getMyProfile().then(value => { if (active) setProfile(value); }).catch(() => {});
    return () => { active = false; };
  }, []);
  useEffect(() => {
    if (couple) localStorage.setItem(eventStorageKey(couple.id), JSON.stringify(eventEdits));
  }, [couple, eventEdits]);
  const changeMonth = (offset: number) => setSelectedDate(previous => new Date(previous.getFullYear(), previous.getMonth() + offset, 1));
  const openDay = (date: Date) => {
    setSelectedDate(startOfDay(date));
    setView('day');
  };
  const eventDates = useMemo(() => {
    if (view === 'day') return [selectedDate];
    const first = addDays(new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1), -7);
    const last = addDays(new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0), 7);
    const days: Date[] = [];
    for (let date = first; date <= last; date = addDays(date, 1)) days.push(date);
    return days;
  }, [selectedDate, view]);
  const demoEvents = useMemo<CalendarEvent[]>(() => eventDates.flatMap(date => WEEKDAY_EVENTS[(date.getDay() + 6) % 7].map((event, index) => ({
    id: `demo-${date.getFullYear()}-${date.getMonth()}-${date.getDate()}-${index}`,
    title: t(`demoEvents.${event.titleKey}`),
    start: atTime(date, event.start),
    end: atTime(date, event.end),
    tone: event.tone,
    description: event.descriptionKey ? t(`demoEvents.${event.descriptionKey}`) : undefined,
    google: event.google,
    repeat: event.repeat,
    notification: event.notification,
    creatorRole: event.creatorRole ?? (event.tone === 'yellow' ? 'invitee' : 'creator'),
    status: event.tone === 'blue' ? 'pending' as const : undefined,
  }))), [eventDates, t]);
  const calendarEvents = useMemo<CalendarEvent[]>(() => {
    const overridden = demoEvents.flatMap(event => {
      const edit = eventEdits[event.id];
      return edit === null ? [] : [edit ?? event];
    });
    const custom = Object.values(eventEdits).filter((event): event is CalendarEvent => Boolean(event?.id.startsWith('custom-')));
    if (view !== 'month') return [...overridden, ...custom];
    const recurring = [
      { date: couple?.together_since, title: t('milestones.anniversary') },
      { date: couple?.wedding_date, title: t('milestones.wedding') },
      { date: profile?.birthday ?? profile?.birth_date ?? couple?.members.find(member => member.id === profile?.id)?.birthday ?? couple?.members.find(member => member.id === profile?.id)?.birth_date, title: t('milestones.birthday', { name: profile?.display_name ?? '' }) },
      ...((couple?.members ?? []).filter(member => member.id !== profile?.id).map(member => ({
        date: member.birthday ?? member.birth_date,
        title: t('milestones.birthday', { name: member.display_name }),
      }))),
    ];
    const years = [selectedDate.getFullYear() - 1, selectedDate.getFullYear(), selectedDate.getFullYear() + 1];
    return [...overridden, ...custom, ...recurring.flatMap((item, index) => {
      const match = item.date?.match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (!match) return [];
      return years.flatMap(year => {
        const date = new Date(year, Number(match[2]) - 1, Number(match[3]));
        if (date.getMonth() !== Number(match[2]) - 1) return [];
        return [{ id: `milestone-${index}-${year}`, title: item.title, start: date, end: new Date(year, Number(match[2]) - 1, Number(match[3]), 23, 59), allDay: true, tone: 'pink' as const, creatorRole: 'creator' as const, readOnly: true }];
      });
    })];
  }, [demoEvents, eventEdits, view, couple, profile, selectedDate, t]);
  const selectedEvent = selectedEventId ? calendarEvents.find(event => event.id === selectedEventId) ?? eventEdits[selectedEventId] ?? null : null;
  const events = useMemo(() => calendarEvents.map(event => ({
    id: event.id,
    title: event.title,
    start: event.start,
    end: event.end,
    allDay: event.allDay,
    color: eventColors[event.tone],
    contrastColor: '#242328',
    className: event.readOnly ? styles.monthMilestone : eventClasses[event.tone],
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
      <header className={styles.header}>
        <img className={styles.logo} src={logo} alt={t('logoAlt')} />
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
            <Button className={styles.add} aria-label={t('event.open')} title={t('event.open')} onClick={() => { setEditingEvent(null); setEventFormVersion(version => version + 1); setEventModalOpen(true); }}>+</Button>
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
          key={`${view}-${selectedDate.toDateString()}`}
          plugins={calendarPlugins}
          locale={ruLocale}
          initialView={calendarViews[view]}
          initialDate={selectedDate}
          headerToolbar={false}
          allDaySlot={false}
          dayHeaders={view !== 'day'}
          height="100%"
          expandRows={view === 'month'}
          slotMinTime="00:00:00"
          slotMaxTime="24:00:00"
          slotDuration="01:00:00"
          slotMinHeight={90}
          slotHeaderFormat={{ hour: '2-digit', minute: '2-digit', hour12: false }}
          scrollTime="09:00:00"
          nowIndicator
          nowIndicatorLineClass={styles.nowIndicatorLine}
          nowIndicatorDotClass={styles.nowIndicatorDot}
          nowIndicatorHeaderClass={styles.hiddenNowIndicatorHeader}
          slotEventOverlap={false}
          fixedWeekCount
          navLinks={view === 'month'}
          navLinkDayClick={openDay}
          dateClick={view === 'month' ? info => openDay(info.date) : undefined}
          eventClick={info => { setSelectedEventId(info.event.id); setDetailOpen(true); }}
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
            if (info.view.type !== 'timeGridWeek' || !info.event.start || !info.event.end || !info.el.parentElement) return;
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
            if (view === 'month') return <span className={info.event.extendedProps.milestone ? styles.monthMilestoneText : styles.monthEventText} style={info.event.extendedProps.milestone ? undefined : { color: { pink: '#ea006b', blue: '#006da0', yellow: '#f39800' }[info.event.extendedProps.tone as MockEvent['tone']] }} title={info.event.title}>
              {!info.event.extendedProps.milestone && <span className={styles.monthEventDot} style={{ backgroundColor: eventColors[info.event.extendedProps.tone as MockEvent['tone']] }} />}
              <span className={styles.monthEventTitle}>{info.event.title}</span>
            </span>;
            return (
              <div className={`${styles.eventContent}${view === 'week' ? ` ${styles.weekEventContent}` : ''}`}>
                <span className={styles.eventTitle}>{info.event.title}</span>
                {google && view !== 'week' && <span className={styles.google} aria-label={t('googleImported')}>G</span>}
                {view === 'day' && duration >= 30 && <span className={styles.eventTime}>{formatTime(info.event.start!.getHours() * 60 + info.event.start!.getMinutes())}–{formatTime(info.event.end!.getHours() * 60 + info.event.end!.getMinutes())}</span>}
                {view === 'day' && duration > 45 && description && <span className={styles.eventDescription}>{description}</span>}
              </div>
            );
          }}
        />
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
        role={couple?.my_role}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        onEdit={() => {
          if (!selectedEvent || selectedEvent.readOnly || selectedEvent.creatorRole !== (couple?.my_role ?? 'creator')) return;
          setEditingEvent(selectedEvent);
          setEventFormVersion(version => version + 1);
          setDetailOpen(false);
          setEventModalOpen(true);
        }}
        onDelete={() => {
          if (!selectedEvent || selectedEvent.readOnly || selectedEvent.creatorRole !== (couple?.my_role ?? 'creator')) return;
          setDetailOpen(false);
          setDeleteOpen(true);
        }}
        onRespond={status => {
          if (!selectedEvent || selectedEvent.tone !== 'blue' || selectedEvent.creatorRole === (couple?.my_role ?? 'creator') || selectedEvent.status !== 'pending') return;
          setEventEdits(previous => ({ ...previous, [selectedEvent.id]: { ...selectedEvent, status } }));
        }}
      />
      <CalendarEventModal
        open={eventModalOpen}
        selectedDate={selectedDate}
        formVersion={eventFormVersion}
        role={couple?.my_role}
        event={editingEvent}
        onClose={() => setEventModalOpen(false)}
        onSave={event => {
          setEventEdits(previous => ({ ...previous, [event.id]: event }));
          setSelectedEventId(event.id);
          setEventModalOpen(false);
          setDetailOpen(true);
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
          { label: t('details.deleteConfirm'), onClick: () => {
            if (selectedEvent && !selectedEvent.readOnly && selectedEvent.creatorRole === (couple?.my_role ?? 'creator')) {
              setEventEdits(previous => ({ ...previous, [selectedEvent.id]: null }));
            }
            setDeleteOpen(false);
            setSelectedEventId(null);
          } },
        ]}
      />
    </main>
  );
}
