import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftOutlined, CalendarOutlined, CheckCircleFilled, DeleteOutlined, EditOutlined, ExportOutlined, GiftOutlined, MoreOutlined, SendOutlined, StarFilled } from '@ant-design/icons';
import { Alert, Button, Dropdown, Input, Modal, Spin } from 'antd';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate, useParams } from 'react-router';
import { getMyCouple } from '../../api/createCloud';
import type { Couple } from '../../api/createCloud';
import { getCalendarEvent } from '../../api/calendar';
import { createIdeasComment, deleteIdeasCard, getIdeasCard, getIdeasFolder, listIdeasComments, removeIdeasReaction, setIdeasReaction, updateIdeasCard } from '../../api/ideas';
import type { IdeasCard, IdeasComment, IdeasFolder } from '../../api/ideas';
import { formatIdeasPrice } from '../../utils/formatIdeasPrice';
import Photo from '../Photo';
import { profileAvatarImage } from '../../styles/components-styles/profile.css';
import * as styles from '../../styles/components-styles/idea-detail.css';

const dateFormatter = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
const commentFormatter = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const emoji: Record<string, string> = { want: '😍', like: '👍', love: '❤️', fire: '🔥', laugh: '😂', cry: '😭', pray: '🙏' };
const supportedReactions = ['want', 'like'] as const;

export default function IdeaDetail() {
  const { folderId, cardId } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation('ideas');
  const [couple, setCouple] = useState<Couple>();
  const [card, setCard] = useState<IdeasCard>();
  const [folder, setFolder] = useState<IdeasFolder>();
  const [comments, setComments] = useState<IdeasComment[]>([]);
  const [eventDate, setEventDate] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [reacting, setReacting] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [modal, modalContext] = Modal.useModal();
  const myId = couple?.members.find(member => member.role === couple.my_role)?.id;
  const own = Boolean(card && myId && card.author.id === myId);
  const authorAvatarUrl = couple?.members.find(member => member.id === card?.author.id)?.avatar_url;
  const authorInitial = Array.from(card?.author.display_name.trim() ?? '')[0]?.toLocaleUpperCase('ru-RU') || '?';
  const kind = !folder || (!folder.is_wishlist && !folder.allows_activities) || card?.is_activity == null ? 'none' : card.is_activity ? 'activity' : 'wish';
  const completed = card?.status === 'completed';
  const booked = kind === 'wish' && !own && card?.status === 'planned' && !completed;
  const safeLink = card?.link_url && /^https?:\/\//i.test(card.link_url) ? card.link_url : undefined;
  const ownReaction = card?.reactions?.find(item => item.user_id === myId)?.reaction;
  const groupedReactions = useMemo(() => Object.entries(card?.reactions?.reduce<Record<string, number>>((acc, item) => { acc[item.reaction] = (acc[item.reaction] ?? 0) + 1; return acc; }, {}) ?? {}), [card?.reactions]);

  useEffect(() => {
    if (!cardId) return;
    let active = true;
    Promise.all([getMyCouple(), getIdeasCard(cardId)]).then(([nextCouple, nextCard]) => {
      if (!active) return;
      setCouple(nextCouple); setCard(nextCard);
      getIdeasFolder(nextCard.folder_id).then(nextFolder => { if (active) setFolder(nextFolder); }).catch(() => { if (active) setError(t('cardLoadError')); });
      listIdeasComments(cardId).then(nextComments => { if (active) setComments(nextComments); }).catch(() => { if (active) setError(t('commentsLoadError')); });
    }).catch(() => { if (active) setError(t('cardLoadError')); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [cardId, t]);

  useEffect(() => {
    if (kind !== 'activity' || !card?.event_ids?.length) return;
    let active = true;
    getCalendarEvent(card.event_ids[0]).then(event => {
      if (!active) return;
      const value = event.start.date ?? event.start.date_time;
      if (!value) return;
      const parsed = event.start.date ? new Date(`${value}T12:00:00`) : new Date(value);
      if (!Number.isNaN(parsed.getTime())) setEventDate(dateFormatter.format(parsed));
    }).catch(() => {});
    return () => { active = false; };
  }, [card?.event_ids, kind]);

  const sendComment = async () => {
    const value = text.trim();
    if (!cardId || !value || sending) return;
    setSending(true); setError('');
    try { const created = await createIdeasComment(cardId, value); setComments(current => [...current, created]); setText(''); }
    catch { setError(t('commentSaveError')); }
    finally { setSending(false); }
  };
  const toggleReaction = async (value: string) => {
    if (!cardId || !card || !myId || reacting) return;
    setReacting(true); setError('');
    try {
      const next = ownReaction === value ? (await removeIdeasReaction(cardId), null) : await setIdeasReaction(cardId, value);
      setCard(current => current ? { ...current, reactions: [...(current.reactions ?? []).filter(item => item.user_id !== myId), ...(next ? [next] : [])] } : current);
    } catch { setError(t('reactionSaveError')); }
    finally { setReacting(false); }
  };
  const setStatus = async (status: 'planned' | 'completed') => {
    if (!card || (status === 'completed' && !own) || (status === 'planned' && own)) return;
    try { setCard(await updateIdeasCard(card.id, { status })); }
    catch { setError(t('cardSaveError')); }
  };
  const removeCard = () => {
    if (!card || !own) return;
    modal.confirm({ title: t('deleteCardTitle'), content: t('deleteCardDescription'), okText: t('delete'), okType: 'danger', cancelText: t('cancel'), async onOk() {
      try { await deleteIdeasCard(card.id); navigate(`/ideas/${folderId ?? card.folder_id}`); }
      catch { setError(t('cardDeleteError')); }
    } });
  };

  const menuItems = card ? [
    ...(own ? [{ key: 'edit', icon: <EditOutlined />, label: t('editCard'), onClick: () => navigate(`/ideas/${folderId ?? card.folder_id}?edit=${encodeURIComponent(card.id)}`) }] : []),
    ...(!own && kind === 'wish' && !completed && !booked ? [{ key: 'book', icon: <GiftOutlined />, label: t('book'), onClick: () => setStatus('planned') }] : []),
    ...(own && !completed ? [{ key: 'complete', icon: <CheckCircleFilled />, label: t('completed'), onClick: () => setStatus('completed') }] : []),
    ...(own ? [{ key: 'delete', icon: <DeleteOutlined />, label: t('delete'), danger: true, onClick: removeCard }] : []),
  ] : [];
  const price = card?.price_min ? Number(card.price_min) : NaN;

  return <div className={styles.page}><div className={styles.shell}>
    {modalContext}
    <header className={styles.top}>
      <Button type="text" className={styles.topButton} icon={<ArrowLeftOutlined />} aria-label={t('backToCards')} onClick={() => navigate(`/ideas/${folderId ?? 'all'}`)} />
      {menuItems.length > 0 && <Dropdown trigger={['click']} menu={{ items: menuItems }}><Button type="text" className={styles.topButton} icon={<MoreOutlined />} aria-label={t('cardActions', { title: card?.title })} /></Dropdown>}
    </header>
    <main className={styles.panel}>
      {loading ? <div className={styles.loading}><Spin /></div> : !card ? <div className={styles.main}><Alert type="error" message={error || t('cardLoadError')} /></div> : <>
        <section className={styles.main}>
          {completed && <div className={styles.completed}><CheckCircleFilled /> {t('completed')}</div>}
          {card.photo_url && <Photo className={styles.photo} url={card.photo_url} />}
          <div className={styles.author}><span className={own ? styles.avatar : styles.partnerAvatar}>{authorAvatarUrl ? <Photo url={authorAvatarUrl} className={profileAvatarImage} fallback={authorInitial} /> : authorInitial}</span>{card.author.display_name}</div>
          <h1 className={styles.title}>{card.title}</h1>
          <div className={styles.subtitle}>{kind === 'activity' ? t('activities') : kind === 'wish' ? t('wish') : t('noType')}{folder && <>, {t('folder')} «{folder.title}»</>}</div>
          {eventDate && kind === 'activity' && !completed && <div className={styles.date}><span className={styles.dateText}><CalendarOutlined className={styles.dateIcon} />{eventDate}</span><Link className={styles.calendarLink} to={`/calendar?event=${encodeURIComponent(card.event_ids[0])}`}>{t('toCalendar')}</Link></div>}
          {card.priority && <div className={styles.property}><StarFilled /> {t(`priority.${card.priority}`)}</div>}
          {booked && <div className={styles.property}><GiftOutlined /> {t('booked')}</div>}
          {(Number.isFinite(price) || safeLink) && <div className={styles.priceLine}><span>{Number.isFinite(price) ? formatIdeasPrice(price, card.currency) : ''}</span>{safeLink && <a className={styles.link} href={safeLink} target="_blank" rel="noopener noreferrer">{t('link')} <ExportOutlined /></a>}</div>}
          {groupedReactions.length > 0 && <div className={styles.reactionSummary}>{groupedReactions.map(([reaction, count]) => <span className={reaction === ownReaction ? styles.ownReactionGroup : styles.reactionGroup} key={reaction}>{emoji[reaction] ?? '💬'} {count}</span>)}</div>}
        </section>
        {card.description && <section className={styles.description}><p className={expanded ? styles.descriptionExpanded : styles.descriptionText}>{card.description}</p>{card.description.length > 155 && <button className={styles.moreDescription} onClick={() => setExpanded(current => !current)}>{t(expanded ? 'less' : 'more')}</button>}</section>}
        <section className={styles.comments}>
          <h2 className={styles.commentsTitle}>{t('comments')} <span className={styles.commentCount}>{comments.length}</span></h2>
          <div className={styles.composer}><Input.TextArea value={text} onChange={event => setText(event.target.value)} placeholder={t('commentPlaceholder')} rows={2} maxLength={2000} /><Button type="primary" className={styles.send} icon={<SendOutlined />} aria-label={t('sendComment')} loading={sending} disabled={!text.trim()} onClick={sendComment} /></div>
          <div className={styles.reactionPicker}>{supportedReactions.map(value => <Button key={value} type="text" className={ownReaction === value ? styles.reactionSelected : styles.reactionButton} disabled={reacting} onClick={() => toggleReaction(value)} aria-label={t(`reaction.${value}`)}>{emoji[value]}</Button>)}</div>
          {error && <Alert type="error" showIcon message={error} closable onClose={() => setError('')} />}
          {comments.length === 0 ? <p className={styles.empty}>{t('noComments')}</p> : comments.map(comment => <div className={styles.comment} key={comment.id}><div className={styles.commentHead}><span>{comment.author.display_name}</span><span className={styles.commentDate}>{commentFormatter.format(new Date(comment.created_at))}</span></div><p className={styles.commentText}>{comment.text}</p></div>)}
        </section>
      </>}
    </main>
  </div></div>;
}
