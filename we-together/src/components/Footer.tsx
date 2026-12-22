import { useEffect, useState } from 'react';
import {
    CalendarFilled,
    CalendarOutlined,
    HomeFilled,
    HomeOutlined,
    ProductFilled,
    ProductOutlined,
} from '@ant-design/icons';
import {
    pinkFooter,
    yellowFooter,
    spaceFooterNavigation,
    desktopNavigation,
    desktopNavigationLink,
    spaceFooterLink,
    spaceFooterProfileSlot,
} from '../styles/components-styles/common.css';
import {
    footerProfileButton,
    footerYellowProfileButton,
    footerCoupleLink,
    footerCreatorFrontCircle,
    footerInviteeBackCircle,
    footerInviteeFrontCircle,
    footerCreatorBackCircle,
} from '../styles/components-styles/button.css';
import { Link, useLocation, useNavigate } from 'react-router';
import type { Couple, CoupleRole } from '../api/createCloud';
import type { CoupleNavigationState } from '../state/coupleNavigation';
import { getMyProfile } from '../api/users';
import type { UserProfile } from '../api/users';
import { profileAvatarImage } from '../styles/components-styles/profile.css';
import Photo from './Photo';
import { getRememberedDisplayName, rememberRegisteredUser } from '../state/currentUser';
import { useTranslation } from 'react-i18next';

type FooterProps = {
    role?: CoupleRole;
    displayName?: string;
    members?: Couple['members'];
    daysTogether?: number | null;
    withNavigation?: boolean;
}

function firstLetter(name: string): string {
    return Array.from(name.trim())[0]?.toLocaleUpperCase('ru-RU') || '?';
}

const Footer = ({ role, displayName, members, daysTogether, withNavigation = false }: FooterProps) => {
    const { t } = useTranslation('common');
    const navigate = useNavigate();
    const location = useLocation();
    const isCalendarPage = location.pathname === '/calendar';
    const isHomePage = location.pathname === '/';
    const isIdeasPage = location.pathname === '/ideas' || location.pathname.startsWith('/ideas/');
    const [profile, setProfile] = useState<UserProfile>();
    const isInvitee = role === 'invitee' || (!role && location.pathname === '/cloud/join');
    const name = profile?.display_name.trim() || displayName?.trim() || getRememberedDisplayName() || '';
    const creator = members?.find(member => member.role === 'creator');
    const invitee = members?.find(member => member.role === 'invitee');
    const creatorName = role === 'creator' ? name : creator?.display_name || '';
    const inviteeName = role === 'invitee' ? name : invitee?.display_name || '';
    const creatorAvatarUrl = role === 'creator' && profile ? profile.avatar_url : creator?.avatar_url;
    const inviteeAvatarUrl = role === 'invitee' && profile ? profile.avatar_url : invitee?.avatar_url;
    const ownAvatarUrl = profile ? profile.avatar_url : members?.find(member => member.role === role)?.avatar_url;
    const creatorAvatar = creatorAvatarUrl ? <Photo url={creatorAvatarUrl} className={profileAvatarImage} fallback={firstLetter(creatorName)} /> : firstLetter(creatorName);
    const inviteeAvatar = inviteeAvatarUrl ? <Photo url={inviteeAvatarUrl} className={profileAvatarImage} fallback={firstLetter(inviteeName)} /> : firstLetter(inviteeName);
    const navigationState: CoupleNavigationState = { role, members, daysTogether, displayName: name };

    useEffect(() => {
        let active = true;

        getMyProfile().then(profile => {
            if (!active) return;
            rememberRegisteredUser(profile.email, profile.display_name);
            setProfile(profile);
        }).catch(() => {
            // При недоступном профиле показываем имя из ответа пары или локального кеша.
        });

        return () => { active = false; };
    }, []);

    const handleProfileClick = () => {
        navigate('/profile', { state: navigationState });
    }

    const profileLink = creator && invitee ? (
                <Link to="/profile" state={navigationState} className={footerCoupleLink} aria-label={`Профиль пары: ${creator.display_name} и ${invitee.display_name}`}>
                    <span className={isInvitee ? footerInviteeFrontCircle : footerCreatorFrontCircle}>
                        {isInvitee ? inviteeAvatar : creatorAvatar}
                    </span>
                    <span className={isInvitee ? footerCreatorBackCircle : footerInviteeBackCircle}>
                        {isInvitee ? creatorAvatar : inviteeAvatar}
                    </span>
                </Link>
            ) : (
                <button
                    type="button"
                    className={isInvitee ? footerYellowProfileButton : footerProfileButton}
                    onClick={handleProfileClick}
                    aria-label={name ? `Профиль ${name}` : 'Профиль'}
                >
                    {ownAvatarUrl ? <Photo url={ownAvatarUrl} className={profileAvatarImage} fallback={firstLetter(name)} /> : firstLetter(name)}
                </button>
            );

    const renderNavigation = (className: string) => (
                <nav className={className} aria-label="Навигация по пространству">
                    <Link to="/calendar" state={navigationState} className={spaceFooterLink} aria-label="Календарь" aria-current={isCalendarPage ? 'page' : undefined}>
                        {isCalendarPage ? <CalendarFilled /> : <CalendarOutlined />}
                    </Link>
                    <Link to="/" state={navigationState} className={spaceFooterLink} aria-label="Главная" aria-current={isHomePage ? 'page' : undefined}>
                        {isHomePage ? <HomeFilled /> : <HomeOutlined />}
                    </Link>
                    <Link to="/ideas" state={navigationState} className={spaceFooterLink} aria-label="Копилка" aria-current={isIdeasPage ? 'page' : undefined}>
                        {isIdeasPage ? <ProductFilled /> : <ProductOutlined />}
                    </Link>
                    <div className={spaceFooterProfileSlot}>{profileLink}</div>
                </nav>
    );

    return (
        <>
            <nav className={desktopNavigation} aria-label={t('navigation')}>
                {withNavigation && <>
                    <Link to="/calendar" state={navigationState} className={desktopNavigationLink} aria-current={isCalendarPage ? 'page' : undefined}>{t('calendar')}</Link>
                    <Link to="/ideas" state={navigationState} className={desktopNavigationLink} aria-current={isIdeasPage ? 'page' : undefined}>{t('ideas')}</Link>
                </>}
                <div className={spaceFooterProfileSlot}>{profileLink}</div>
            </nav>
            <footer className={isInvitee ? yellowFooter : pinkFooter}>
                {withNavigation ? renderNavigation(spaceFooterNavigation) : profileLink}
            </footer>
        </>
    );
};

export default Footer;
