import { CloseOutlined, PlusOutlined } from '@ant-design/icons';
import { Button, Upload } from 'antd';
import { useTranslation } from 'react-i18next';
import { ideasPhotoAccept } from '../hooks/useIdeasPhotoDraft';
import * as styles from '../styles/components-styles/ideas-photo-field.css';
import IdeasPhoto from './IdeasPhoto';

type IdeasPhotoFieldProps = {
  url?: string | null;
  disabled: boolean;
  select: (file: File) => void;
  remove: () => void;
};

export default function IdeasPhotoField({ url, disabled, select, remove }: IdeasPhotoFieldProps) {
  const { t } = useTranslation('ideas');
  return <div className={styles.field}>
    <Upload accept={ideasPhotoAccept} showUploadList={false} disabled={disabled} beforeUpload={file => {
      if (!disabled) select(file);
      return Upload.LIST_IGNORE;
    }}>
      <Button type="text" className={styles.placeholder} aria-label={t('choosePhoto')} disabled={disabled}>
        {url ? <IdeasPhoto url={url} fallback={<PlusOutlined />} /> : <PlusOutlined />}
      </Button>
    </Upload>
    {url && <Button type="text" size="small" className={styles.remove} icon={<CloseOutlined />} aria-label={t('removePhoto')} disabled={disabled} onClick={remove} />}
  </div>;
}
