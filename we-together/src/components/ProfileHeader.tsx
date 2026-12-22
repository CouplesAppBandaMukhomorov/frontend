import { SettingOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import Photo from "./Photo";
import { Link } from "react-router";
import type { CoupleRole } from "../api/createCloud";
import type { CoupleNavigationState } from "../state/coupleNavigation";
import {
  profileAvatar,
  profileAvatarInvitee,
  profileAvatarImage,
  profileHeader,
  profileName,
  profileSettingsLink,
  profileSettingsLinkInvitee,
} from "../styles/components-styles/profile.css";

type ProfileHeaderProps = {
  name: string;
  role: CoupleRole;
  settingsState?: CoupleNavigationState;
  showSettings?: boolean;
  avatarUrl?: string | null;
};

const ProfileHeader = ({ name, role, settingsState, showSettings = false, avatarUrl }: ProfileHeaderProps) => {
  const { t } = useTranslation("profile");
  const initial = Array.from(name.trim())[0]?.toLocaleUpperCase("ru-RU") || "?";

  return (
    <div className={profileHeader}>
      <span className={role === "invitee" ? profileAvatarInvitee : profileAvatar} aria-hidden="true">
        {avatarUrl ? <Photo url={avatarUrl} className={profileAvatarImage} fallback={initial} /> : initial}
      </span>
      <span className={profileName}>{name}</span>
      {showSettings && (
        <Link
          to="/profile/settings"
          state={settingsState}
          className={role === "invitee" ? profileSettingsLinkInvitee : profileSettingsLink}
          aria-label={t("settings")}
        >
          <SettingOutlined />
        </Link>
      )}
    </div>
  );
};

export default ProfileHeader;
