import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarOutlined, CheckCircleFilled, CloseOutlined, FilterOutlined, GiftOutlined, InfoCircleOutlined, MoreOutlined, PlusOutlined, SearchOutlined, StarFilled } from '@ant-design/icons';
import { Alert, Button, Divider, Dropdown, Input, Modal, Radio, Select, Spin, Tooltip, Upload } from 'antd';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate, useParams } from 'react-router';
import { getMyCouple } from '../../api/createCloud';
import type { Couple } from '../../api/createCloud';
import { getCalendarEvent, updateCalendarEvent } from '../../api/calendar';
import type { CalendarApiEvent } from '../../api/calendar';
import { ApiError } from '../../api/client';
import { createIdeasCard, deleteIdeasCard, getIdeasFolder, listIdeasCards, listIdeasFolders, updateIdeasCard } from '../../api/ideas';
import type { IdeasCard, IdeasCardInput, IdeasFolder, IdeasPriority } from '../../api/ideas';
import Footer from '../Footer';
import IdeasFormModal from '../IdeasFormModal';
import * as styles from '../../styles/components-styles/ideas-cards.css';
import Header from '../Header';

type CardKind = 'activity' | 'wish' | 'none';
type CardCurrency = 'RUB' | 'USD' | 'EUR' | 'KZT';
const currencyOptions: { value: CardCurrency; label: string }[] = [
  { value: 'RUB', label: '₽, RUB' },
  { value: 'USD', label: '$, USD' },
  { value: 'EUR', label: '€, EUR' },
  { value: 'KZT', label: '₸, KZT' },
];
const priceFormatter = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 2 });
const dateFormatter = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
const linkedDateFormatter = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' });
const weekdayFormatter = new Intl.DateTimeFormat('ru-RU', { weekday: 'short' });
const timeFormatter = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' });
const reactionEmoji: Record<string, string> = { want: '😍', like: '👍', love: '💖', fire: '🔥', laugh: '😂', wow: '😮' };

function normalizeExternalUrl(value: string): string | undefined | null {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (/^[a-z][a-z\d+.-]*:/i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) return null;
  const candidate = /^[a-z][a-z\d+.-]*:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed.replace(/^\/\//, '')}`;
  try {
    const url = new URL(candidate);
    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || (!url.hostname.includes('.') && url.hostname !== 'localhost')) return null;
    return url.href;
  } catch {
    return null;
  }
}

function kindOf(card: IdeasCard, folder?: IdeasFolder): CardKind {
  if (!folder || (!folder.is_wishlist && !folder.allows_activities) || card.is_activity == null) return 'none';
  return card.is_activity ? 'activity' : 'wish';
}

function CardPreview({ card, folder, archived, myId, originFolderId, pickEventId, pickActivity, navigationState, onEdit, onDelete, onStatus }: {
  card: IdeasCard; folder?: IdeasFolder; archived: boolean; myId?: string; originFolderId: string; pickEventId?: string | null; pickActivity?: boolean; navigationState?: unknown;
  onEdit: () => void; onDelete: () => void; onStatus: (status: 'planned' | 'completed') => void;
}) {
  const { t } = useTranslation('ideas');
  const [lines, setLines] = useState(1);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [date, setDate] = useState<string>();
  const kind = kindOf(card, folder);
  const own = Boolean(myId && card.author.id === myId);
  const completed = archived || card.status === 'completed';
  const booked = kind === 'wish' && !own && card.status === 'planned' && !completed;
  const price = card.price_min ? Number(card.price_min) : NaN;
  const showPrice = Number.isFinite(price);
  const reactions = useMemo(() => Object.entries(card.reactions?.reduce<Record<string, number>>((acc, item) => { acc[item.reaction] = (acc[item.reaction] ?? 0) + 1; return acc; }, {}) ?? {}), [card.reactions]);
  const extraLines = Number(Boolean(card.priority)) + Number(showPrice) + Number(Boolean(date && kind === 'activity' && !completed)) + Number(booked || completed) + Number(reactions.length > 0);
  const centerMenu = !card.photo_url && 1 + lines + extraLines <= 2;

  useEffect(() => {
    const title = titleRef.current;
    if (!title) return;
    const measure = () => setLines(Math.max(1, Math.min(3, Math.round(title.getBoundingClientRect().height / 21))));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(title);
    return () => observer.disconnect();
  }, [card.title]);

  useEffect(() => {
    if (kind !== 'activity' || completed || !card.event_ids?.length) return;
    let active = true;
    getCalendarEvent(card.event_ids[0]).then(event => {
      if (!active) return;
      const value = event.start.date ?? event.start.date_time;
      if (value) {
        const parsed = event.start.date ? new Date(`${value}T12:00:00`) : new Date(value);
        if (!Number.isNaN(parsed.getTime())) setDate(dateFormatter.format(parsed));
      }
    }).catch(() => {});
    return () => { active = false; };
  }, [card.event_ids, completed, kind]);

  const items = [
    ...(own ? [{ key: 'edit', label: t('editCard'), onClick: onEdit }] : []),
    ...(!own && kind === 'wish' && !completed && !booked ? [{ key: 'book', label: t('book'), onClick: () => onStatus('planned') }] : []),
    ...(own && !completed ? [{ key: 'complete', label: t('complete'), onClick: () => onStatus('completed') }] : []),
    ...(own ? [{ key: 'delete', label: t('delete'), danger: true, onClick: onDelete }] : []),
  ];

  return <article className={styles.card}>
    <Link className={styles.openLink} to={pickEventId ? `/calendar?editEvent=${encodeURIComponent(pickEventId)}&card=${encodeURIComponent(card.id)}` : pickActivity ? `/calendar?pickActivity=1&card=${encodeURIComponent(card.id)}` : `/ideas/${originFolderId}/${card.id}`} state={pickEventId || pickActivity ? navigationState : undefined} aria-label={t('openCard', { title: card.title })} />
    {card.photo_url && <img className={styles.photo} src={card.photo_url} alt="" loading="lazy" />}
    {!pickEventId && !pickActivity && items.length > 0 && <Dropdown trigger={['click']} menu={{ items }}><Button type="text" className={centerMenu ? styles.moreCenter : styles.more} icon={<MoreOutlined />} aria-label={t('cardActions', { title: card.title })} /></Dropdown>}
    <div className={styles.author}><span className={own ? styles.avatar : styles.partnerAvatar}>{card.author.display_name?.charAt(0).toLocaleUpperCase('ru') || '?'}</span><span>{card.author.display_name}</span></div>
    {card.priority && <div className={styles.meta}><StarFilled /> {t(`priority.${card.priority}`)}</div>}
    <h3 ref={titleRef} className={styles.title} title={card.title}>{card.title}</h3>
    {showPrice && <div className={styles.price}>{priceFormatter.format(price)} ₽{card.price_max && Number(card.price_max) !== price ? ` – ${priceFormatter.format(Number(card.price_max))} ₽` : ''}</div>}
    {completed ? <div className={styles.done}><CheckCircleFilled /> {t('completed')}</div> : booked ? <div className={styles.meta}><GiftOutlined /> {t('booked')}</div> : date && kind === 'activity' ? <div className={styles.meta}><CalendarOutlined /> {date}</div> : null}
    {reactions.length > 0 && <div className={styles.reactions}>{reactions.map(([reaction, count]) => <span key={reaction} title={reaction}>{reactionEmoji[reaction] ?? '💬'} {count}</span>)}</div>}
  </article>;
}

export default function IdeasCards() {
  const { folderId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation('ideas');
  const isAll = folderId === 'all';
  const editCardId = new URLSearchParams(location.search).get('edit');
  const pickEventId = new URLSearchParams(location.search).get('pickEvent');
  const pickActivity = new URLSearchParams(location.search).has('pickActivity');
  const pickMode = Boolean(pickEventId || pickActivity);
  const [couple, setCouple] = useState<Couple | null>(null);
  const [folder, setFolder] = useState<IdeasFolder>();
  const [folders, setFolders] = useState<IdeasFolder[]>([]);
  const [activeCards, setActiveCards] = useState<IdeasCard[]>([]);
  const [archiveCards, setArchiveCards] = useState<IdeasCard[]>([]);
  const [tab, setTab] = useState<'active' | 'archive'>('active');
  const [query, setQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<IdeasPriority | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<IdeasCard | null>(null);
  const [linkedEvent, setLinkedEvent] = useState<CalendarApiEvent | null>(null);
  const [unlinkPending, setUnlinkPending] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState<string>();
  const [title, setTitle] = useState('');
  const [kind, setKind] = useState<CardKind>('activity');
  const [photo, setPhoto] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState('');
  const photoObjectUrl = useRef<string | null>(null);
  const [link, setLink] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [linkError, setLinkError] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState<CardCurrency>('RUB');
  const [priority, setPriority] = useState<IdeasPriority | undefined>();
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [modal, modalContext] = Modal.useModal();
  const myId = couple?.members.find(member => member.role === couple.my_role)?.id;

  useEffect(() => () => {
    if (photoObjectUrl.current) URL.revokeObjectURL(photoObjectUrl.current);
  }, []);
  useEffect(() => {
    const eventId = editing?.event_ids?.[0];
    if (!eventId) { queueMicrotask(() => setLinkedEvent(null)); return; }
    let active = true;
    getCalendarEvent(eventId).then(event => { if (active) setLinkedEvent(event); }).catch(() => { if (active) setLinkedEvent(null); });
    return () => { active = false; };
  }, [editing?.event_ids]);

  const clearSelectedPhoto = () => {
    if (photoObjectUrl.current) URL.revokeObjectURL(photoObjectUrl.current);
    photoObjectUrl.current = null;
    setPhotoFile(null);
    setPhotoPreview('');
  };

  useEffect(() => {
    if (!folderId) return;
    let active = true;
    Promise.all([getMyCouple(), listIdeasFolders(), listIdeasCards(isAll ? undefined : folderId), listIdeasCards(isAll ? undefined : folderId, true), isAll ? Promise.resolve(undefined) : getIdeasFolder(folderId)]).then(([nextCouple, nextFolders, nextActive, nextArchive, nextFolder]) => {
      if (!active) return;
      setCouple(nextCouple); setFolders(nextFolders); setActiveCards(nextActive); setArchiveCards(nextArchive); setFolder(nextFolder);
      const cardToEdit = nextActive.concat(nextArchive).find(item => item.id === editCardId);
      const selfId = nextCouple.members.find(member => member.role === nextCouple.my_role)?.id;
      if (cardToEdit && cardToEdit.author.id === selfId) {
        setEditing(cardToEdit); setSelectedFolder(cardToEdit.folder_id); setTitle(cardToEdit.title);
        setPhoto(cardToEdit.photo_url ?? ''); setLink(cardToEdit.link_url ?? ''); setPrice(cardToEdit.price_min ?? ''); setCurrency('RUB');
        setPriority(cardToEdit.priority ?? undefined); setDescription(cardToEdit.description ?? '');
        const cardFolder = nextFolders.find(item => item.id === cardToEdit.folder_id);
        setKind(kindOf(cardToEdit, cardFolder)); setFormOpen(true);
      }
    }).catch(() => { if (active) setError(t('cardsLoadError')); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [folderId, isAll, t, editCardId]);

  const cards = tab === 'archive' ? archiveCards : activeCards;
  const visible = cards.filter(card => card.title.toLocaleLowerCase('ru').includes(query.toLocaleLowerCase('ru')) && (!priorityFilter || card.priority === priorityFilter) && (!pickMode || (card.is_activity && card.status === 'active' && folders.some(folder => folder.id === card.folder_id && folder.allows_activities && !folder.is_wishlist))));
  const folderMap = useMemo(() => new Map(folders.map(item => [item.id, item])), [folders]);
  const canSave = Boolean(title.trim() && selectedFolder) && !saving && !photoFile && currency === 'RUB' && kind !== 'none';
  const selectedFolderDetails = selectedFolder ? folderMap.get(selectedFolder) : undefined;
  const linkedStart = linkedEvent ? new Date(linkedEvent.start.date ? `${linkedEvent.start.date}T12:00:00` : linkedEvent.start.date_time ?? '') : null;
  const linkedEnd = linkedEvent ? new Date(linkedEvent.end.date ? `${linkedEvent.end.date}T12:00:00` : linkedEvent.end.date_time ?? '') : null;
  const canLinkCalendar = canSave && kind === 'activity' && Boolean(selectedFolderDetails?.allows_activities && !selectedFolderDetails.is_wishlist) && (!editing || editing.status === 'active');
  const openCreate = () => {
    clearSelectedPhoto();
    setUnlinkPending(false);
    setEditing(null); setSelectedFolder(isAll ? undefined : folderId); setTitle(''); setPhoto(''); setLink(''); setPhotoError(''); setLinkError(''); setPrice(''); setCurrency('RUB'); setPriority(undefined); setDescription('');
    setKind(folder?.is_wishlist ? 'wish' : folder?.allows_activities ? 'activity' : 'none'); setFormOpen(true);
  };
  const openEdit = (card: IdeasCard) => {
    if (card.author.id !== myId) return;
    clearSelectedPhoto();
    setUnlinkPending(false);
    setEditing(card); setSelectedFolder(card.folder_id); setTitle(card.title); setPhoto(card.photo_url ?? ''); setLink(card.link_url ?? ''); setPhotoError(''); setLinkError(''); setPrice(card.price_min ?? ''); setCurrency('RUB'); setPriority(card.priority ?? undefined); setDescription(card.description ?? ''); setKind(kindOf(card, folderMap.get(card.folder_id))); setFormOpen(true);
  };
  const save = async (openCalendar = false) => {
    if (!canSave || !selectedFolder || (editing && editing.author.id !== myId) || (openCalendar && !canLinkCalendar)) return;
    const normalizedLink = normalizeExternalUrl(link);
    const normalizedPhoto = normalizeExternalUrl(photo);
    setLinkError(normalizedLink === null ? t('invalidIdeaLink') : '');
    setPhotoError(normalizedPhoto === null ? t('invalidPhotoUrl') : '');
    if (normalizedLink === null || normalizedPhoto === null) return;
    if (normalizedLink) setLink(normalizedLink);
    if (normalizedPhoto) setPhoto(normalizedPhoto);
    const input: IdeasCardInput = { folder_id: selectedFolder, title: title.trim(), is_activity: kind === 'activity', ...(description.trim() ? { description: description.trim() } : {}), ...(normalizedLink ? { link_url: normalizedLink } : {}), ...(normalizedPhoto ? { photo_url: normalizedPhoto } : {}), ...(price.trim() ? { price_min: price.trim().replace(',', '.') } : {}), ...(priority ? { priority } : {}) };
    setSaving(true); setError('');
    try {
      let savedCard: IdeasCard;
      if (editing) {
        const updated = await updateIdeasCard(editing.id, input);
        savedCard = updated;
        setActiveCards(current => current.map(card => card.id === updated.id ? updated : card));
        setArchiveCards(current => current.map(card => card.id === updated.id ? updated : card));
      } else {
        const created = await createIdeasCard(input);
        savedCard = created;
        setActiveCards(current => [created, ...current]);
        setTab('active');
      }
      if (unlinkPending && linkedEvent && editing) {
        await updateCalendarEvent(linkedEvent.id, { card_id: null, ...(linkedEvent.agreement ? { version: linkedEvent.agreement.version } : {}) });
        setActiveCards(current => current.map(card => card.id === editing.id ? { ...card, event_ids: card.event_ids.filter(id => id !== linkedEvent.id) } : card));
        setLinkedEvent(null);
        setUnlinkPending(false);
      }
      clearSelectedPhoto();
      setFormOpen(false);
      if (openCalendar) navigate(`/calendar?linkCard=${encodeURIComponent(savedCard.id)}&folder=${encodeURIComponent(folderId ?? 'all')}`);
    } catch (requestError: unknown) {
      if (requestError instanceof ApiError && requestError.errors?.some(item => item.loc.includes('link_url'))) setLinkError(t('invalidIdeaLink'));
      else if (requestError instanceof ApiError && requestError.errors?.some(item => item.loc.includes('photo_url'))) setPhotoError(t('invalidPhotoUrl'));
      else setError(t('cardSaveError'));
    }
    finally { setSaving(false); }
  };
  const remove = (card: IdeasCard) => {
    if (card.author.id !== myId) return;
    modal.confirm({ title: t('deleteCardTitle'), content: t('deleteCardDescription'), okText: t('delete'), okType: 'danger', cancelText: t('cancel'), async onOk() {
      try { await deleteIdeasCard(card.id); setActiveCards(current => current.filter(item => item.id !== card.id)); setArchiveCards(current => current.filter(item => item.id !== card.id)); }
      catch { setError(t('cardDeleteError')); }
    } });
  };
  const changeStatus = async (card: IdeasCard, status: 'planned' | 'completed') => {
    if (status === 'completed' && card.author.id !== myId) return;
    if (status === 'planned' && card.author.id === myId) return;
    try {
      const updated = await updateIdeasCard(card.id, { status });
      setActiveCards(current => status === 'completed' ? current.filter(item => item.id !== card.id) : current.map(item => item.id === card.id ? updated : item));
      if (status === 'completed') setArchiveCards(current => [updated, ...current]);
    } catch { setError(t('cardSaveError')); }
  };

  return <div className={styles.page}>
    {modalContext}
    <Header type='backLogo' title={pickMode ? t('pickActivityTitle') : undefined} />
    <main className={styles.content}>
      <div className={styles.heading}><div className={styles.tabs} role="tablist" aria-label={t('tabsLabel')}>
        <Button type="text" role="tab" aria-selected={tab === 'active'} className={tab === 'active' ? styles.activeTab : styles.tab} onClick={() => setTab('active')}>{isAll ? t('categories.all') : folder?.title ?? t('title')}<span className={styles.count}>{activeCards.length}</span></Button>
        {!pickMode && <Button type="text" role="tab" aria-selected={tab === 'archive'} className={tab === 'archive' ? styles.activeTab : styles.tab} onClick={() => setTab('archive')}>{t('archive')}<span className={styles.count}>{archiveCards.length}</span></Button>}
      </div>{!pickMode && <Button type="text" className={styles.add} icon={<PlusOutlined />} aria-label={t('createCard')} onClick={openCreate} />}</div>
      <div className={styles.searchLine}><Dropdown trigger={['click']} menu={{ items: [
        { key: 'all', label: t('allPriorities'), onClick: () => setPriorityFilter(null) },
        ...(['high', 'medium', 'low'] as const).map(value => ({ key: value, label: t(`priority.${value}`), onClick: () => setPriorityFilter(value) })),
      ] }}><Button type="text" className={styles.filter} icon={<FilterOutlined />} aria-label={t('filter')} /></Dropdown><Input className={styles.search} suffix={<SearchOutlined />} value={query} onChange={event => setQuery(event.target.value)} placeholder={t('searchCards', { folder: folder?.title ?? t('title') })} allowClear /></div>
      {error && <Alert type="error" showIcon message={error} closable onClose={() => setError('')} />}
      {loading ? <div className={styles.message}><Spin /></div> : visible.length === 0 ? <p className={styles.message}>{t(query ? 'noResults' : 'noCards')}</p> : <div className={styles.grid}>{[0, 1].map(column => <div className={styles.column} key={column}>{visible.filter((_, index) => index % 2 === column).map(card => <CardPreview key={card.id} card={card} folder={folderMap.get(card.folder_id)} archived={tab === 'archive'} myId={myId} originFolderId={folderId ?? 'all'} pickEventId={pickEventId} pickActivity={pickActivity} navigationState={location.state} onEdit={() => openEdit(card)} onDelete={() => remove(card)} onStatus={status => changeStatus(card, status)} />)}</div>)}</div>}
    </main>
    {!pickMode && couple && <Footer role={couple.my_role} displayName={couple.members.find(member => member.role === couple.my_role)?.display_name} members={couple.members} daysTogether={couple.days_together} withNavigation />}
    <IdeasFormModal title={t(editing ? 'editCard' : 'createCard')} open={formOpen} onClose={() => { clearSelectedPhoto(); setFormOpen(false); }}>
      <div className={styles.form}>
        {error && <Alert type="error" showIcon message={error} />}
        <div className={styles.formLine}>
          <div className={styles.photoField}>
            <Upload
              accept="image/*"
              showUploadList={false}
              beforeUpload={file => {
                if (file.type && !file.type.startsWith('image/')) {
                  setPhotoError(t('photoMustBeImage'));
                  return false;
                }
                clearSelectedPhoto();
                const previewUrl = URL.createObjectURL(file);
                photoObjectUrl.current = previewUrl;
                setPhotoFile(file);
                setPhotoPreview(previewUrl);
                setPhotoError('');
                return false;
              }}
            >
              <Button type="text" className={styles.imagePlaceholder} aria-label={t('choosePhoto')}>
                {photoPreview || photo ? <img src={photoPreview || photo} alt="" /> : <PlusOutlined />}
              </Button>
            </Upload>
            {photoFile && <Button type="text" size="small" className={styles.removePhoto} icon={<CloseOutlined />} aria-label={t('removePhoto')} onClick={clearSelectedPhoto} />}
          </div>
          <Input className={styles.cardTitleInput} maxLength={80} showCount value={title} onChange={event => setTitle(event.target.value)} placeholder={t('cardTitlePlaceholder')} />
        </div>
        {photoError && <span className={styles.fieldError}>{photoError}</span>}
        {photoFile && <Alert type="info" showIcon message={t('photoUploadUnavailable')} />}
        <div className={styles.kindRow}>
          <Radio.Group
            className={styles.kindChoice}
            value={kind}
            onChange={event => setKind(event.target.value as CardKind)}
            optionType="button"
            buttonStyle="solid"
            options={[{ label: t('activity'), value: 'activity' }, { label: t('wish'), value: 'wish' }, { label: t('noType'), value: 'none' }]}
          />
          <Tooltip title={t('cardTypeHint')}>
            <Button type="text" className={styles.kindInfo} icon={<InfoCircleOutlined />} aria-label={t('cardTypeHint')} />
          </Tooltip>
        </div>
        <Divider className={styles.formDivider} />
        <label className={styles.field}>{t('folder')}<Select className={styles.roundSelect} value={selectedFolder} onChange={setSelectedFolder} options={folders.map(item => ({ label: item.title, value: item.id }))} placeholder={t('selectFolder')} /></label>
        <label className={styles.field}>{t('ideaLink')}<Input status={linkError ? 'error' : undefined} value={link} onChange={event => { setLink(event.target.value); setLinkError(''); }} onBlur={() => { const normalized = normalizeExternalUrl(link); if (normalized) setLink(normalized); }} placeholder="https://" />{linkError && <span className={styles.fieldError}>{linkError}</span>}</label>
        <div className={styles.field}>
          <label htmlFor="ideas-card-price">{t('price')}</label>
          <div className={styles.priceLine}>
            <Input id="ideas-card-price" value={price} onChange={event => setPrice(event.target.value)} inputMode="decimal" />
            <Select<CardCurrency> className={styles.currencySelect} value={currency} onChange={setCurrency} options={currencyOptions} aria-label={t('currency')} />
          </div>
        </div>
        {currency !== 'RUB' && <Alert type="info" showIcon message={t('currencyUnavailable')} />}
        {kind === 'none' && <Alert type="info" showIcon message={t('typeUnavailable')} />}
        <label className={styles.field}>{t('priorityLabel')}<Select className={styles.roundSelect} allowClear value={priority} onChange={setPriority} options={(['high', 'medium', 'low'] as const).map(value => ({ value, label: t(`priority.${value}`) }))} placeholder={t('noPriority')} /></label>
        <label className={styles.field}>{t('description')}<Input.TextArea value={description} onChange={event => setDescription(event.target.value)} rows={2} /></label>
        {kind === 'activity' && <>
          <Divider className={styles.formDivider} />
          {linkedEvent && !unlinkPending && linkedStart && !Number.isNaN(linkedStart.getTime()) && <div className={styles.field}><strong>{linkedEvent.summary}</strong><span className={styles.linkedEventDate}>{linkedDateFormatter.format(linkedStart)}<i className={styles.linkedEventDot} />{weekdayFormatter.format(linkedStart).replace(/^./, letter => letter.toLocaleUpperCase('ru'))}{!linkedEvent.is_all_day && linkedEnd && !Number.isNaN(linkedEnd.getTime()) && <><i className={styles.linkedEventDot} />{timeFormatter.format(linkedStart)}—{timeFormatter.format(linkedEnd)}</>}</span></div>}
          <Button className={styles.linkCalendarButton} block disabled={!canLinkCalendar} onClick={() => linkedEvent && !unlinkPending ? setUnlinkPending(true) : void save(true)}>{linkedEvent && !unlinkPending ? t('unlinkCalendarEvent') : t('linkCalendarEvent')}</Button>
        </>}
        <div className={styles.saveArea}><Button block className={styles.save} loading={saving} disabled={!canSave} onClick={() => void save()}>{t('save')}</Button></div>
      </div>
    </IdeasFormModal>
  </div>;
}
