import { useEffect, useState } from 'react';
import { BellOutlined, ReloadOutlined, UnorderedListOutlined } from '@ant-design/icons';
import { Alert, Button, DatePicker, Input, Modal, Radio, Select, Switch, TimePicker } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import 'dayjs/locale/ru';
import { useTranslation } from 'react-i18next';
import type { Couple, CoupleRole } from '../api/createCloud';
import { getIdeasCard, getIdeasFolder } from '../api/ideas';
import type { CalendarEvent } from './calendar-event-types';
import Photo from './Photo';
import { profileAvatarImage } from '../styles/components-styles/profile.css';
import { warningModal, warningModalHandle } from '../styles/components-styles/warning-modal.css';
import * as styles from '../styles/components-styles/calendar-event-modal.css';

export type EventFormDraft = {
  name: string;
  calendar: 'mine' | 'shared';
  allDay: boolean;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  repeat: string;
  notification: string;
  description: string;
};

type CalendarEventModalProps = {
  open: boolean;
  selectedDate: Date;
  formVersion: number;
  role?: CoupleRole;
  members?: Couple['members'];
  event?: CalendarEvent | null;
  initialCalendar?: 'mine' | 'shared';
  initialTitle?: string;
  initialCardId?: string;
  pickedCardId?: string;
  pickedCardTitle?: string;
  draft?: EventFormDraft;
  onPickActivity?: (draft: EventFormDraft) => void;
  sharedOnly?: boolean;
  onSave: (event: CalendarEvent, cardId?: string) => Promise<void>;
  onClose: () => void;
};

export default function CalendarEventModal({ open, selectedDate, formVersion, role, members, event, initialCalendar, initialTitle, initialCardId, pickedCardId, pickedCardTitle, draft, onPickActivity, sharedOnly, onSave, onClose }: CalendarEventModalProps) {
  const { t } = useTranslation('calendar');

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={null}
      footer={null}
      closable={false}
      width="100%"
      className={`${warningModal} ${styles.eventModal}`}
      transitionName="warning-modal-slide"
      aria-label={t(event ? 'event.editTitle' : 'event.title')}
      styles={{ mask: { backgroundColor: 'rgba(0, 0, 0, 0.3)', backdropFilter: 'blur(2px)', WebkitBackdropFilter: 'blur(2px)' } }}
    >
      <EventForm key={formVersion} selectedDate={selectedDate} role={role} members={members} event={event} initialCalendar={initialCalendar} initialTitle={initialTitle} initialCardId={initialCardId} pickedCardId={pickedCardId} pickedCardTitle={pickedCardTitle} draft={draft} onPickActivity={onPickActivity} sharedOnly={sharedOnly} onSave={onSave} />
    </Modal>
  );
}

function EventForm({ selectedDate, role, members, event, initialCalendar, initialTitle, initialCardId, pickedCardId, pickedCardTitle, draft, onPickActivity, sharedOnly, onSave }: { selectedDate: Date; role?: CoupleRole; members?: Couple['members']; event?: CalendarEvent | null; initialCalendar?: 'mine' | 'shared'; initialTitle?: string; initialCardId?: string; pickedCardId?: string; pickedCardTitle?: string; draft?: EventFormDraft; onPickActivity?: (draft: EventFormDraft) => void; sharedOnly?: boolean; onSave: (event: CalendarEvent, cardId?: string) => Promise<void> }) {
  const { t } = useTranslation('calendar');
  const [name, setName] = useState(draft?.name ?? event?.title ?? initialTitle ?? '');
  const [saving, setSaving] = useState(false);
  const [calendar, setCalendar] = useState<'mine' | 'shared'>(pickedCardId ? 'shared' : draft?.calendar ?? (event?.tone === 'blue' ? 'shared' : initialCalendar ?? 'mine'));
  const [allDay, setAllDay] = useState(draft?.allDay ?? event?.allDay ?? false);
  const [startDate, setStartDate] = useState<Dayjs>(() => dayjs(draft?.startDate ?? event?.start ?? selectedDate));
  const [endDate, setEndDate] = useState<Dayjs>(() => dayjs(draft?.endDate ?? event?.end ?? selectedDate));
  const [startTime, setStartTime] = useState<Dayjs>(() => draft?.startTime ? dayjs(draft.startTime) : dayjs(event?.start ?? selectedDate).hour(event ? event.start.getHours() : 16).minute(event ? event.start.getMinutes() : 0));
  const [endTime, setEndTime] = useState<Dayjs>(() => draft?.endTime ? dayjs(draft.endTime) : dayjs(event?.end ?? selectedDate).hour(event ? event.end.getHours() : 18).minute(event ? event.end.getMinutes() : 0));
  const [repeat, setRepeat] = useState(pickedCardId ? 'none' : draft?.repeat ?? event?.repeat ?? 'none');
  const [notification, setNotification] = useState(draft?.notification ?? event?.notification ?? 'default');
  const [description, setDescription] = useState(draft?.description ?? event?.description ?? '');
  const [linkedCardId, setLinkedCardId] = useState<string | null>(pickedCardId ?? event?.cardId ?? initialCardId ?? null);
  const [linkedCardTitle, setLinkedCardTitle] = useState(pickedCardTitle ?? (initialCardId ? initialTitle ?? '' : ''));
  const [linkedCardMeta, setLinkedCardMeta] = useState<{ author: string; authorId: string; folder: string } | null>(null);
  const authorAvatarUrl = members?.find(member => member.id === linkedCardMeta?.authorId)?.avatar_url;
  const authorInitial = Array.from(linkedCardMeta?.author.trim() ?? '')[0]?.toLocaleUpperCase('ru-RU') || '?';
  useEffect(() => {
    if (!linkedCardId) return;
    let active = true;
    getIdeasCard(linkedCardId).then(async card => {
      const folder = await getIdeasFolder(card.folder_id);
      if (active) {
        setLinkedCardTitle(card.title);
        setLinkedCardMeta({ author: card.author.display_name, authorId: card.author.id, folder: folder.title });
      }
    }).catch(() => {});
    return () => { active = false; };
  }, [linkedCardId]);
  const start = startDate.hour(allDay ? 0 : startTime.hour()).minute(allDay ? 0 : startTime.minute()).toDate();
  const end = endDate.hour(allDay ? 23 : endTime.hour()).minute(allDay ? 59 : endTime.minute()).toDate();
  const cannotClearDescription = Boolean(event?.description && !description.trim());
  const sharedRepeatUnsupported = calendar === 'shared' && repeat !== 'none';
  const canSave = name.trim().length > 0 && end.getTime() > start.getTime() && !cannotClearDescription && !sharedRepeatUnsupported && !saving;

  const pickActivity = () => onPickActivity?.({
    name, calendar, allDay,
    startDate: startDate.toISOString(), endDate: endDate.toISOString(),
    startTime: startTime.toISOString(), endTime: endTime.toISOString(),
    repeat, notification, description,
  });

  const save = async () => {
    if (!canSave) return;
    const creatorRole = event?.creatorRole ?? role ?? 'creator';
    setSaving(true);
    try { await onSave({
      id: event?.id ?? '',
      title: name.trim(), start, end, allDay,
      tone: calendar === 'shared' ? 'blue' : creatorRole === 'creator' ? 'pink' : 'yellow',
      description: description.trim(), google: event?.google, repeat, notification,
      creatorRole,
    }, linkedCardId ?? undefined); } finally { setSaving(false); }
  };

  return (
    <div className={styles.sheet}>
        <div className={styles.heading}>
          <span className={warningModalHandle} aria-hidden="true" />
          <h2>{t(event ? 'event.editTitle' : 'event.title')}</h2>
        </div>

        <div className={styles.intro}>
          <Input
            className={styles.nameInput}
            value={name}
            onChange={event => setName(event.target.value)}
            placeholder={t('event.namePlaceholder')}
            aria-label={t('event.namePlaceholder')}
            maxLength={100}
          />
          <Radio.Group
            className={`${styles.calendarChoice} ${calendar === 'shared' ? styles.sharedCalendarChoice : role === 'invitee' ? styles.inviteeCalendarChoice : ''}`}
            value={calendar}
            onChange={event => setCalendar(event.target.value)}
            optionType="button"
            buttonStyle="solid"
            options={[{ label: t('event.myCalendar'), value: 'mine', disabled: sharedOnly || Boolean(linkedCardId) }, { label: t('event.sharedCalendar'), value: 'shared' }]}
          />
        </div>

        <div className={styles.section}>
          <div className={styles.allDayRow}>
            <span>{t('event.allDay')}</span>
            <Switch checked={allDay} onChange={setAllDay} aria-label={t('event.allDay')} />
          </div>
          <div className={styles.dateRow}>
            <DatePicker className={styles.datePicker} value={startDate} onChange={date => { if (date) setStartDate(date); }} format="DD.MM.YYYY" inputReadOnly={false} allowClear={false} aria-label={t('event.startDate')} />
            {!allDay && <TimePicker className={styles.timePicker} value={startTime} onChange={time => { if (time) setStartTime(time); }} format="HH:mm" minuteStep={5} allowClear={false} aria-label={t('event.startTime')} />}
          </div>
          <div className={styles.dateRow}>
            <DatePicker className={styles.datePicker} value={endDate} onChange={date => { if (date) setEndDate(date); }} format="DD.MM.YYYY" inputReadOnly={false} allowClear={false} aria-label={t('event.endDate')} />
            {!allDay && <TimePicker className={styles.timePicker} value={endTime} onChange={time => { if (time) setEndTime(time); }} format="HH:mm" minuteStep={5} allowClear={false} aria-label={t('event.endTime')} />}
          </div>
          <div className={styles.selectRow}>
            <ReloadOutlined className={styles.rowIcon} aria-hidden="true" />
            <Select
              className={styles.select}
              value={repeat}
              onChange={setRepeat}
              options={['none', 'daily', 'weekly', 'monthly', 'yearly'].map(value => ({ value, label: t(`event.repeat.${value}`) }))}
              aria-label={t('event.repeatLabel')}
            />
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.selectRow}>
            <UnorderedListOutlined className={styles.rowIcon} aria-hidden="true" />
            <Input.TextArea
              className={styles.description}
              value={description}
              onChange={event => setDescription(event.target.value)}
              placeholder={t('event.descriptionPlaceholder')}
              aria-label={t('event.descriptionPlaceholder')}
              autoSize={{ minRows: 2, maxRows: 5 }}
            />
          </div>
        </div>

        <div className={styles.section}>
          <div className={styles.selectRow}>
            <BellOutlined className={styles.rowIcon} aria-hidden="true" />
            <Select
              className={styles.select}
              value={notification}
              onChange={setNotification}
              options={['default', 'none', '10min', '30min', '1hour', '1day', '1week'].map(value => ({ value, label: t(`event.notification.${value}`) }))}
              aria-label={t('event.notificationPlaceholder')}
            />
          </div>
        </div>

        <div className={styles.activitySection}>
          {linkedCardId ? <div className={styles.linkedActivity}>
            <strong className={styles.linkedActivityTitle}>{linkedCardTitle}</strong>
            {linkedCardMeta && <div className={styles.linkedActivityMeta}>
              <span className={styles.linkedActivityAvatar} aria-hidden="true">{authorAvatarUrl ? <Photo url={authorAvatarUrl} className={profileAvatarImage} fallback={authorInitial} /> : authorInitial}</span>
              <span>{t('event.linkedActivityMeta', linkedCardMeta)}</span>
            </div>}
            <Button className={styles.activityButton} onClick={() => { setLinkedCardId(null); setLinkedCardTitle(''); setLinkedCardMeta(null); }} block>{t('event.unlinkActivity')}</Button>
          </div> : <Button className={styles.activityButton} disabled={Boolean(event && (event.readOnly || event.tone !== 'blue'))} onClick={pickActivity} block>{t('event.linkActivity')}</Button>}
        </div>
        {cannotClearDescription && <Alert type="warning" showIcon message={t('errors.descriptionRequired')} />}
        {sharedRepeatUnsupported && <Alert type="warning" showIcon message={t('errors.sharedRepeatUnsupported')} />}
        <div className={styles.footer}>
          <Button className={styles.saveButton} disabled={!canSave} loading={saving} onClick={save} block>{t('event.save')}</Button>
        </div>
    </div>
  );
}
