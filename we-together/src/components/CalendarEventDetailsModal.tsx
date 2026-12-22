import { ArrowLeftOutlined, ArrowRightOutlined, BellOutlined, DeleteOutlined, EditOutlined, InfoCircleOutlined, MoreOutlined, UnorderedListOutlined } from '@ant-design/icons';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { getIdeasCard, getIdeasFolder } from '../api/ideas';
import type { Couple } from '../api/createCloud';
import Photo from './Photo';
import { profileAvatarImage } from '../styles/components-styles/profile.css';
import { Button, Dropdown, Modal } from 'antd';
import { useTranslation } from 'react-i18next';
import { warningModal } from '../styles/components-styles/warning-modal.css';
import * as styles from '../styles/components-styles/calendar-event-details-modal.css';
import type { CalendarEvent } from './calendar-event-types';

type Props = {
  event: CalendarEvent | null;
  currentUserId?: string;
  members?: Couple['members'];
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

export default function CalendarEventDetailsModal({ event, currentUserId, members, open, onClose, onEdit, onDelete, onRespond, responding = false }: Props) {
  const { t } = useTranslation('calendar');
  const [linkedCard, setLinkedCard] = useState<{ title: string; folder: string; folderId: string; author: string; authorId: string } | null>(null);
  const authorAvatarUrl = members?.find(member => member.id === linkedCard?.authorId)?.avatar_url;
  const authorInitial = Array.from(linkedCard?.author.trim() ?? '')[0]?.toLocaleUpperCase('ru-RU') || '?';
  useEffect(() => {
    if (!event?.cardId) { queueMicrotask(() => setLinkedCard(null)); return; }
    let active = true;
    getIdeasCard(event.cardId).then(async card => {
      const folder = await getIdeasFolder(card.folder_id);
      if (active) setLinkedCard({ title: card.title, folder: folder.title, folderId: folder.id, author: card.author.display_name, authorId: card.author.id });
    }).catch(() => { if (active) setLinkedCard(null); });
    return () => { active = false; };
  }, [event?.cardId]);
  if (!event) return null;
  const isShared = event.tone === 'blue';
  const isOwner = !event.readOnly && Boolean(currentUserId && event.creatorId === currentUserId);
  const canEdit = isOwner;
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
    rootClassName={styles.modalRoot}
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
        {linkedCard && <div className={styles.linkedCard}>
          <strong className={styles.linkedCardTitle}>{linkedCard.title}</strong>
          <span className={styles.linkedCardAvatar} aria-hidden="true">{authorAvatarUrl ? <Photo url={authorAvatarUrl} className={profileAvatarImage} fallback={authorInitial} /> : authorInitial}</span>
          <span className={styles.linkedCardMeta}>{linkedCard.author}, {t('details.folder')} «{linkedCard.folder}»</span>
          <Link className={styles.linkedCardLink} to={`/ideas/${linkedCard.folderId}/${event.cardId}`} onClick={onClose}><ArrowRightOutlined aria-hidden="true" /><span>{t('details.viewActivity')}</span></Link>
        </div>}
      </div>
    </div>
  </Modal>;
}
