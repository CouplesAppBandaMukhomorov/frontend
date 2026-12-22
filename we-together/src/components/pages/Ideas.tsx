import { useEffect, useMemo, useState } from 'react';
import { AppstoreOutlined, BankOutlined, BarChartOutlined, CameraOutlined, GiftOutlined, HeartOutlined, LockOutlined, MoreOutlined, PlusOutlined, SearchOutlined, ShopOutlined, SmileOutlined, StarOutlined } from '@ant-design/icons';
import { Alert, Button, Dropdown, Input, Modal, Segmented, Spin, Switch } from 'antd';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router';
import type { Couple } from '../../api/createCloud';
import { createIdeasFolder, deleteIdeasFolder, listIdeasCards, listIdeasFolders, updateIdeasFolder } from '../../api/ideas';
import type { IdeasCard, IdeasFolder, IdeasFolderInput } from '../../api/ideas';
import { useIdeasPhotoDraft } from '../../hooks/useIdeasPhotoDraft';
import Footer from '../Footer';
import IdeasFormModal from '../IdeasFormModal';
import IdeasPhoto from '../IdeasPhoto';
import IdeasPhotoField from '../IdeasPhotoField';
import * as styles from '../../styles/components-styles/ideas.css';
import Header from '../Header';

const icons = {
  all: AppstoreOutlined, dates: HeartOutlined, gifts: GiftOutlined,
  goals: BarChartOutlined, travel: BankOutlined, places: ShopOutlined,
  movies: CameraOutlined, games: SmileOutlined, custom: StarOutlined,
};

function folderIcon(folder: IdeasFolder): keyof typeof icons {
  const value = `${folder.preset ?? ''} ${folder.title}`.toLocaleLowerCase('ru');
  if (/свидан|date/.test(value)) return 'dates';
  if (/подар|вишлист|wishlist|gift/.test(value)) return 'gifts';
  if (/цел|мечт|goal|dream/.test(value)) return 'goals';
  if (/путешеств|travel|trip/.test(value)) return 'travel';
  if (/заведен|place|venue|restaurant/.test(value)) return 'places';
  if (/фильм|movie|film/.test(value)) return 'movies';
  if (/игр|game/.test(value)) return 'games';
  return 'custom';
}

type FolderKind = 'activities' | 'wishlist';

export default function Ideas({ couple }: { couple: Couple }) {
  const { t } = useTranslation('ideas');
  const location = useLocation();
  const pickEventId = new URLSearchParams(location.search).get('pickEvent');
  const pickActivity = new URLSearchParams(location.search).has('pickActivity');
  const pickMode = Boolean(pickEventId || pickActivity);
  const pickQuery = pickEventId ? `pickEvent=${encodeURIComponent(pickEventId)}` : 'pickActivity=1';
  const [folders, setFolders] = useState<IdeasFolder[]>([]);
  const [pickableCards, setPickableCards] = useState<IdeasCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'active' | 'archive'>('active');
  const [query, setQuery] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<IdeasFolder | null>(null);
  const photo = useIdeasPhotoDraft(editing?.photo_url);
  const [name, setName] = useState('');
  const [kind, setKind] = useState<FolderKind>('activities');
  const [isPrivate, setIsPrivate] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modal, modalContext] = Modal.useModal();
  const myId = couple.members.find(member => member.role === couple.my_role)?.id;

  const loadFolders = async () => {
    setLoading(true);
    setError('');
    try { const [nextFolders, cards] = await Promise.all([listIdeasFolders(), pickMode ? listIdeasCards() : Promise.resolve([])]); setFolders(nextFolders); setPickableCards(cards); }
    catch { setError(t('loadError')); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    let active = true;
    Promise.all([listIdeasFolders(), pickMode ? listIdeasCards() : Promise.resolve([])]).then(([result, cards]) => { if (active) { setFolders(result); setPickableCards(cards); } }, () => { if (active) setError(t('loadError')); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [t, pickMode]);

  const visible = useMemo(() => folders.filter(folder => folder.title.toLocaleLowerCase('ru').includes(query.trim().toLocaleLowerCase('ru')) && (!pickMode || (folder.allows_activities && !folder.is_wishlist && pickableCards.some(card => card.folder_id === folder.id && card.is_activity && card.status === 'active')))), [folders, query, pickMode, pickableCards]);
  const showAll = tab === 'active' && !query.trim();

  const openCreate = () => {
    photo.reset();
    setEditing(null); setName(''); setKind('activities'); setIsPrivate(false); setFormOpen(true);
  };
  const openEdit = (folder: IdeasFolder) => {
    photo.reset();
    setEditing(folder); setName(folder.title);
    setKind(folder.is_wishlist ? 'wishlist' : 'activities');
    setIsPrivate(folder.is_private); setFormOpen(true);
  };
  const saveFolder = async () => {
    const title = name.trim();
    if (!title || saving) return;
    setSaving(true); setError('');
    try {
      const photoPatch = await photo.prepare();
      if (!photoPatch) return;
      const input: IdeasFolderInput = { ...photoPatch, title, is_private: isPrivate, is_wishlist: kind === 'wishlist', allows_activities: kind === 'activities' };
      if (editing) {
        const updated = await updateIdeasFolder(editing.id, input);
        setFolders(current => current.map(folder => folder.id === updated.id ? updated : folder));
      } else {
        const created = await createIdeasFolder(input);
        setFolders(current => [...current, created]);
      }
      photo.reset();
      setFormOpen(false); setTab('active'); setQuery('');
    } catch (requestError) {
      if (!photo.handleSaveError(requestError)) setError(t('saveError'));
    }
    finally { setSaving(false); }
  };
  const confirmDelete = (folder: IdeasFolder) => modal.confirm({
    title: t('deleteTitle'), content: t('deleteDescription'),
    okText: t('delete'), okType: 'danger', cancelText: t('cancel'),
    async onOk() {
      try { await deleteIdeasFolder(folder.id); setFolders(current => current.filter(item => item.id !== folder.id)); }
      catch { setError(t('deleteError')); }
    },
  });

  return <div className={styles.page}>
    {modalContext}
    <Header type={pickMode ? 'backLogo' : 'logo'} title={pickMode ? t('pickActivityTitle') : undefined}/>
    <main className={styles.content}>
      <div className={styles.heading}>
        <div className={styles.tabs} role="tablist" aria-label={t('tabsLabel')}>
          <Button type="text" role="tab" aria-selected={tab === 'active'} className={tab === 'active' ? styles.activeTab : styles.tab} onClick={() => setTab('active')}>{t('title')}</Button>
          {!pickMode && <Button type="text" role="tab" aria-selected={tab === 'archive'} className={tab === 'archive' ? styles.activeTab : styles.tab} onClick={() => setTab('archive')}>{t('archive')}</Button>}
        </div>
        {!pickMode && <Button type="text" className={styles.addButton} icon={<PlusOutlined />} aria-label={t('create')} onClick={openCreate} />}
      </div>
      <Input className={styles.search} suffix={<SearchOutlined />} placeholder={t('search')} aria-label={t('search')} value={query} onChange={event => setQuery(event.target.value)} allowClear />
      {error && <Alert type="error" showIcon message={error} action={<Button size="small" onClick={loadFolders}>{t('retry')}</Button>} closable onClose={() => setError('')} />}
      <div className={styles.list} role="tabpanel">
        {loading ? <div className={styles.loading}><Spin /></div> : tab === 'archive' ? <p className={styles.empty}>{t('archiveUnavailable')}</p> : <>
          {showAll && (!pickMode || pickableCards.some(card => card.is_activity && card.status === 'active' && folders.some(folder => folder.id === card.folder_id && folder.allows_activities && !folder.is_wishlist))) && <div className={styles.row}><Link to={`/ideas/all${pickMode ? `?${pickQuery}` : ''}`} state={pickMode ? location.state : undefined} className={styles.folderLink}><span className={styles.categoryIcon}><AppstoreOutlined /></span><span className={styles.categoryName}>{t('categories.all')}</span></Link></div>}
          {visible.map(folder => {
            const Icon = icons[folderIcon(folder)];
            const canEdit = !folder.owner_id || folder.owner_id === myId;
            return <div className={styles.row} key={folder.id}>
              <Link to={`/ideas/${folder.id}${pickMode ? `?${pickQuery}` : ''}`} state={pickMode ? location.state : undefined} className={styles.folderLink}>
                <span className={styles.categoryIcon}>{folder.photo_url ? <IdeasPhoto url={folder.photo_url} className={styles.cover} fallback={<Icon />} lazy /> : <Icon />}</span>
                <span className={styles.categoryName}>{folder.title}{folder.is_private && <LockOutlined className={styles.lock} aria-label={t('private')} />}</span>
              </Link>
              {!pickMode && canEdit && <Dropdown trigger={['click']} menu={{ items: [
                { key: 'edit', label: t('edit'), onClick: () => openEdit(folder) },
                { key: 'delete', label: t('delete'), danger: true, onClick: () => confirmDelete(folder) },
              ] }}><Button type="text" className={styles.moreButton} icon={<MoreOutlined />} aria-label={t('categoryActions', { name: folder.title })} /></Dropdown>}
            </div>;
          })}
          {visible.length === 0 && !showAll && <p className={styles.empty}>{t(query ? 'noResults' : 'noFolders')}</p>}
        </>}
      </div>
    </main>
    {!pickMode && <Footer role={couple.my_role} displayName={couple.members.find(member => member.role === couple.my_role)?.display_name} members={couple.members} daysTogether={couple.days_together} withNavigation />}
    <IdeasFormModal title={t(editing ? 'edit' : 'create')} open={formOpen} onClose={() => {
      if (saving) return;
      photo.reset();
      setFormOpen(false);
    }}>
      <div className={styles.formContent}>
        {error && <Alert type="error" showIcon message={error} />}
        <div className={styles.nameLine}>
          {formOpen && <IdeasPhotoField url={photo.url} disabled={saving} select={photo.select} remove={photo.remove} />}
          <Input maxLength={50} showCount placeholder={t('namePlaceholder')} value={name} onChange={event => setName(event.target.value)} onPressEnter={saveFolder} />
        </div>
        {photo.error && <Alert type="error" showIcon message={photo.error} />}
        <Segmented block className={styles.segmented} value={kind} onChange={value => setKind(value as FolderKind)} options={[{ label: t('activities'), value: 'activities' }, { label: t('wishlist'), value: 'wishlist' }, { label: t('mixed'), value: 'mixed', disabled: true }]} />
        <div className={styles.privateLine}><span>{t('privateSection')} <LockOutlined /></span><Switch checked={isPrivate} onChange={setIsPrivate} /></div>
        <div className={styles.saveArea}><Button type="primary" block loading={saving} disabled={saving || !name.trim()} onClick={saveFolder}>{t('save')}</Button></div>
      </div>
    </IdeasFormModal>
  </div>;
}
