import { useCallback, useEffect, useState } from 'react';
import { CloseOutlined } from '@ant-design/icons';
import { Alert, Button, Card, DatePicker, Empty, Form, Input, Modal, Select, Spin, TimePicker, Typography } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { getCalendarEvent, respondToCalendarEvent } from '../../api/calendar';
import { getCloudError } from '../../api/client';
import { getMyCouple } from '../../api/createCloud';
import type { Couple } from '../../api/createCloud';
import { listNotifications, markNotificationRead } from '../../api/notifications';
import type { AppNotification } from '../../api/notifications';
import { page } from '../../styles/components-styles/background.css';
import * as styles from '../../styles/components-styles/notifications.css';
import Header from '../Header';
import Background from '../Background';
import Footer from '../Footer';

type Category = 'calendar' | 'card' | 'welcome' | 'other';

function categoryOf(item: AppNotification): Category {
  const kind = item.kind.toLowerCase();
  if (kind.includes('welcome') || kind.includes('onboard')) return 'welcome';
  if (item.object_type === 'card' || kind.includes('card') || kind.includes('idea')) return 'card';
  if (item.object_type === 'event' || item.object_type === 'calendar_event' || kind.includes('event') || kind.includes('reminder') || kind.includes('birthday') || kind.includes('anniversary') || kind.includes('date')) return 'calendar';
  return 'other';
}

function isPendingDate(item: AppNotification): boolean {
  const kind = item.kind.toLowerCase();
  return categoryOf(item) === 'calendar' && (kind.includes('pending') || kind.includes('approval') || kind.includes('invitation') || kind.includes('agreement') || kind.includes('proposed') || (kind.includes('shared') && kind.includes('created')));
}

const dateFormatter = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
const timeFormatter = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' });

function formatNotificationDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${dateFormatter.format(date).replace(/\s*г\.$/, '')}, ${timeFormatter.format(date)}`;
}

export default function Notifications() {
  const { t } = useTranslation('notifications');
  const navigate = useNavigate();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [proposalId, setProposalId] = useState<string | null>(null);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [couple, setCouple] = useState<Couple | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await listNotifications();
      setItems(result.items);
      setCursor(result.next_cursor);
    } catch (reason) {
      setError(getCloudError(reason));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { queueMicrotask(() => { void refresh(); }); }, [refresh]);
  useEffect(() => {
    let active = true;
    getMyCouple().then(value => { if (active) setCouple(value); }).catch(() => {});
    return () => { active = false; };
  }, []);

  const loadMore = async () => {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    setError('');
    try {
      const result = await listNotifications(cursor);
      setItems(current => [...current, ...result.items.filter(item => !current.some(existing => existing.id === item.id))]);
      setCursor(result.next_cursor);
    } catch (reason) {
      setError(getCloudError(reason));
    } finally {
      setLoadingMore(false);
    }
  };

  const markRead = async (item: AppNotification) => {
    if (item.read_at || busyId) return;
    setBusyId(item.id);
    try {
      const updated = await markNotificationRead(item.id);
      setItems(current => current.map(existing => existing.id === item.id ? updated : existing));
    } catch (reason) {
      setError(getCloudError(reason));
    } finally {
      setBusyId(null);
    }
  };

  const dismiss = async (item: AppNotification) => {
    if (busyId) return;
    if (item.read_at) {
      setDismissedIds(current => [...current, item.id]);
      return;
    }
    setBusyId(item.id);
    try {
      const updated = await markNotificationRead(item.id);
      setItems(current => current.map(existing => existing.id === item.id ? updated : existing));
      setDismissedIds(current => [...current, item.id]);
    } catch (reason) {
      setError(getCloudError(reason));
    } finally {
      setBusyId(null);
    }
  };

  const openItem = async (item: AppNotification) => {
    if (!item.read_at) await markRead(item);
    const category = categoryOf(item);
    if (category === 'welcome') navigate('/profile');
    else if (category === 'card') navigate('/products');
    else if (category === 'calendar') navigate(item.object_id ? `/calendar?event=${encodeURIComponent(item.object_id)}` : '/calendar');
  };

  const respond = async (item: AppNotification, action: 'confirm' | 'decline') => {
    if (!item.object_id || busyId) return;
    setBusyId(item.id);
    setError('');
    try {
      const event = await getCalendarEvent(item.object_id);
      if (event.agreement?.status !== 'pending' && event.agreement?.status !== 'proposed') {
        setError(t('alreadyHandled'));
        return;
      }
      await respondToCalendarEvent(item.object_id, action, event.agreement.version);
      await markNotificationRead(item.id);
      setDismissedIds(current => [...current, item.id]);
      await refresh();
    } catch (reason) {
      setError(getCloudError(reason));
    } finally {
      setBusyId(null);
    }
  };

  const visible = items.filter(item => !dismissedIds.includes(item.id));

  return <div className={`${page} ${styles.notificationsPage}`}>
    <Background page="creator" />
    <Header type="backLogo" onBack={() => navigate('/')} />
    <main className={styles.notificationsContent}>
      <div className={styles.heading}>
        <Typography.Title level={1} className={styles.title}>{t('title')}</Typography.Title>
        {visible.length > 0 && <span className={styles.count}>{visible.length}</span>}
      </div>
      {error && <Alert type="error" showIcon message={error} action={<Button size="small" onClick={() => void refresh()}>{t('retry')}</Button>} />}
      {loading ? <div className={styles.center}><Spin aria-label={t('loading')} /></div> : visible.length === 0 ? <Empty className={styles.center} description={t('empty')} /> : <div className={styles.list}>
        {visible.map(item => {
          const category = categoryOf(item);
          const canRespond = isPendingDate(item) && Boolean(item.object_id);
          const [headline, ...details] = item.message.split('\n').filter(Boolean);
          return <Card key={item.id} className={styles.card}>
            <div className={styles.cardTop}>
              <Typography.Text className={styles.time}>{formatNotificationDate(item.created_at)}</Typography.Text>
              <Button type="text" size="small" shape="circle" className={styles.dismiss} icon={<CloseOutlined />} loading={busyId === item.id} aria-label={t('dismiss')} onClick={() => void dismiss(item)} />
            </div>
            <Typography.Text strong className={styles.message}>{headline || item.message}</Typography.Text>
            {details.length > 0 && <Typography.Paragraph className={styles.description}>{details.join(' ')}</Typography.Paragraph>}
            {canRespond && details.length === 0 && <Typography.Paragraph className={styles.description}>{t('approvalDescription')}</Typography.Paragraph>}
            {category === 'welcome' && details.length === 0 && <Typography.Paragraph className={styles.description}>{t('welcomeDescription')}</Typography.Paragraph>}
            {canRespond && <div className={styles.actions}>
              <Button className={styles.outlineButton} onClick={() => void openItem(item)}>{t('view')}</Button>
              <Button type="primary" className={styles.primaryButton} loading={busyId === item.id} onClick={() => void respond(item, 'confirm')}>{t('accept')}</Button>
              <Button type="link" className={styles.proposeLink} onClick={() => setProposalId(item.id)}>{t('propose')}</Button>
            </div>}
            {category === 'welcome' && <Button type="primary" block className={styles.primaryButton} onClick={() => void openItem(item)}>{t('goProfile')}</Button>}
          </Card>;
        })}
      </div>}
      {cursor && !loading && <Button block loading={loadingMore} onClick={() => void loadMore()}>{t('loadMore')}</Button>}
    </main>
    <Footer role={couple?.my_role} members={couple?.members} daysTogether={couple?.days_together} displayName={couple?.members.find(member => member.role === couple.my_role)?.display_name} withNavigation />
    <Modal title={t('proposalTitle')} open={Boolean(proposalId)} onCancel={() => setProposalId(null)} footer={null} destroyOnHidden>
      <Form layout="vertical">
        <Form.Item label={t('proposalDate')}><DatePicker className={styles.formControl} format="DD.MM.YYYY" /></Form.Item>
        <Form.Item label={t('proposalTime')}><TimePicker className={styles.formControl} format="HH:mm" /></Form.Item>
        <Form.Item label={t('proposalIdea')}><Select className={styles.formControl} placeholder={t('proposalIdeaPlaceholder')} disabled /></Form.Item>
        <Form.Item label={t('proposalComment')}><Input.TextArea rows={3} placeholder={t('proposalCommentPlaceholder')} /></Form.Item>
        <Alert className={styles.proposal} type="info" showIcon message={t('proposalUnavailable')} />
        <Button type="primary" block disabled className={styles.proposalSubmit}>{t('sendProposal')}</Button>
      </Form>
    </Modal>
  </div>;
}
