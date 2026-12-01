import {
  RightOutlined,
} from '@ant-design/icons';
import { arrow, card, content, description, icon, title } from '../styles/components-styles/profile.css';

type Props = {
    leftIcon: React.ReactNode,
    menuTitle: string,
    menuDescription: string,
    color: string,
    onClick: () => void,
    disabled?: boolean,
}

const CardLink = ({leftIcon, menuTitle, menuDescription, color, onClick, disabled = false}: Props) => {
  return (
    <button type="button" className={card} onClick={onClick} disabled={disabled}>
      <span className={icon} style={{ color }} aria-hidden="true">
        {leftIcon}
      </span>
      <span className={content}>
        <span className={title}>{menuTitle}</span>
        <span className={description}>{menuDescription}</span>
      </span>
      <RightOutlined className={arrow} style={{ color }} aria-hidden="true" />
    </button>
  );
};

export default CardLink;
