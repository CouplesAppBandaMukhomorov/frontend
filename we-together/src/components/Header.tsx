import { ArrowLeftOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { header } from '../styles/components-styles/common.css';
import { useNavigate } from 'react-router';
import logo from '../assets/logo.svg';
import { useTranslation } from 'react-i18next';
import { iconButton } from '../styles/components-styles/button.css';
import { navigateBack } from '../state/navigateBack';
import type { ReactNode } from 'react';

type HeaderProps = {
    type: 'back' | 'backLogo' | 'logo',
    onBack?: () => void,
    rightAction?: ReactNode,
    title?: string,
};

const Header = ({ type, onBack, rightAction, title }: HeaderProps) => {
    const navigate = useNavigate();

    const { t } = useTranslation('common');

    const handleBack = onBack ?? (() => navigateBack(navigate));

    return (
        <>
            {type === 'backLogo' && (
                <header className={header}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Button type="text" icon={<ArrowLeftOutlined />} onClick={handleBack} className={iconButton} aria-label={t('back')} />
                        {title ? <strong>{title}</strong> : <img height={40} width={120} src={logo} alt={t('together')}></img>}
                    </div>
                    {rightAction && <span>{rightAction}</span>}
                </header>
            )}
            {type === 'back' && (
                <header className={header}>
                    <Button type="text" icon={<ArrowLeftOutlined />} onClick={handleBack} className={iconButton} aria-label={t('back')} />
                </header>
            )}
            {type === 'logo' && (
                <header className={header}>
                    <img height={40} width={120} src={logo} alt={t('together')}></img>
                    {rightAction && <span>{rightAction}</span>}
                </header>
            )}
        </>
    );
};

export default Header;
