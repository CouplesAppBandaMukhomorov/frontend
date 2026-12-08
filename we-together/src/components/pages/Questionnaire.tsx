import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate, useParams } from "react-router";
import { useTranslation } from "react-i18next";
import { Alert, Button, Checkbox, DatePicker, Input, Spin, Typography, message } from "antd";
import { PlusOutlined, CloseOutlined, EditOutlined, UpOutlined, DownOutlined, SmileOutlined, HeartOutlined, RubyOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { ApiError, getCloudError } from "../../api/client";
import { flattenCoupleQuestionnaire, getMyCouple, updateCoupleQuestionnaire } from "../../api/createCloud";
import type { Answers, Couple, CoupleQuestionnaire, CustomQuestion, SelfQuestionnaire, SharedQuestionnaire } from "../../api/createCloud";
import { getMyProfile, updateMyQuestionnaires } from "../../api/users";
import { page } from "../../styles/components-styles/background.css";
import { questionnaireContent, questionnaireSection, questionnaireField, questionnaireTitleRow, questionnaireEditButton, questionnaireSectionHeader, questionnaireSectionTitle, questionnaireCount, questionnaireQuestion, questionnaireAnswer, questionnaireEmpty, questionnaireCompact, questionnaireCustomItem, questionnaireTabs, questionnaireTab, questionnaireTabActive, questionnaireTabCount, questionnaireEditField, questionnaireSaveBar, questionnaireSaveBarInvitee, questionnaireSaveButton, questionnaireAddButton, questionnaireEmptyState, questionnaireRemoveButton, coupleDates, coupleDateRow, coupleDateIcon, coupleDateText, coupleDateLabel, coupleReadSections, coupleReadSection, coupleReadFields, coupleReadField, couplePersonAnswer, couplePersonName, coupleEditorFields, coupleEditorField, coupleEditorLabel, coupleEditorPerson, coupleEditorPersonLabel, coupleDateInput } from "../../styles/components-styles/questionnaire.css";
import Background from "../Background";
import Header from "../Header";
import Footer from "../Footer";
import WarningModal from "../WarningModal";
import unsavedQuestionnaireImage from "../../assets/unsaved-questionnaire.svg";

type Kind = "me" | "partner" | "couple";
type Field = readonly [string, string];
type SelfSectionKey = Exclude<keyof SelfQuestionnaire, "custom_questions">;
type SectionDefinition = { key: SelfSectionKey; title: string; fields: Field[] };
type LoveLanguage = { value: string; label: string };
type CoupleField = readonly [key: string, label: string, source: "shared" | "personal"];
type CoupleSectionDefinition = { key: string; title: string; fields: CoupleField[] };

const answerChanged = (before: string | null | undefined, after: string | null | undefined) => (before ?? "") !== (after ?? "");
const questionsChanged = (before: CustomQuestion[] | undefined, after: CustomQuestion[] | undefined) => JSON.stringify(before ?? []) !== JSON.stringify(after ?? []);

function formatCoupleDate(value: string): string {
  const date = dayjs(value);
  if (!date.isValid()) return value;
  return new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "long", year: "numeric" }).format(date.toDate());
}

function CouplePersonalAnswers({ ownValue, partnerValue, ownName, partnerName }: {
  ownValue?: string | null;
  partnerValue?: string | null;
  ownName: string;
  partnerName: string;
}) {
  const { t } = useTranslation("questionnaire");
  const ownFilled = Boolean(ownValue?.trim());
  const partnerFilled = Boolean(partnerValue?.trim());
  if (!ownFilled && !partnerFilled) return <span className={questionnaireEmpty}>{t("ui.emptyAnswer")}</span>;
  return <>
    {ownFilled && <span className={couplePersonAnswer}><strong className={couplePersonName}>{ownName}: </strong>{ownValue}</span>}
    {partnerFilled && <span className={couplePersonAnswer}><strong className={couplePersonName}>{partnerName}: </strong>{partnerValue}</span>}
  </>;
}

function CoupleReadSection({ section, shared, ownAnswers, partnerAnswers, ownName, partnerName, open, onToggle }: {
  section: CoupleSectionDefinition;
  shared: SharedQuestionnaire;
  ownAnswers: CoupleQuestionnaire;
  partnerAnswers: CoupleQuestionnaire;
  ownName: string;
  partnerName: string;
  open: boolean;
  onToggle: () => void;
}) {
  const { t } = useTranslation("questionnaire");
  const filled = section.fields.filter(([key, , source]) => source === "shared"
    ? typeof shared[key] === "string" && Boolean(shared[key]?.trim())
    : Boolean(ownAnswers[key]?.trim() || partnerAnswers[key]?.trim())).length;
  return <section className={coupleReadSection}>
    <button type="button" className={questionnaireSectionHeader} aria-expanded={open} onClick={onToggle}>
      <span className={questionnaireSectionTitle}>{open ? <UpOutlined /> : <DownOutlined />}{section.title}</span>
      <span className={questionnaireCount}>{filled} / {section.fields.length}</span>
    </button>
    {open && <div className={coupleReadFields}>{section.fields.map(([key, label, source]) => <div className={coupleReadField} key={key}>
      <span className={questionnaireQuestion}>{label}</span>
      {source === "shared" ? <span className={typeof shared[key] === "string" && shared[key]?.trim() ? questionnaireAnswer : questionnaireEmpty}>{typeof shared[key] === "string" && shared[key]?.trim() ? shared[key] as string : t("ui.emptyAnswer")}</span>
        : <CouplePersonalAnswers ownValue={ownAnswers[key]} partnerValue={partnerAnswers[key]} ownName={ownName} partnerName={partnerName} />}
    </div>)}</div>}
  </section>;
}

function TextFields({ fields, values }: {
  fields: readonly Field[];
  values: Answers | SharedQuestionnaire;
}) {
  const { t } = useTranslation("questionnaire");
  return <>{fields.map(([key, label]) => <label className={questionnaireField} key={key}>
    <span className={questionnaireQuestion}>{label}</span>
    <span className={typeof values[key] === "string" && values[key] ? questionnaireAnswer : questionnaireEmpty}>{typeof values[key] === "string" && values[key] ? values[key] as string : t("ui.emptyAnswer")}</span>
  </label>)}</>;
}

function CustomQuestions({ items }: { items: CustomQuestion[] }) {
  const { t } = useTranslation("questionnaire");
  return <>
    {items.map((item, index) => <div className={questionnaireCustomItem} key={index}>
      <span className={questionnaireQuestion}>{item.question}</span><span className={questionnaireAnswer}>{item.answer}</span>
    </div>)}
    {items.length === 0 && <span className={questionnaireEmpty}>{t("ui.emptyAnswer")}</span>}
  </>;
}

function EditFields({ fields, values, onChange }: {
  fields: readonly Field[];
  values: Answers | SharedQuestionnaire;
  onChange: (key: string, value: string) => void;
}) {
  const { t } = useTranslation("questionnaire");
  const loveLanguages = t("loveLanguages", { returnObjects: true }) as unknown as LoveLanguage[];
  const shortFields = new Set(t("shortFields", { returnObjects: true }) as unknown as string[]);
  return <>{fields.map(([key, label]) => {
    const value = typeof values[key] === "string" ? values[key] as string : "";
    if (key === "love_language") {
      const selected = value.split(",").map(item => item.trim());
      return <fieldset className={questionnaireEditField} key={key}>
        <legend>{label}</legend>
        {loveLanguages.map(option => <Checkbox key={option.value} style={{ display: "flex", alignItems: "center", marginTop: 8 }} checked={selected.includes(option.value) || selected.includes(option.label)} onChange={event => {
            const next = loveLanguages.filter(item => item.value === option.value ? event.target.checked : selected.includes(item.value) || selected.includes(item.label));
            onChange(key, next.map(item => item.value).join(", "));
          }}>{option.label}</Checkbox>)}
      </fieldset>;
    }
    const short = shortFields.has(key);
    const limit = short ? 200 : 400;
    return <label className={questionnaireEditField} key={key}>
      <span>{label}</span>
      {short ? <Input value={value} maxLength={limit} onChange={event => onChange(key, event.target.value)} />
        : <Input.TextArea value={value} maxLength={limit} showCount autoSize={{ minRows: 2, maxRows: 8 }} onChange={event => onChange(key, event.target.value)} />}
    </label>;
  })}</>;
}

function EditCustomQuestions({ items, onChange }: { items: CustomQuestion[]; onChange: (items: CustomQuestion[]) => void }) {
  const { t } = useTranslation("questionnaire");
  if (items.length === 0) return <div className={questionnaireEmptyState}>
    <SmileOutlined aria-hidden="true" />
    <span>{t("ui.emptyQuestions")}</span>
    <button type="button" className={questionnaireAddButton} onClick={() => onChange([{ question: "", answer: "" }])}><PlusOutlined /> {t("ui.addQuestionToForm")}</button>
  </div>;
  return <div>
    {items.map((item, index) => <div className={questionnaireCustomItem} key={index}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <label className={questionnaireEditField} style={{ flex: 1 }}><span>{t("ui.questionNumber", { number: index + 1 })}</span><Input value={item.question} maxLength={500} placeholder={t("ui.questionPlaceholder")} onChange={event => onChange(items.map((entry, i) => i === index ? { ...entry, question: event.target.value } : entry))} /></label>
        <button type="button" className={questionnaireRemoveButton} aria-label={t("ui.deleteQuestionNumber", { number: index + 1 })} onClick={() => onChange(items.filter((_, i) => i !== index))}><CloseOutlined /></button>
      </div>
      <label className={questionnaireEditField}><span>{t("ui.answer")}</span><Input.TextArea value={item.answer} maxLength={400} showCount autoSize={{ minRows: 2, maxRows: 8 }} onChange={event => onChange(items.map((entry, i) => i === index ? { ...entry, answer: event.target.value } : entry))} /></label>
    </div>)}
    <button type="button" className={questionnaireAddButton} onClick={() => onChange([...items, { question: "", answer: "" }])}><PlusOutlined /> {t("ui.addQuestionToForm")}</button>
  </div>;
}

function Section({ title, fields, values, compact = false, children, progress, open, onToggle }: {
  title: string;
  fields?: readonly Field[];
  values?: Answers | SharedQuestionnaire;
  compact?: boolean;
  children?: ReactNode;
  progress?: readonly [number, number];
  open: boolean;
  onToggle: () => void;
}) {
  const count = fields ? fields.filter(([key]) => typeof values?.[key] === "string" && Boolean((values?.[key] as string).trim())).length : undefined;
  const shownProgress = progress ?? (count === undefined ? undefined : [count, fields?.length ?? 0]);
  return <section className={questionnaireSection}>
    <button type="button" className={questionnaireSectionHeader} aria-expanded={open} onClick={onToggle}>
      <span className={questionnaireSectionTitle}>{open ? <UpOutlined /> : <DownOutlined />}{title}</span>
      {shownProgress && <span className={questionnaireCount}>{shownProgress[0]} / {shownProgress[1]}</span>}
    </button>
    {open && <div className={compact ? questionnaireCompact : undefined}>
      {fields && values && <TextFields fields={fields} values={values} />}
      {children}
    </div>}
  </section>;
}

const Questionnaire = () => {
  const { t } = useTranslation("questionnaire");
  const selfSections = t("sections", { returnObjects: true }) as unknown as SectionDefinition[];
  const coupleSections = t("coupleSections", { returnObjects: true }) as unknown as CoupleSectionDefinition[];
  const personalCoupleFields = t("personalCoupleFields", { returnObjects: true }) as unknown as Field[];
  const sharedFields = t("sharedFields", { returnObjects: true }) as unknown as Field[];
  const { kind: rawKind } = useParams();
  const kind: Kind = rawKind === "partner" || rawKind === "couple" ? rawKind : "me";
  const navigate = useNavigate();
  const [couple, setCouple] = useState<Couple | null>(null);
  const [ownId, setOwnId] = useState<string>();
  const [self, setSelf] = useState<SelfQuestionnaire>({});
  const [personalCouple, setPersonalCouple] = useState<CoupleQuestionnaire>({});
  const [personalCoupleVersion, setPersonalCoupleVersion] = useState<string | null>(null);
  const [shared, setShared] = useState<SharedQuestionnaire>({});
  const [spaceName, setSpaceName] = useState("");
  const [togetherSince, setTogetherSince] = useState("");
  const [weddingDate, setWeddingDate] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [messageApi, messageContext] = message.useMessage();
  const [retry, setRetry] = useState(0);
  const [editing, setEditing] = useState(false);
  const [exitWarningOpen, setExitWarningOpen] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const [editTab, setEditTab] = useState<string>("taste_and_preferences");
  const [backup, setBackup] = useState<{ self: SelfQuestionnaire; personalCouple: CoupleQuestionnaire; shared: SharedQuestionnaire }>();

  useEffect(() => {
    let active = true;
    Promise.all([getMyCouple(), getMyProfile()]).then(([result, profile]) => {
      if (!active) return;
      const member = result.members.find(item => item.id === profile.id);
      setCouple(result);
      setOwnId(profile.id);
      setSelf(member?.questionnaire ?? profile.questionnaire ?? {});
      setPersonalCouple(flattenCoupleQuestionnaire(profile.couple_questionnaire ?? member?.couple_questionnaire));
      setPersonalCoupleVersion(profile.couple_questionnaire_version ?? null);
      setShared(result.questionnaire ?? {});
      setSpaceName(result.title);
      setTogetherSince(result.together_since);
      setWeddingDate(result.wedding_date);
      setError("");
    }).catch((caught: unknown) => {
      if (!active) return;
      if (caught instanceof ApiError && caught.status === 401) navigate(`/login?next=${encodeURIComponent(`/questions/${kind}`)}`, { replace: true });
      else setError(getCloudError(caught));
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [kind, navigate, retry]);

  const partner = couple?.members.find(member => member.id !== ownId);
  const ownMember = couple?.members.find(member => member.id === ownId);
  const ownName = ownMember?.display_name || t("title.me");
  const partnerName = partner?.display_name || t("ui.partnerFallback");
  const partnerPersonal = flattenCoupleQuestionnaire(partner?.couple_questionnaire);
  const title = kind === "me" ? t("title.me") : kind === "partner" ? t("title.partner", { name: partner?.display_name ?? t("ui.partnerFallback") }) : t("title.couple");
  const tabs = kind === "couple"
    ? [{ key: "dates", title: t("ui.importantDates") }, ...coupleSections.map(section => ({ key: section.key, title: section.title })), { key: "custom", title: t("ui.other") }]
    : [...selfSections.map(section => ({ key: section.key, title: section.title })), { key: "custom", title: t("ui.other") }, { key: "personal", title: t("ui.personalAnswers") }];
  const selectedSection = selfSections.find(section => section.key === editTab);
  const activeFields = kind === "couple" && editTab === "shared" ? sharedFields : editTab === "personal" ? personalCoupleFields : selectedSection?.fields;
  const activeValues = kind === "couple" && editTab === "shared" ? shared : editTab === "personal" ? personalCouple : selectedSection ? self[selectedSection.key] ?? {} : {};
  const customItems = kind === "couple" ? shared.custom_questions ?? [] : self.custom_questions ?? [];
  const activeCoupleSection = coupleSections.find(section => section.key === editTab);
  const activeProgress = kind === "couple" && editTab === "dates"
    ? [Number(Boolean(togetherSince)) + Number(Boolean(weddingDate)), 2]
    : kind === "couple" && activeCoupleSection
      ? [activeCoupleSection.fields.filter(([key, , source]) => source === "shared" ? Boolean(shared[key]) : Boolean(personalCouple[key])).length, activeCoupleSection.fields.length]
    : editTab === "custom"
    ? [customItems.filter(item => item.question.trim() && item.answer.trim()).length, customItems.length]
    : [activeFields?.filter(([key]) => typeof activeValues[key] === "string" && Boolean((activeValues[key] as string).trim())).length ?? 0, activeFields?.length ?? 0];

  const isSectionOpen = (key: string, defaultOpen = true) => openSections[`${kind}:${key}`] ?? defaultOpen;
  const toggleSection = (key: string, defaultOpen = true) => setOpenSections(previous => {
    const stateKey = `${kind}:${key}`;
    return { ...previous, [stateKey]: !(previous[stateKey] ?? defaultOpen) };
  });

  const changedSections = () => {
    if (!backup) return [];
    if (kind === "couple") {
      const changed = coupleSections.filter(section => section.fields.some(([key, , source]) => source === "shared"
        ? answerChanged(backup.shared[key] as string | null | undefined, shared[key] as string | null | undefined)
        : answerChanged(backup.personalCouple[key], personalCouple[key]))).map(section => section.key);
      if (questionsChanged(backup.shared.custom_questions, shared.custom_questions)) changed.push("custom");
      return changed;
    }
    const changed = selfSections.filter(section => section.fields.some(([key]) => answerChanged(
      backup.self[section.key]?.[key], self[section.key]?.[key],
    ))).map(section => section.key as string);
    if (questionsChanged(backup.self.custom_questions, self.custom_questions)) changed.push("custom");
    if (personalCoupleFields.some(([key]) => answerChanged(backup.personalCouple[key], personalCouple[key]))) changed.push("personal");
    return changed;
  };

  const save = async () => {
    if (saving) return;
    const custom = kind === "couple" ? shared.custom_questions ?? [] : self.custom_questions ?? [];
    if (custom.some(item => !item.question.trim() || !item.answer.trim())) {
      setError(t("ui.incompleteQuestion"));
      return;
    }
    if (kind === "couple" && !spaceName.trim()) { setError(t("ui.requiredSpaceName")); setEditTab("dates"); return; }
    if (kind === "couple" && !togetherSince) { setError(t("ui.requiredDate")); setEditTab("dates"); return; }
    const personalChanged = JSON.stringify(personalCouple) !== JSON.stringify(backup?.personalCouple);
    if (personalChanged && !personalCoupleVersion) { setError(t("ui.coupleAnswersUnavailable")); return; }
    const sectionsToOpen = changedSections();
    setSaving(true);
    setError("");
    try {
      if (kind === "couple") {
        const changes: Partial<Pick<Couple, "title" | "together_since" | "wedding_date">> = {};
        if (spaceName.trim() !== couple?.title) changes.title = spaceName.trim();
        if (togetherSince !== couple?.together_since) changes.together_since = togetherSince;
        if (weddingDate !== couple?.wedding_date) changes.wedding_date = weddingDate;
        const updated = await updateCoupleQuestionnaire(shared, changes);
        setShared(updated.questionnaire ?? {});
        setCouple(updated);
        setSpaceName(updated.title);
        if (personalChanged) {
          const profile = await updateMyQuestionnaires(self, personalCouple, personalCoupleVersion!);
          setPersonalCoupleVersion(profile.couple_questionnaire_version ?? null);
        }
      } else {
        const profile = await updateMyQuestionnaires(self, personalChanged ? personalCouple : undefined, personalCoupleVersion ?? undefined);
        setPersonalCoupleVersion(profile.couple_questionnaire_version ?? null);
      }
      messageApi.success(t("ui.saved"));
      setOpenSections(previous => {
        const next = { ...previous };
        for (const section of sectionsToOpen) next[`${kind}:${section}`] = true;
        return next;
      });
      setEditing(false);
      window.scrollTo(0, 0);
    } catch (caught: unknown) {
      if (caught instanceof ApiError && caught.status === 401) navigate(`/login?next=${encodeURIComponent(`/questions/${kind}`)}`, { replace: true });
      else setError(getCloudError(caught));
    } finally { setSaving(false); }
  };

  const updateSelf = (section: keyof SelfQuestionnaire, key: string, value: string) => {
    setSelf(previous => ({ ...previous, [section]: { ...previous[section] as Answers, [key]: value.trim() ? value : null } }));
  };

  const startEditing = () => {
    setBackup({ self: structuredClone(self), personalCouple: structuredClone(personalCouple), shared: structuredClone(shared) });
    setEditTab(kind === "couple" ? "dates" : "taste_and_preferences");
    setEditing(true);
  };

  const changeCustomQuestions = (items: CustomQuestion[]) => {
    if (kind === "couple") setShared(previous => ({ ...previous, custom_questions: items }));
    else setSelf(previous => ({ ...previous, custom_questions: items }));
  };

  const addCustomQuestion = () => {
    changeCustomQuestions([...customItems, { question: "", answer: "" }]);
    setEditTab("custom");
    window.scrollTo(0, 0);
  };

  const cancelEditing = () => {
    setExitWarningOpen(false);
    if (backup) {
      setSelf(backup.self);
      setPersonalCouple(backup.personalCouple);
      setShared(backup.shared);
      if (couple) { setSpaceName(couple.title); setTogetherSince(couple.together_since); setWeddingDate(couple.wedding_date); }
    }
    setError("");
    setEditing(false);
  };

  const handleBackFromEditing = () => {
    const importantChanged = kind === "couple" && couple !== null && (
      spaceName !== couple.title || togetherSince !== couple.together_since || weddingDate !== couple.wedding_date
    );
    if (changedSections().length > 0 || importantChanged) setExitWarningOpen(true);
    else cancelEditing();
  };

  return <div className={page}>
    {messageContext}
    <Background page={couple?.my_role ?? "creator"} />
    <Header type="backLogo" onBack={editing ? handleBackFromEditing : undefined} rightAction={editing ? <button type="button" className={questionnaireAddButton} onClick={addCustomQuestion}><PlusOutlined /> {t("ui.question")}</button> : undefined} />
    <main className={questionnaireContent} style={editing ? { paddingBottom: 170 } : undefined}>
      <div className={questionnaireTitleRow}>
        <h1>{editing ? kind === "couple" ? t("title.editCouple") : t("title.editMe") : title}</h1>
        {!loading && couple && kind !== "partner" && !editing && <button type="button" className={questionnaireEditButton} aria-label={t("ui.edit")} onClick={startEditing}><EditOutlined /></button>}
      </div>
      {loading && <Spin size="large" />}
      {error && <Alert type="error" showIcon message={error} action={!couple ? <Button onClick={() => { setLoading(true); setRetry(value => value + 1); }}>{t("ui.retry")}</Button> : undefined} />}
      {!loading && couple && editing && <>
        <nav className={questionnaireTabs} aria-label={t("ui.tabsLabel")}>
          <span className={questionnaireTabCount}>{String(activeProgress[0]).padStart(2, "0")} / {String(activeProgress[1]).padStart(2, "0")}</span>
          {tabs.map(tab => <button key={tab.key} type="button" className={tab.key === editTab ? questionnaireTabActive : questionnaireTab} aria-current={tab.key === editTab ? "page" : undefined} onClick={() => { setEditTab(tab.key); window.scrollTo(0, 0); }}>{tab.title}</button>)}
        </nav>
        {kind === "couple" ? editTab === "dates" ? <div className={coupleEditorFields}>
          <label className={coupleEditorField}><span className={coupleEditorLabel}>{t("ui.spaceName")} *</span><Input value={spaceName} onChange={event => setSpaceName(event.target.value)} status={spaceName.trim() ? undefined : "error"} /></label>
          <label className={coupleEditorField}><span className={coupleEditorLabel}>{t("ui.relationshipStart")} *</span><DatePicker className={coupleDateInput} value={togetherSince ? dayjs(togetherSince) : null} onChange={value => setTogetherSince(value?.format("YYYY-MM-DD") ?? "")} format="DD.MM.YYYY" allowClear /></label>
          <label className={coupleEditorField}><span className={coupleEditorLabel}>{t("ui.weddingDate")}</span><DatePicker className={coupleDateInput} value={weddingDate ? dayjs(weddingDate) : null} onChange={value => setWeddingDate(value?.format("YYYY-MM-DD") ?? null)} format="DD.MM.YYYY" allowClear /></label>
        </div> : activeCoupleSection ? <div className={coupleEditorFields}>{activeCoupleSection.fields.map(([key, label, source]) => <div className={coupleEditorField} key={key}>
          <span className={coupleEditorLabel}>{label}</span>
          {source === "shared" ? <Input.TextArea value={typeof shared[key] === "string" ? shared[key] as string : ""} maxLength={400} showCount autoSize={{ minRows: 2, maxRows: 8 }} onChange={event => { setShared(previous => ({ ...previous, [key]: event.target.value.trim() ? event.target.value : null })); }} />
            : <>
              <label className={coupleEditorPerson}><span className={coupleEditorPersonLabel}>{ownName}</span><Input.TextArea value={personalCouple[key] ?? ""} maxLength={400} showCount autoSize={{ minRows: 2, maxRows: 8 }} onChange={event => { setPersonalCouple(previous => ({ ...previous, [key]: event.target.value.trim() ? event.target.value : null })); }} /></label>
              {typeof partnerPersonal[key] === "string" && partnerPersonal[key]?.trim() && <label className={coupleEditorPerson}><span className={coupleEditorPersonLabel}>{partnerName}</span><Input.TextArea value={partnerPersonal[key] ?? ""} autoSize={{ minRows: 2, maxRows: 8 }} disabled /></label>}
            </>}
        </div>)}</div> : <EditCustomQuestions items={customItems} onChange={changeCustomQuestions} />
          : editTab === "custom" ? <EditCustomQuestions items={customItems} onChange={changeCustomQuestions} />
          : activeFields && <EditFields fields={activeFields} values={activeValues} onChange={(key, value) => {
            if (editTab === "personal") setPersonalCouple(previous => ({ ...previous, [key]: value.trim() ? value : null }));
            else if (selectedSection) updateSelf(selectedSection.key, key, value);
          }} />}
      </>}
      {!loading && couple && !editing && <>
        {kind === "me" && <>
          {selfSections.map(section => <Section title={section.title} fields={section.fields} values={self[section.key] ?? {}} compact={section.key === "taste_and_preferences"} key={section.key} open={isSectionOpen(section.key)} onToggle={() => toggleSection(section.key)} />)}
          <Section title={t("ui.other")} progress={[(self.custom_questions ?? []).filter(item => item.question && item.answer).length, self.custom_questions?.length ?? 0]} open={isSectionOpen("custom")} onToggle={() => toggleSection("custom")}>
            <CustomQuestions items={self.custom_questions ?? []} />
          </Section>
          <Section title={t("ui.personalAnswers")} fields={personalCoupleFields} values={personalCouple} open={isSectionOpen("personal")} onToggle={() => toggleSection("personal")} />
        </>}
        {kind === "partner" && (partner ? <>
          {selfSections.map(section => <Section title={section.title} fields={section.fields} values={partner.questionnaire?.[section.key] ?? {}} compact={section.key === "taste_and_preferences"} key={section.key} open={isSectionOpen(section.key)} onToggle={() => toggleSection(section.key)} />)}
          <Section title={t("ui.other")} progress={[(partner.questionnaire?.custom_questions ?? []).filter(item => item.question && item.answer).length, partner.questionnaire?.custom_questions?.length ?? 0]} open={isSectionOpen("custom")} onToggle={() => toggleSection("custom")}><CustomQuestions items={partner.questionnaire?.custom_questions ?? []} /></Section>
          <Section title={t("ui.partnerAnswers")} fields={personalCoupleFields} values={partnerPersonal} open={isSectionOpen("personal")} onToggle={() => toggleSection("personal")} />
        </> : <Typography.Paragraph>{t("ui.partnerNotJoined")}</Typography.Paragraph>)}
        {kind === "couple" && <>
          <div className={coupleDates}>
            <div className={coupleDateRow}><HeartOutlined className={coupleDateIcon} aria-hidden="true" /><div className={coupleDateText}><span className={coupleDateLabel}>{t("ui.relationshipStart")}</span><span>{formatCoupleDate(couple.together_since)}</span></div></div>
            {couple.wedding_date && <div className={coupleDateRow}><RubyOutlined className={coupleDateIcon} aria-hidden="true" /><div className={coupleDateText}><span className={coupleDateLabel}>{t("ui.weddingDate")}</span><span>{formatCoupleDate(couple.wedding_date)}</span></div></div>}
          </div>
          <div className={coupleReadSections}>
            {coupleSections.map(section => <CoupleReadSection key={section.key} section={section} shared={shared} ownAnswers={personalCouple} partnerAnswers={partnerPersonal} ownName={ownName} partnerName={partnerName} open={isSectionOpen(section.key, false)} onToggle={() => toggleSection(section.key, false)} />)}
            <Section title={t("ui.other")} progress={[(shared.custom_questions ?? []).filter(item => item.question && item.answer).length, shared.custom_questions?.length ?? 0]} open={isSectionOpen("custom", false)} onToggle={() => toggleSection("custom", false)}><CustomQuestions items={shared.custom_questions ?? []} /></Section>
          </div>
        </>}
      </>}
    </main>
    {editing && couple && <div className={couple.my_role === "invitee" ? questionnaireSaveBarInvitee : questionnaireSaveBar} data-message-clearance="save-bar">
      <button type="button" className={questionnaireSaveButton} disabled={saving} onClick={save}>{saving ? t("ui.saving") : t("ui.saveChanges")}</button>
    </div>}
    {couple && <Footer role={couple.my_role} members={couple.members} daysTogether={couple.days_together} withNavigation />}
    <WarningModal
      open={exitWarningOpen}
      onClose={() => setExitWarningOpen(false)}
      title={t("exitWarning.title")}
      image={{ src: unsavedQuestionnaireImage }}
      actions={[
        { label: t("exitWarning.stay"), variant: "secondary", onClick: () => setExitWarningOpen(false) },
        { label: t("exitWarning.leave"), onClick: cancelEditing },
      ]}
    >
      {t("exitWarning.description")}
    </WarningModal>
  </div>;
};

export default Questionnaire;
