import { style } from "@vanilla-extract/css";
import { colors } from "../tokens/colors.css";

export const input = style({
    border: `1px solid ${colors.border.primary}`,
    borderRadius: '16px',

    selectors: {
        '&:global(.ant-input-status-error)': {
            borderColor: colors.status.error,
        },

        '&:global(.ant-input-affix-wrapper-status-error)': {
            borderColor: colors.status.error,
        },

        '&:global(.ant-input-affix-wrapper-status-error:hover)': {
            borderColor: colors.status.errorHover,
        },

        '&:global(.ant-input-status-error:hover)': {
            borderColor: colors.status.errorHover,
        },
    },
});

export const datePicker = style({
    border: `1px solid ${colors.border.primary}`,
    borderRadius: '16px',

    width: '100%',

    selectors: {
        '&:global(.ant-input-status-error)': {
            borderColor: colors.status.error,
        },

        '&:global(.ant-input-affix-wrapper-status-error)': {
            borderColor: colors.status.error,
        },

        '&:global(.ant-input-affix-wrapper-status-error:hover)': {
            borderColor: colors.status.errorHover,
        },

        '&:global(.ant-input-status-error:hover)': {
            borderColor: colors.status.errorHover,
        },
    },
});

export const link = style({
    color: colors.link.primary,
    textDecoration: 'underline',
    textDecorationColor: colors.link.primary,
})

export const footer = style({
    height: '64px',
    minHeight: '64px',
    width: '100%',
    background: '#FDC4E7',
    borderTopRightRadius: '16px',
    borderTopLeftRadius: '16px',

    position: 'fixed',
    zIndex: 11,
    bottom: '0',
    left: '0',

    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',

    backdropFilter: 'blur(4px)',

    boxShadow: '0px 4px 24px 0px #00000026'

});

export const yellowFooter = style([
    footer,
    {
        background: '#FFF2D9'
    }
]);

export const pinkFooter = style([
    footer,
    {
        background: '#FDC4E7'
    }
]);

export const spaceFooterNavigation = style({
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxSizing: 'border-box',
    paddingLeft: '18px',
    paddingRight: '14px',
});

export const desktopNavigation = style({ display: 'none' });

export const desktopNavigationLink = style({
    color: '#292935',
    textDecoration: 'none',
    fontSize: 16,
    fontWeight: 600,
    selectors: {
        '&:hover': { color: '#EA006B' },
        '&[aria-current="page"]': { color: '#EA006B' },
        '&:focus-visible': { outline: '2px solid #EA006B', outlineOffset: 4, borderRadius: 4 },
    },
});

export const headerLogoLink = style({
    display: 'inline-flex',
    alignItems: 'center',
    flexShrink: 0,
    selectors: { '&:focus-visible': { outline: '2px solid #EA006B', outlineOffset: 2, borderRadius: 4 } },
});

export const spaceFooterLink = style({
    width: '44px',
    height: '44px',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    color: '#7B0038',
    fontSize: '28px',
    textDecoration: 'none',
    selectors: {
        '&:hover': { color: '#7B0038' },
        '&:focus-visible': { outline: '2px solid #7B0038', outlineOffset: '2px', borderRadius: '8px' },
    },
});

export const spaceFooterProfileSlot = style({
    width: '87px',
    height: '60px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
});

export const header = style({
    height: '52px',
    width: '100%',
    boxSizing: 'border-box',
    background: 'transparent',
    position: 'sticky',
    top: '0',
    zIndex: 12,
    padding: '6px 16px',

    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '10px',
    transition: 'background-color 180ms ease, box-shadow 180ms ease',
});

export const headerScrolled = style({
    backgroundColor: 'rgba(252, 251, 250, 0.68)',
    WebkitBackdropFilter: 'blur(14px) saturate(1.35)',
    backdropFilter: 'blur(14px) saturate(1.35)',
    boxShadow: '0 1px 0 rgba(123, 0, 56, 0.08)',
});
