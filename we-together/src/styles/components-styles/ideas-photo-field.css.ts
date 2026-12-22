import { globalStyle, style } from '@vanilla-extract/css';

export const field = style({ position: 'relative', flex: '0 0 64px', width: 64, height: 64 });
export const placeholder = style({ display: 'grid', placeItems: 'center', width: 64, height: 64, padding: 0, border: '1px dashed #aaa', borderRadius: '16px !important', color: '#aaa', overflow: 'hidden', fontSize: 24 });
globalStyle(`${placeholder} img`, { display: 'block', width: '100%', height: '100%', objectFit: 'contain' });
export const remove = style({ position: 'absolute', top: -8, right: -8, zIndex: 1, width: 22, height: 22, padding: 0, borderRadius: '50%', background: '#fff', color: '#EA006B', boxShadow: '0 1px 5px #0003' });
