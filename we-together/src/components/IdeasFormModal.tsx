import type { ReactNode } from 'react';
import { Modal } from 'antd';
import { warningModal, warningModalHandle } from '../styles/components-styles/warning-modal.css';
import * as styles from '../styles/components-styles/ideas-form-modal.css';

type IdeasFormModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
};

export default function IdeasFormModal({ open, onClose, title, children }: IdeasFormModalProps) {
  return <Modal
    open={open}
    onCancel={onClose}
    title={null}
    footer={null}
    closable={false}
    width="100%"
    className={`${warningModal} ${styles.formModal}`}
    transitionName="warning-modal-slide"
    aria-label={title}
    styles={{ mask: { backgroundColor: 'rgba(0, 0, 0, 0.3)', backdropFilter: 'blur(2px)', WebkitBackdropFilter: 'blur(2px)' } }}
  >
    <div className={styles.sheet}>
      <span className={`${warningModalHandle} ${styles.handle}`} aria-hidden="true" />
      <h2 className={styles.title}>{title}</h2>
      <div className={styles.body}>{children}</div>
    </div>
  </Modal>;
}
