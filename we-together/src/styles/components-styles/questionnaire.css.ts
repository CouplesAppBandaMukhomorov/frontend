import { globalStyle, style } from "@vanilla-extract/css";

export const questionnaireContent = style({
  width: "100%", maxWidth: 375, margin: "0 auto", padding: "8px 16px 100px",
  boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 24,
  color: "#292935",
});
export const questionnaireSection = style({
  display: "flex", flexDirection: "column", gap: 16,
});
export const questionnaireField = style({
  display: "flex", flexDirection: "column", gap: 5, marginBottom: 16,
  selectors: { "&:last-child": { marginBottom: 0 } },
});
export const questionnaireActions = style({
  display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 12, flexWrap: "wrap",
});

export const questionnaireTabs = style({
  display: "flex", alignItems: "center", gap: 8, minHeight: 36,
  overflowX: "auto", overflowY: "hidden", whiteSpace: "nowrap",
  scrollbarWidth: "none",
});
globalStyle(`${questionnaireTabs}::-webkit-scrollbar`, { display: "none" });

export const questionnaireTabCount = style({
  flexShrink: 0, paddingRight: 10, borderRight: "1px solid #EA006B",
  color: "#EA006B", fontSize: 14, fontWeight: 600,
});

export const questionnaireTab = style({
  flexShrink: 0, border: 0, borderRadius: 10, padding: "9px 10px",
  background: "#FDC4E7", color: "#292935", fontSize: 12,
  cursor: "pointer",
  selectors: { "&:focus-visible": { outline: "2px solid #EA006B", outlineOffset: 2 } },
});

export const questionnaireTabActive = style([questionnaireTab, {
  background: "#EA006B", color: "#fff", fontWeight: 600,
}]);

export const questionnaireEditField = style({
  display: "flex", flexDirection: "column", gap: 8, minWidth: 0,
  margin: 0, padding: 0, border: 0, color: "#292935",
  fontSize: 14, lineHeight: "21px",
});
globalStyle(`${questionnaireEditField} > .ant-input`, { borderRadius: 16, borderColor: "#D6D6D6", paddingInline: 12, fontSize: 16 });
globalStyle(`${questionnaireEditField} > .ant-input-affix-wrapper`, { borderRadius: 16 });
globalStyle(`${questionnaireEditField} .ant-input-data-count`, { color: "#999", fontSize: 12 });

export const questionnaireSaveBar = style({
  position: "fixed", zIndex: 10, bottom: 0, left: 0,
  width: "100%", height: 128, boxSizing: "border-box",
  display: "flex", flexDirection: "column", gap: 10,
  padding: "12px 24px",
  borderTopLeftRadius: 16, borderTopRightRadius: 16,
  background: "var(--ColorLightPink, #FDC4E7)",
  backdropFilter: "blur(4px)",
  boxShadow: "0px 4px 24px 0px #00000026",
});

export const questionnaireSaveBarInvitee = style([questionnaireSaveBar, {
  background: "#FFF2D9",
}]);

export const questionnaireSaveButton = style({
  width: "100%", height: 42, flexShrink: 0,
  padding: "0 16px", border: 0, borderRadius: 24,
  background: "#EA006B", color: "#fff",
  fontSize: 16, fontWeight: 600, cursor: "pointer",
  selectors: {
    "&:hover": { background: "#D60060" },
    "&:focus-visible": { outline: "2px solid #EA006B", outlineOffset: 2 },
    "&:disabled": { opacity: 0.65, cursor: "wait" },
  },
});

export const questionnaireAddButton = style({
  display: "inline-flex", justifyContent: "center", alignItems: "center", gap: 6,
  flexShrink: 0, minHeight: 32, padding: "4px 14px",
  border: "1px solid #EA006B", borderRadius: 20,
  background: "#fff", color: "#EA006B", fontSize: 12,
  cursor: "pointer",
  selectors: { "&:focus-visible": { outline: "2px solid #EA006B", outlineOffset: 2 } },
});

export const questionnaireEmptyState = style({
  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
  gap: 22, minHeight: "calc(100vh - 390px)", textAlign: "center", fontSize: 14,
});
globalStyle(`${questionnaireEmptyState} > .anticon`, { color: "#EA006B", fontSize: 88 });
globalStyle(`${questionnaireEmptyState} > button`, { width: "100%", fontSize: 14 });

export const questionnaireRemoveButton = style({
  flexShrink: 0, width: 30, height: 30, border: "1px solid #EA006B", borderRadius: 10,
  background: "#fff", color: "#EA006B", cursor: "pointer",
});

export const questionnaireTitleRow = style({
  display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 36,
});
globalStyle(`${questionnaireTitleRow} h1`, { margin: 0, fontSize: 24, lineHeight: "30px", fontWeight: 700 });

export const questionnaireEditButton = style({
  display: "inline-flex", alignItems: "center", justifyContent: "center",
  width: 32, height: 32, padding: 0, border: 0, background: "transparent",
  color: "#EA006B", fontSize: 24, cursor: "pointer",
  selectors: { "&:focus-visible": { outline: "2px solid currentColor", outlineOffset: 2, borderRadius: 4 } },
});

export const questionnaireSectionHeader = style({
  display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12,
  width: "100%", padding: 0, border: 0, background: "transparent",
  textAlign: "left", cursor: "pointer",
  selectors: { "&:focus-visible": { outline: "2px solid #EA006B", outlineOffset: 3, borderRadius: 4 } },
});

export const questionnaireSectionTitle = style({
  display: "inline-flex", alignItems: "center", gap: 6, minWidth: 0,
  color: "#111", fontSize: 16, lineHeight: "22px", fontWeight: 700,
});
globalStyle(`${questionnaireSectionTitle} .anticon`, { color: "#EA006B", fontSize: 12 });

export const questionnaireCount = style({
  flexShrink: 0, color: "#EA006B", fontSize: 16, lineHeight: "22px", fontWeight: 600,
});

export const questionnaireCompact = style({
  display: "grid", gridTemplateColumns: "116px minmax(0, 1fr)", columnGap: 12, rowGap: 16,
});
globalStyle(`${questionnaireCompact} > label`, { display: "contents" });

export const questionnaireQuestion = style({
  display: "block", color: "#9F004A", fontSize: 12, lineHeight: "17px", fontStyle: "italic", fontWeight: 400,
});

export const questionnaireAnswer = style({
  display: "block", color: "#151515", fontSize: 14, lineHeight: "21px", fontWeight: 400, overflowWrap: "anywhere",
});

export const questionnaireEmpty = style([questionnaireAnswer, { color: "#BFC0C2" }]);

export const questionnaireCustomItem = style({
  display: "flex", flexDirection: "column", gap: 5, marginBottom: 16,
  selectors: { "&:last-child": { marginBottom: 0 } },
});

export const coupleDates = style({ display: "flex", flexDirection: "column", gap: 18 });
export const coupleDateRow = style({ display: "flex", alignItems: "center", gap: 18 });
export const coupleDateIcon = style({ width: 30, flexShrink: 0, color: "#89004A", fontSize: 28 });
export const coupleDateText = style({ display: "flex", flexDirection: "column", gap: 4, fontSize: 14, lineHeight: "20px" });
export const coupleDateLabel = style({ fontWeight: 700, fontSize: 16 });
export const coupleReadSections = style({ display: "flex", flexDirection: "column", gap: 18 });
export const coupleReadSection = style({ display: "flex", flexDirection: "column", gap: 14 });
export const coupleReadFields = style({ display: "flex", flexDirection: "column", gap: 16 });
export const coupleReadField = style({ display: "flex", flexDirection: "column", gap: 5, minWidth: 0 });
export const couplePersonAnswer = style({ marginTop: 2, lineHeight: "22px", whiteSpace: "pre-wrap", overflowWrap: "anywhere" });
export const couplePersonName = style({ fontWeight: 700 });
export const coupleEditorFields = style({ display: "flex", flexDirection: "column", gap: 18 });
export const coupleEditorField = style({ display: "flex", flexDirection: "column", gap: 8, minWidth: 0, fontSize: 14, lineHeight: "21px" });
export const coupleEditorLabel = style({ color: "#292935" });
export const coupleEditorPerson = style({ display: "flex", flexDirection: "column", gap: 5 });
export const coupleEditorPersonLabel = style({ fontSize: 14 });
export const coupleDateInput = style({ width: "100%", borderRadius: 16 });
globalStyle(`${coupleEditorField} .ant-input`, { borderRadius: 14, borderColor: "#D6D6D6", fontSize: 16 });
globalStyle(`${coupleEditorField} .ant-picker-input > input`, { fontSize: 16 });
globalStyle(`${coupleEditorField} .ant-input-data-count`, { color: "#999", fontSize: 12 });
globalStyle(`${coupleEditorField} .ant-input-disabled`, { color: "#9A9A9A" });
