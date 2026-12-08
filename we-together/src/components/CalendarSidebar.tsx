import { AppstoreOutlined, CalendarOutlined, CloseOutlined, LeftOutlined, RightOutlined, ScheduleOutlined } from '@ant-design/icons';
import { Button, Calendar, Drawer } from 'antd';
import calendarLocale from 'antd/es/calendar/locale/ru_RU';
import dayjs from 'dayjs';
import 'dayjs/locale/ru';
import { useTranslation } from 'react-i18next';
import logo from '../assets/logo.svg';
import * as styles from '../styles/components-styles/calendar-sidebar.css';

export type CalendarView = 'day' | 'week' | 'month';

type CalendarSidebarProps = {
  open: boolean;
  selectedDate: Date;
  view: CalendarView;
  onClose: () => void;
  onDateChange: (date: Date) => void;
  onViewChange: (view: CalendarView) => void;
};

const monthFormatter = new Intl.DateTimeFormat('ru-RU', { month: 'long' });

export default function CalendarSidebar({ open, selectedDate, view, onClose, onDateChange, onViewChange }: CalendarSidebarProps) {
  const { t } = useTranslation('calendar');
  const calendarValue = dayjs(selectedDate).locale('ru');

  const selectView = (nextView: CalendarView) => {
    onViewChange(nextView);
    onClose();
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      placement="left"
      size={250}
      getContainer={false}
      rootClassName={styles.sidebarRoot}
      maskClosable
      closable={false}
      aria-label={t('sidebar.title')}
    >
      <div className={styles.content}>
        <div className={styles.logoRow}>
          <img className={styles.logo} src={logo} alt={t('logoAlt')} />
          <Button type="text" icon={<CloseOutlined />} className={styles.closeButton} aria-label={t('sidebar.close')} onClick={onClose} />
        </div>

        <Calendar
          className={styles.miniCalendar}
          fullscreen={false}
          locale={calendarLocale}
          value={calendarValue}
          headerRender={({ value }) => (
            <div className={styles.monthHeader}>
              <span className={styles.monthTitle}>{monthFormatter.format(value.toDate())} {value.year()}</span>
              <div className={styles.monthActions}>
                <Button type="text" icon={<LeftOutlined />} className={styles.monthArrow} aria-label={t('sidebar.previousMonth')} onClick={() => onDateChange(value.subtract(1, 'month').toDate())} />
                <Button type="text" icon={<RightOutlined />} className={styles.monthArrow} aria-label={t('sidebar.nextMonth')} onClick={() => onDateChange(value.add(1, 'month').toDate())} />
              </div>
            </div>
          )}
          fullCellRender={(date, info) => info.type === 'date' ? (
            <span className={`${styles.dayCell}${date.isSame(calendarValue, 'day') ? ` ${styles.selectedDayCell}` : ''}`}>
              {String(date.date()).padStart(2, '0')}
            </span>
          ) : null}
          onSelect={(date, info) => {
            if (info.source === 'date') {
              onDateChange(date.toDate());
              onViewChange('month');
              onClose();
            }
          }}
        />

        <nav className={styles.viewList} aria-label={t('sidebar.views')}>
          <Button type="text" block icon={<CalendarOutlined className={styles.dayIcon} />} className={`${styles.viewButton}${view === 'day' ? ` ${styles.activeView}` : ''}`} aria-pressed={view === 'day'} onClick={() => selectView('day')}>
            {t('views.day')}
          </Button>
          <Button type="text" block icon={<ScheduleOutlined className={styles.weekIcon} />} className={`${styles.viewButton}${view === 'week' ? ` ${styles.activeView}` : ''}`} aria-pressed={view === 'week'} onClick={() => selectView('week')}>
            {t('views.week')}
          </Button>
          <Button type="text" block icon={<AppstoreOutlined className={styles.monthIcon} />} className={`${styles.viewButton}${view === 'month' ? ` ${styles.activeView}` : ''}`} aria-pressed={view === 'month'} onClick={() => selectView('month')}>
            {t('views.month')}
          </Button>
        </nav>
      </div>
    </Drawer>
  );
}
