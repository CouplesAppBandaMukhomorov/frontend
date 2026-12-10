import { ArrowLeftOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { header, headerLogoLink, headerScrolled } from '../styles/components-styles/common.css';
import { Link, useNavigate } from 'react-router';
import logo from '../assets/logo.svg';
import { useTranslation } from 'react-i18next';
import { iconButton } from '../styles/components-styles/button.css';
import { navigateBack } from '../state/navigateBack';
import { useEffect, useState, type ReactNode } from 'react';

type HeaderProps = {
    type: 'back' | 'backLogo' | 'logo',
    onBack?: () => void,
    rightAction?: ReactNode,
    title?: string,
};

const Header = ({ type, onBack, rightAction, title }: HeaderProps) => {
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const updateScrolled = (event?: Event) => {
            const target = event?.target;
            const nestedScroll = target instanceof Element ? target.scrollTop : 0;
            setScrolled(window.scrollY > 8 || (document.scrollingElement?.scrollTop ?? 0) > 8 || nestedScroll > 8);
        };

        updateScrolled();
        window.addEventListener('scroll', updateScrolled, { capture: true, passive: true });
        return () => window.removeEventListener('scroll', updateScrolled, true);
    }, []);

    const { t } = useTranslation('common');

    const handleBack = onBack ?? (() => navigateBack(navigate));
    const headerClassName = scrolled ? `${header} ${headerScrolled}` : header;

    return (
        <>
            {type === 'backLogo' && (
                <header className={headerClassName}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Button type="text" icon={<ArrowLeftOutlined />} onClick={handleBack} className={iconButton} aria-label={t('back')} />
                        {title ? <strong>{title}</strong> : <Link to="/" className={headerLogoLink} aria-label={t('home')}><img height={40} width={120} src={logo} alt={t('together')} /></Link>}
                    </div>
                    {rightAction && <span>{rightAction}</span>}
                </header>
            )}
            {type === 'back' && (
                <header className={headerClassName}>
                    <Button type="text" icon={<ArrowLeftOutlined />} onClick={handleBack} className={iconButton} aria-label={t('back')} />
                </header>
            )}
            {type === 'logo' && (
                <header className={headerClassName}>
                    <Link to="/" className={headerLogoLink} aria-label={t('home')}><img height={40} width={120} src={logo} alt={t('together')} /></Link>
                    {rightAction && <span>{rightAction}</span>}
                </header>
            )}
        </>
    );
};

export default Header;
