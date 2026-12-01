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
    isolation: 'isolate',

    padding: '6px 16px',

    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '10px',
    selectors: {
        '&::before': {
            content: '""',
            position: 'absolute',
            top: '-1px',
            right: 0,
            left: 0,
            height: 'calc(100% + 13px)',
            zIndex: -1,
            pointerEvents: 'none',
            backdropFilter: 'blur(8px)',
            WebkitBackdropFilter: 'blur(8px)',
            maskImage: 'linear-gradient(to bottom, black 0%, black calc(100% - 12px), transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black calc(100% - 12px), transparent 100%)',
        },
    },
});
