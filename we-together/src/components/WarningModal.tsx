import type { ReactNode } from "react";
import { Modal } from "antd";
import {
  warningModal,
  warningModalActions,
  warningModalButton,
  warningModalButtonSecondary,
  warningModalContent,
  warningModalHandle,
  warningModalImage,
  warningModalSheet,
  warningModalTitle,
} from "../styles/components-styles/warning-modal.css";

export type WarningModalAction = {
  label: ReactNode;
  onClick: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
};

type WarningModalProps = {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  image?: { src: string; alt?: string };
  illustration?: ReactNode;
  titleFirst?: boolean;
  className?: string;
  children?: ReactNode;
  actions: readonly [WarningModalAction, WarningModalAction?];
  ariaLabel?: string;
};

export default function WarningModal({
  open,
  onClose,
  title,
  image,
  illustration,
  titleFirst = false,
  className,
  children,
  actions,
  ariaLabel,
}: WarningModalProps) {
  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={null}
      footer={null}
      closable={false}
      width="100%"
      className={`${warningModal}${className ? ` ${className}` : ""}`}
      transitionName="warning-modal-slide"
      aria-label={ariaLabel ?? (typeof title === "string" ? title : "Предупреждение")}
      styles={{ mask: { backgroundColor: "rgba(0, 0, 0, 0.3)", backdropFilter: "blur(2px)", WebkitBackdropFilter: "blur(2px)" } }}
    >
      <div className={warningModalSheet}>
        <span className={warningModalHandle} aria-hidden="true" />
        {titleFirst && title && <h2 className={warningModalTitle}>{title}</h2>}
        {illustration ?? (image && <img className={warningModalImage} src={image.src} alt={image.alt ?? ""} />)}
        {!titleFirst && title && <h2 className={warningModalTitle}>{title}</h2>}
        {children && <div className={warningModalContent}>{children}</div>}
        <div className={warningModalActions}>
          {actions.map((action, index) => action && (
            <button
              key={index}
              type="button"
              className={action.variant === "secondary" ? warningModalButtonSecondary : warningModalButton}
              onClick={action.onClick}
              disabled={action.disabled}
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>
    </Modal>
  );
}
