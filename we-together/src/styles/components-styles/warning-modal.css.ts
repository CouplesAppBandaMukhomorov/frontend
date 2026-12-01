import { globalStyle, style } from "@vanilla-extract/css";

export const warningModal = style({
  top: 0,
  margin: 0,
  paddingBottom: 0,
  maxWidth: "100vw",
});

globalStyle(`${warningModal}.ant-modal .ant-modal-container`, {
  position: "fixed",
  bottom: 0,
  left: 0,
  boxSizing: "border-box",
  width: "min(375px, 100vw)",
  maxHeight: "100dvh",
  overflowY: "auto",
  backgroundColor: "var(--ant-modal-content-bg)",
  backgroundClip: "padding-box",
  border: 0,
  borderRadius: "20px 20px 0 0",
  boxShadow: "var(--ant-box-shadow)",
  pointerEvents: "auto",
  padding: "var(--ant-modal-content-padding)",
});

globalStyle(`${warningModal}.warning-modal-slide-enter, ${warningModal}.warning-modal-slide-appear`, {
  opacity: 0,
});

globalStyle(`${warningModal}.warning-modal-slide-enter .ant-modal-container, ${warningModal}.warning-modal-slide-appear .ant-modal-container`, {
  transform: "translateY(100%)",
});

globalStyle(`${warningModal}.warning-modal-slide-enter-active, ${warningModal}.warning-modal-slide-appear-active`, {
  opacity: 1,
  transition: "opacity 280ms ease-out",
});

globalStyle(`${warningModal}.warning-modal-slide-enter-active .ant-modal-container, ${warningModal}.warning-modal-slide-appear-active .ant-modal-container`, {
  transform: "translateY(0)",
  transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
});

globalStyle(`${warningModal}.warning-modal-slide-leave`, {
  opacity: 1,
});

globalStyle(`${warningModal}.warning-modal-slide-leave .ant-modal-container`, {
  transform: "translateY(0)",
});

globalStyle(`${warningModal}.warning-modal-slide-leave-active`, {
  opacity: 0,
  transition: "opacity 220ms ease-in",
});

globalStyle(`${warningModal}.warning-modal-slide-leave-active .ant-modal-container`, {
  transform: "translateY(100%)",
  transition: "transform 220ms ease-in",
});

globalStyle(`${warningModal}.warning-modal-slide-enter-active, ${warningModal}.warning-modal-slide-appear-active, ${warningModal}.warning-modal-slide-leave-active`, {
  "@media": {
    "(prefers-reduced-motion: reduce)": { transitionDuration: "0.01ms" },
  },
});

globalStyle(`${warningModal}.warning-modal-slide-enter-active .ant-modal-container, ${warningModal}.warning-modal-slide-appear-active .ant-modal-container, ${warningModal}.warning-modal-slide-leave-active .ant-modal-container`, {
  "@media": {
    "(prefers-reduced-motion: reduce)": { transitionDuration: "0.01ms" },
  },
});

export const warningModalSheet = style({
  boxSizing: "border-box",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  textAlign: "center",
  color: "#292935",
});

export const warningModalHandle = style({
  flexShrink: 0,
  width: 48,
  height: 4,
  borderRadius: 2,
  background: "#D9D9D9",
});

export const warningModalImage = style({
  display: "block",
  flexShrink: 0,
  width: 125,
  height: 102,
  objectFit: "contain",
  marginTop: 30,
});

export const warningModalTitle = style({
  alignSelf: "stretch",
  margin: "32px 0 0",
  fontSize: 20,
  lineHeight: "26px",
  fontWeight: 700,
  textAlign: "left",
});

export const warningModalContent = style({
  alignSelf: "stretch",
  marginTop: 12,
  fontSize: 14,
  lineHeight: "21px",
  textAlign: "left",
  overflowWrap: "anywhere",
});

export const warningModalActions = style({
  display: "flex",
  width: "100%",
  gap: 8,
  marginTop: 28,
});

export const warningModalButton = style({
  flex: "1 1 0",
  minWidth: 0,
  minHeight: 40,
  padding: "8px 12px",
  border: 0,
  borderRadius: 20,
  background: "radial-gradient(ellipse at center, #EA006B 0%, #DD95F3 100%)",
  color: "#fff",
  boxShadow: "0 2px 0 rgba(41, 41, 53, 0.2)",
  fontSize: 16,
  lineHeight: "20px",
  fontWeight: 700,
  cursor: "pointer",
  selectors: {
    "&:focus-visible": { outline: "2px solid #EA006B", outlineOffset: 2 },
    "&:disabled": { opacity: 0.55, cursor: "not-allowed" },
  },
});

export const warningModalButtonSecondary = style([warningModalButton, {
  border: "1px solid #EA006B",
  background: "#fff",
  color: "#EA006B",
}]);
