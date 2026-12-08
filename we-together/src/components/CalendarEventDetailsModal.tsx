import { ArrowLeftOutlined, BellOutlined, DeleteOutlined, EditOutlined, InfoCircleOutlined, MoreOutlined, UnorderedListOutlined } from '@ant-design/icons';
import { Button, Dropdown, Modal } from 'antd';
import { useTranslation } from 'react-i18next';
import type { CoupleRole } from '../api/createCloud';
import { warningModal } from '../styles/components-styles/warning-modal.css';
import * as styles from '../styles/components-styles/calendar-event-details-modal.css';
import type { CalendarEvent } from './calendar-event-types';

type Props = {
  event: CalendarEvent | null;
  role?: CoupleRole;
  open: boolean;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onRespond: (status: 'accepted' | 'rejected') => void;
  responding?: boolean;
};

const dateFormatter = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' });
const weekdayFormatter = new Intl.DateTimeFormat('ru-RU', { weekday: 'short' });
const timeFormatter = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' });

export default function CalendarEventDetailsModal({ event, role, open, onClose, onEdit, onDelete, onRespond, responding = false }: Props) {
  const { t } = useTranslation('calendar');
  if (!event) return null;
  const isShared = event.tone === 'blue';
  const isOwner = !event.readOnly && (event.creatorRole ? role === event.creatorRole : !isShared);
  const canEdit = !event.readOnly && (isOwner || (isShared && event.agreementVersion === undefined));
  const canRespond = isShared && Boolean(event.creatorRole) && !isOwner && event.status === 'pending' && event.agreementVersion !== undefined;
  const startDate = dateFormatter.format(event.start);
  const endDate = dateFormatter.format(event.end);
  const when = event.allDay
    ? startDate === endDate ? startDate : `${startDate} – ${endDate}`
    : `${startDate}  •  ${weekdayFormatter.format(event.start)}  •  ${timeFormatter.format(event.start)}—${timeFormatter.format(event.end)}`;

  return <Modal
    open={open}
    onCancel={onClose}
    title={null}
    footer={null}
    closable={false}
    width="100vw"
    getContainer={() => document.getElementById('calendar-page') ?? document.body}
    mask={false}
    zIndex={10}
    className={`${warningModal} ${styles.modal}`}
    transitionName="warning-modal-slide"
    aria-label={event.title}
  >
    <div className={`${styles.sheet} ${event.status === 'rejected' ? styles.rejectedSheet : event.tone === 'blue' ? styles.blueSheet : event.tone === 'yellow' ? styles.yellowSheet : styles.pinkSheet}`}>
      <div className={styles.hero}>
        <Button type="text" icon={<ArrowLeftOutlined />} aria-label={t('details.back')} onClick={onClose} />
        {canEdit && <Dropdown trigger={['click']} menu={{ items: [
          { key: 'edit', label: t('details.edit'), icon: <EditOutlined />, onClick: onEdit },
          ...(isOwner ? [{ key: 'delete', label: t('details.delete'), icon: <DeleteOutlined />, danger: true, onClick: onDelete }] : []),
        ] }}>
          <Button type="text" icon={<MoreOutlined />} aria-label={t('details.actions')} />
        </Dropdown>}
      </div>
      <div className={styles.body}>
        <div className={styles.titleRow}>
          <span className={styles.caret} aria-hidden="true" />
          <h3>{event.title}</h3>
        </div>
        <div className={styles.when}>{when}{event.allDay ? ` · ${t('event.allDay')}` : ''}</div>
        {event.repeat && event.repeat !== 'none' && <div className={styles.repeat}>{t(`details.repeat.${event.repeat}`)}</div>}
        {isShared && event.status && <div className={`${styles.status} ${event.status === 'rejected' ? styles.rejected : event.status === 'accepted' ? styles.accepted : ''}`} role="status">
          <InfoCircleOutlined aria-hidden="true" />
          <span>{t(`details.status.${event.status ?? 'pending'}.${isOwner ? 'owner' : 'partner'}`)}</span>
        </div>}
        {canRespond && <div className={styles.actions}>
          <Button className={styles.secondaryButton} disabled={responding} onClick={() => onRespond('rejected')}>{t('details.reject')}</Button>
          <Button className={styles.primaryButton} disabled={responding} loading={responding} onClick={() => onRespond('accepted')}>{t('details.accept')}</Button>
        </div>}
        {event.status !== 'rejected' && <>
          {event.description && <div className={`${styles.row} ${styles.description}`}><UnorderedListOutlined aria-hidden="true" /><span>{event.description}</span></div>}
          {event.notification && event.notification !== 'none' && <div className={styles.row}><BellOutlined aria-hidden="true" /><span>{t(`event.notification.${event.notification}`)}</span></div>}
          {event.google && <div className={styles.row}><span className={styles.google} aria-hidden="true">G</span><span>{t('googleImported')}</span></div>}
        </>}
      </div>
    </div>
  </Modal>;
}
