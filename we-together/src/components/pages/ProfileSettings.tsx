import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useLocation, useNavigate } from "react-router";
import { Alert, Button, ConfigProvider, DatePicker, Input, Modal, Spin, Upload, message } from "antd";
import { CalendarOutlined, EditOutlined, GoogleOutlined, LinkOutlined, LogoutOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import { avatarAccept, getAvatarFileError, uploadMyAvatar } from "../../api/avatars";
import { ApiError, getCloudError } from "../../api/client";
import { getMyCouple } from "../../api/createCloud";
import type { Couple } from "../../api/createCloud";
import { createInvitation } from "../../api/invitation";
import { disconnectGoogle, getGoogleCalendars, getGoogleConnection, linkGoogleCalendar, startGoogleConnection } from "../../api/google";
import type { GoogleCalendar } from "../../api/google";
import { changeMyPassword, getMyProfile, updateMyProfile } from "../../api/users";
import type { UserProfile, ProfileChanges } from "../../api/users";
import { getCouplePreview } from "../../state/coupleNavigation";
import type { CoupleNavigationState, CouplePreview } from "../../state/coupleNavigation";
import { navigateBack } from "../../state/navigateBack";
import { getRememberedDisplayName, rememberRegisteredUser } from "../../state/currentUser";
import { page } from "../../styles/components-styles/background.css";
import { questionnaireSaveBar, questionnaireSaveBarInvitee, questionnaireSaveButton } from "../../styles/components-styles/questionnaire.css";
import {
  settingsActions, settingsAvatarButton, settingsAvatarEdit, settingsAvatarImage,
  settingsAvatarRow, settingsContent, settingsDivider, settingsField, settingsInput,
  settingsName, settingsTitle, settingsAvatarAction,
} from "../../styles/components-styles/settings.css";
import Background from "../Background";
import CardLink from "../CardLink";
import Footer from "../Footer";
import Header from "../Header";
import Photo from "../Photo";
import WarningModal from "../WarningModal";
import unsavedQuestionnaireImage from "../../assets/unsaved-questionnaire.svg";

type CoupleState =
  | { status: "loading"; couple: CouplePreview | null | undefined }
  | { status: "ready"; couple: Couple | null }
  | { status: "unauthorized" }
  | { status: "error"; message: string; couple: CouplePreview | null | undefined };

const ProfileSettings = () => {
  const { t } = useTranslation("profile");
  const location = useLocation();
  const navigate = useNavigate();
  const initialName = (location.state as CoupleNavigationState | null)?.displayName;
  const [coupleState, setCoupleState] = useState<CoupleState>(() => ({ status: "loading", couple: getCouplePreview(location.state) }));
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [unauthorized, setUnauthorized] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [birthday, setBirthday] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarDraft, setAvatarDraft] = useState<{ file: File; preview: string } | null>(null);
  const avatarFile = avatarDraft?.file;
  const avatarPreview = avatarDraft?.preview;
  const [avatarError, setAvatarError] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [saving, setSaving] = useState(false);
  const [exitWarningOpen, setExitWarningOpen] = useState(false);
  const [googleConnected, setGoogleConnected] = useState<boolean | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendars, setCalendars] = useState<GoogleCalendar[]>([]);
  const [calendarLoading, setCalendarLoading] = useState(false);
  const [calendarSaving, setCalendarSaving] = useState(false);
  const [calendarError, setCalendarError] = useState("");
  const [selectedCalendarId, setSelectedCalendarId] = useState("");
  const [linkedCalendarName, setLinkedCalendarName] = useState("");
  const [invitationUrl, setInvitationUrl] = useState("");
  const [invitationLoading, setInvitationLoading] = useState(false);
  const [retry, setRetry] = useState(0);
  const [messageApi, messageContext] = message.useMessage();

  useEffect(() => {
    if (avatarPreview) return () => URL.revokeObjectURL(avatarPreview);
  }, [avatarPreview]);

  useEffect(() => {
    let active = true;
    getMyCouple().then(
      couple => { if (active) setCoupleState({ status: "ready", couple }); },
      (error: unknown) => {
        if (!active) return;
        if (error instanceof ApiError && error.status === 404 && error.code === "couple_not_found") setCoupleState({ status: "ready", couple: null });
        else if (error instanceof ApiError && error.status === 401) setCoupleState({ status: "unauthorized" });
        else setCoupleState(previous => ({ status: "error", message: getCloudError(error), couple: previous.status === "unauthorized" ? undefined : previous.couple }));
      },
    );
    return () => { active = false; };
  }, [retry]);

  useEffect(() => {
    let active = true;
    getMyProfile().then(result => {
      if (!active) return;
      setProfile(result);
      setName(result.display_name);
      setEmail(result.email);
      setBirthday(result.birthday ?? null);
      setAvatarUrl(result.avatar_url);
      rememberRegisteredUser(result.email, result.display_name);
      setProfileError("");
    }).catch((error: unknown) => {
      if (!active) return;
      if (error instanceof ApiError && error.status === 401) setUnauthorized(true);
      else setProfileError(getCloudError(error));
    }).finally(() => { if (active) setProfileLoading(false); });
    return () => { active = false; };
  }, [retry]);

  useEffect(() => {
    let active = true;
    const callback = new URLSearchParams(location.search).get("google");
    if (callback) sessionStorage.removeItem("google_connect_pending");
    if (callback === "error") setGoogleError(t("settingsPage.googleFailed"));
    getGoogleConnection().then(result => {
      if (active) setGoogleConnected(result.connected);
    }).catch((error: unknown) => {
      if (!active) return;
      if (error instanceof ApiError && error.status === 401) setUnauthorized(true);
      else setGoogleError(getCloudError(error));
    });
    return () => { active = false; };
  }, [location.search, retry, t]);

  if (unauthorized || coupleState.status === "unauthorized") return <Navigate to="/login?next=%2Fprofile%2Fsettings" replace />;

  const couple = coupleState.couple;
  const displayName = profile?.display_name || initialName || couple?.members.find(member => member.role === couple.my_role)?.display_name || getRememberedDisplayName() || "";
  const navigationState: CoupleNavigationState = { role: couple?.my_role, members: couple?.members, daysTogether: couple?.days_together, displayName };
  const normalizedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();
  const emailDirty = !!profile && normalizedEmail !== profile.email.toLowerCase();
  const profileDirty = !!profile && (normalizedName !== profile.display_name || emailDirty || birthday !== (profile.birthday ?? null) || (!avatarFile && avatarUrl !== profile.avatar_url));
  const passwordDirty = Boolean(currentPassword || newPassword);
  const avatarSource = avatarPreview || avatarUrl;
  const avatarInitial = Array.from(name.trim())[0]?.toLocaleUpperCase("ru-RU") || "?";

  const leaveSettings = () => navigateBack(navigate, "/profile", navigationState);
  const handleBack = () => {
    if (saving) return;
    if (profileDirty || passwordDirty || avatarFile) setExitWarningOpen(true);
    else leaveSettings();
  };

  const save = async () => {
    if (!profile || saving || (!profileDirty && !passwordDirty && !avatarFile)) return;
    if (!normalizedName) { setProfileError(t("settingsPage.nameRequired")); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) { setEmailError(t("settingsPage.invalidEmail")); return; }
    if (passwordDirty) {
      if (!currentPassword) { setPasswordError(t("settingsPage.currentPasswordRequired")); return; }
      if (newPassword.length < 8 || newPassword.length > 128) { setPasswordError(t("settingsPage.newPasswordLength")); return; }
    }
    const changes: ProfileChanges = {};
    if (normalizedName !== profile.display_name) changes.display_name = normalizedName;
    if (emailDirty) changes.email = normalizedEmail;
    if (birthday !== (profile.birthday ?? null)) changes.birthday = birthday;
    if (!avatarFile && avatarUrl !== profile.avatar_url) changes.avatar_url = avatarUrl;
    setSaving(true);
    setProfileError("");
    setEmailError("");
    setPasswordError("");
    setAvatarError("");
    let profileSaved = false;
    let stage: "profile" | "avatar" | "password" = "profile";
    try {
      if (profileDirty) {
        const updated = await updateMyProfile(changes);
        setProfile(updated);
        setName(updated.display_name);
        setEmail(updated.email);
        setBirthday(updated.birthday ?? null);
        setAvatarUrl(updated.avatar_url);
        rememberRegisteredUser(updated.email, updated.display_name);
        profileSaved = true;
      }
      if (avatarFile) {
        stage = "avatar";
        const uploadedUrl = await uploadMyAvatar(avatarFile);
        setProfile(current => current ? { ...current, avatar_url: uploadedUrl } : current);
        setAvatarUrl(uploadedUrl);
        setAvatarDraft(null);
        profileSaved = true;
      }
      if (passwordDirty) {
        stage = "password";
        await changeMyPassword(currentPassword, newPassword);
        setCurrentPassword("");
        setNewPassword("");
      }
      messageApi.success(t("settingsPage.saved"));
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) setUnauthorized(true);
      else if (stage === "avatar") {
        const code = error instanceof ApiError ? error.code : undefined;
        setAvatarError(t(error instanceof ApiError && error.status === 413 ? "settingsPage.photoTooLarge"
          : code === "avatar_invalid" ? "settingsPage.invalidPhoto" : "settingsPage.photoUploadFailed"));
        if (profileSaved) messageApi.info(t("settingsPage.profileSavedAvatarFailed"));
      } else if (stage === "password") {
        setPasswordError(error instanceof ApiError && error.code === "invalid_current_password"
          ? t("settingsPage.invalidCurrentPassword")
          : getCloudError(error));
        if (profileSaved) messageApi.info(t("settingsPage.profileSavedPasswordFailed"));
      } else if (error instanceof ApiError && error.code === "email_already_registered") {
        setEmailError(t("settingsPage.emailTaken"));
      } else setProfileError(getCloudError(error));
    } finally { setSaving(false); }
  };

  const connectGoogle = async () => {
    if (googleLoading) return;
    setGoogleLoading(true);
    setGoogleError("");
    try {
      const { authorization_url } = await startGoogleConnection();
      sessionStorage.setItem("google_connect_pending", "1");
      window.location.assign(authorization_url);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) setUnauthorized(true);
      else setGoogleError(getCloudError(error));
      setGoogleLoading(false);
    }
  };

  const confirmDisconnect = () => Modal.confirm({
    title: t("settingsPage.disconnectTitle"),
    content: t("settingsPage.disconnectWarning"),
    okText: t("settingsPage.disconnect"),
    okButtonProps: { danger: true },
    cancelText: t("settingsPage.cancel"),
    onOk: async () => {
      try {
        await disconnectGoogle();
        setGoogleConnected(false);
        setLinkedCalendarName("");
        messageApi.success(t("settingsPage.disconnected"));
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) setUnauthorized(true);
        else setGoogleError(getCloudError(error));
        throw error;
      }
    },
  });

  const createLink = async () => {
    if (invitationLoading) return;
    setInvitationLoading(true);
    try {
      const invitation = await createInvitation();
      setInvitationUrl(`${window.location.origin}/cloud/join?code=${encodeURIComponent(invitation.code)}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) setUnauthorized(true);
      else messageApi.error(getCloudError(error));
    } finally { setInvitationLoading(false); }
  };

  const openCalendars = async () => {
    setCalendarOpen(true);
    setCalendarLoading(true);
    setCalendarError("");
    setCalendars([]);
    setSelectedCalendarId("");
    try {
      const items = await getGoogleCalendars();
      setCalendars(items);
      setSelectedCalendarId(current => items.some(item => item.id === current) ? current : items.find(item => item.primary)?.id ?? items[0]?.id ?? "");
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) setUnauthorized(true);
      else setCalendarError(getCloudError(error));
    } finally { setCalendarLoading(false); }
  };

  const saveCalendar = async () => {
    if (!selectedCalendarId || calendarSaving) return;
    setCalendarSaving(true);
    setCalendarError("");
    try {
      const linked = await linkGoogleCalendar(selectedCalendarId);
      setLinkedCalendarName(linked.summary || calendars.find(item => item.id === selectedCalendarId)?.summary || "");
      setCalendarOpen(false);
      messageApi.success(t("settingsPage.calendarSaved"));
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) setUnauthorized(true);
      else setCalendarError(getCloudError(error));
    } finally { setCalendarSaving(false); }
  };

  const chooseAvatar = (file: File) => {
    if (saving) return;
    const error = getAvatarFileError(file);
    if (error) { setAvatarError(t(`settingsPage.${error}`)); return; }
    setAvatarError("");
    setProfileError("");
    setAvatarUrl(profile?.avatar_url ?? null);
    setAvatarDraft({ file, preview: URL.createObjectURL(file) });
  };

  return <div className={page}>
    {messageContext}
    {couple !== undefined && <Background page={couple?.my_role ?? "creator"} />}
    <Header type="backLogo" onBack={handleBack} />
    <main className={settingsContent}>
      <h1 className={settingsTitle}>{t("settings")}</h1>
      {profileLoading && <Spin aria-label={t("settingsPage.loading")} />}
      {profileError && <Alert type="error" showIcon message={profileError} />}
      {!profileLoading && !profile && <Button onClick={() => { setProfileLoading(true); setRetry(value => value + 1); }}>{t("retry")}</Button>}
      {profile && <ConfigProvider componentDisabled={saving}>
        <div className={settingsAvatarRow}>
          <Upload accept={avatarAccept} showUploadList={false} beforeUpload={file => { chooseAvatar(file); return Upload.LIST_IGNORE; }}>
            <Button type="text" className={settingsAvatarButton} aria-label={t("settingsPage.editAvatar")}>
              {avatarSource ? <Photo className={settingsAvatarImage} url={avatarSource} fallback={avatarInitial} /> : avatarInitial}
              <span className={settingsAvatarEdit}><EditOutlined /></span>
            </Button>
          </Upload>
          <Input className={`${settingsInput} ${settingsName}`} value={name} onChange={event => setName(event.target.value)} maxLength={100} status={normalizedName ? undefined : "error"} aria-label={t("settingsPage.name")} />
        </div>
        {avatarError && <Alert type="error" showIcon message={avatarError} />}
        <span>{t("settingsPage.photoRequirements")}</span>
        {avatarFile && <Button type="link" className={settingsAvatarAction} onClick={() => { setAvatarDraft(null); setAvatarError(""); }}>{t("settingsPage.cancelPhoto")}</Button>}
        {!avatarFile && avatarUrl && <Button type="link" className={settingsAvatarAction} onClick={() => { setAvatarUrl(null); setAvatarError(""); }}>{t("settingsPage.removeAvatar")}</Button>}
        <label className={settingsField}><span>{t("settingsPage.birthday")}</span>
          <DatePicker className={settingsInput} value={birthday ? dayjs(birthday) : null} onChange={date => setBirthday(date?.format("YYYY-MM-DD") ?? null)} format="DD.MM.YYYY" inputReadOnly={false} disabledDate={date => date.isAfter(dayjs(), "day")} allowClear placeholder={t("settingsPage.birthdayPlaceholder")} />
        </label>
        <label className={settingsField}><span>Email</span><Input className={settingsInput} type="email" value={email} onChange={event => { setEmail(event.target.value); setEmailError(""); }} autoComplete="email" maxLength={320} status={emailError ? "error" : undefined} /></label>
        {emailError && <Alert type="error" showIcon message={emailError} />}
        <div className={settingsDivider} />
        <label className={settingsField}><span>{t("settingsPage.oldPassword")}</span><Input.Password className={settingsInput} value={currentPassword} onChange={event => { setCurrentPassword(event.target.value); setPasswordError(""); }} autoComplete="current-password" status={passwordError ? "error" : undefined} placeholder={t("settingsPage.passwordPlaceholder")} /></label>
        <label className={settingsField}><span>{t("settingsPage.newPassword")}</span><Input.Password className={settingsInput} value={newPassword} onChange={event => { setNewPassword(event.target.value); setPasswordError(""); }} autoComplete="new-password" maxLength={128} status={passwordError ? "error" : undefined} placeholder={t("settingsPage.passwordPlaceholder")} /></label>
        {passwordError && <Alert type="error" showIcon message={passwordError} />}
        <div className={settingsDivider} />
        {googleError && <><Alert type="error" showIcon message={googleError} /><Button onClick={() => { setGoogleError(""); setRetry(value => value + 1); }}>{t("retry")}</Button></>}
        <div className={settingsActions}>
          <CardLink leftIcon={<GoogleOutlined />} menuTitle={googleConnected ? t("settingsPage.googleConnected") : t("settingsPage.googleConnect")} menuDescription={googleConnected ? t("settingsPage.googleConnectedDescription") : t("settingsPage.googleDescription")} color="#7B0038" onClick={googleConnected ? confirmDisconnect : connectGoogle} disabled={saving || googleLoading || googleConnected === null} />
          {googleConnected && couple && <CardLink leftIcon={<CalendarOutlined />} menuTitle={t("settingsPage.chooseCalendar")} menuDescription={linkedCalendarName || t("settingsPage.chooseCalendarDescription")} color="#7B0038" onClick={openCalendars} disabled={saving} />}
          {couple && <CardLink leftIcon={<LinkOutlined />} menuTitle={t("settingsPage.invitationTitle")} menuDescription={t("settingsPage.invitationDescription")} color="#7B0038" onClick={createLink} disabled={saving || invitationLoading} />}
          {couple && <CardLink leftIcon={<LogoutOutlined />} menuTitle={t("settingsPage.leaveTitle")} menuDescription={t("settingsPage.leaveUnavailable")} color="#FF4D4F" onClick={() => {}} disabled />}
        </div>
      </ConfigProvider>}
      {coupleState.status === "error" && <><Alert type="error" showIcon message={coupleState.message} /><Button onClick={() => setRetry(value => value + 1)}>{t("retry")}</Button></>}
    </main>
    {profile && <div className={couple?.my_role === "invitee" ? questionnaireSaveBarInvitee : questionnaireSaveBar} data-message-clearance="save-bar">
      <Button type="text" className={questionnaireSaveButton} disabled={saving} onClick={save}>{saving ? t("settingsPage.saving") : t("settingsPage.save")}</Button>
    </div>}
    {couple !== undefined && <Footer role={couple?.my_role} displayName={displayName} members={couple?.members} daysTogether={couple?.days_together} withNavigation={Boolean(couple)} />}
    <WarningModal
      open={exitWarningOpen}
      onClose={() => setExitWarningOpen(false)}
      title={t("settingsPage.exitWarning.title")}
      image={{ src: unsavedQuestionnaireImage }}
      actions={[
        { label: t("settingsPage.exitWarning.stay"), variant: "secondary", onClick: () => setExitWarningOpen(false) },
        { label: t("settingsPage.exitWarning.leave"), onClick: leaveSettings },
      ]}
    >
      {t("settingsPage.exitWarning.description")}
    </WarningModal>
    <Modal title={t("settingsPage.invitationTitle")} open={!!invitationUrl} onCancel={() => setInvitationUrl("")} footer={<Button type="primary" onClick={async () => { try { await navigator.clipboard.writeText(invitationUrl); messageApi.success(t("settingsPage.linkCopied")); } catch { messageApi.error(t("settingsPage.copyFailed")); } }}>{t("settingsPage.copyLink")}</Button>}>
      <Input value={invitationUrl} readOnly aria-label={t("settingsPage.invitationTitle")} />
    </Modal>
    <Modal title={t("settingsPage.chooseCalendar")} open={calendarOpen} onCancel={() => setCalendarOpen(false)} onOk={saveCalendar} okText={t("settingsPage.linkCalendar")} okButtonProps={{ disabled: !selectedCalendarId, loading: calendarSaving }} cancelText={t("settingsPage.cancel")}>
      {calendarLoading && <Spin aria-label={t("settingsPage.loadingCalendars")} />}
      {calendarError && <Alert type="error" showIcon message={calendarError} style={{ marginBottom: 12 }} />}
      {!calendarLoading && calendars.length === 0 && !calendarError && <p>{t("settingsPage.noCalendars")}</p>}
      {!calendarLoading && calendars.map(calendar => <label key={calendar.id} style={{ display: "flex", gap: 10, alignItems: "center", padding: "10px 0", cursor: "pointer" }}>
        <input type="radio" name="google-calendar" checked={selectedCalendarId === calendar.id} onChange={() => setSelectedCalendarId(calendar.id)} />
        <span>{calendar.summary}</span>
      </label>)}
    </Modal>
  </div>;
};

export default ProfileSettings;
