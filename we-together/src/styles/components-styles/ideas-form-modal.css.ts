import { globalStyle, style } from '@vanilla-extract/css';

export const formModal = style({});
globalStyle(`${formModal}.ant-modal .ant-modal-container`, { padding: 0 });
export const sheet = style({ display: 'flex', flexDirection: 'column', boxSizing: 'border-box', width: '100%', paddingTop: 14, color: '#292935' });
export const handle = style({ alignSelf: 'center' });
export const title = style({ margin: '18px 20px 0', textAlign: 'center', fontSize: 16, lineHeight: '22px', fontWeight: 700 });
export const body = style({ padding: '22px 20px 0', textAlign: 'left' });
