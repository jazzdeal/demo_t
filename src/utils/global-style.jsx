import { GlobalStyles } from "@mui/material";
import { alpha } from '@mui/material/styles';



export const GlobalStyle = () => (
  <GlobalStyles
    styles={(theme) => ({
      '&.am5stock-control-list-container': {
        borderRadius: `13px !important`,
        backgroundColor: `${theme.palette.background.paper} !important`
      },
      '&.am5-modal-content': {
        backgroundColor: `${theme.palette.background.paper} !important`,
        color: `${theme.palette.text.primary} !important`,

      },
      '&.am5stock-control-list-arrow': {
        backgroundColor: `${theme.palette.background.paper} !important`,
      },
      '&.am5stock-control-list': {
        backgroundColor: theme.palette.background.paper,
        'li': {
          padding: `5px 5px !important`
        }
      },
      '&.am5stock-control-list::-webkit-scrollbar': {
        width: '7px',
      },
      '&.am5stock-control-list::-webkit-scrollbar-track': {
        background: alpha(theme.palette.grey[600], 0.22),
      },
      '&.am5stock-control-list::-webkit-scrollbar-thumb': {
        background: alpha(theme.palette.grey[600], 0.55),
        borderRadius: 4
      },
      '&.am5stock-control-list::-webkit-scrollbar-thumb:hover': {
        background: alpha(theme.palette.grey[600], 0.62),
      },
      '&.am5stock-list-info': {
        color: `${theme.palette.text.primary} !important`,
      },
      '&.am5stock-list-search': {
        paddingTop: `10px !important`,
        'input': {
          borderRadius: `10px !important`,
        }
      },
      '.am5stock-list-item': {
        cursor: 'pointer',
        borderRadius: 13,
        backgroundColor: `${theme.palette.background.primary} !important`,
        '&:hover': {
          backgroundColor: `${theme.palette.background.neutral} !important`,
          // 'label': {
          //   color: `${theme.palette.text.primary} !important`,
          // }
        },
        'label': {
          color: `${theme.palette.text.primary} !important`,

        }
      },
      '&.am5stock-control-button': {
        cursor: 'pointer !important',
        borderRadius: `10px !important`,
        opacity: 1,
        backgroundColor: `${theme.palette.background.neutral} !important`,
        border: `0 !important`,
        padding: '6px !important',
        marginLeft: '3px !important',
        marginRight: '3px !important',
      },
      '&.am5stock-control-button-active': {
        'path': {
          stroke: `white !important`,
          strokeWidth: '1.3 !important'
        },
        backgroundColor: `rgba(0, 167, 111, 0.08) !important`,
        color: `#00A76F !important`,
        '.am5stock-control-icon': {
          backgroundColor: '#00A76F !important',
          borderRadius: '50% !important',
          padding: '3px'
        }
      },
      '.am5stock-control-icon': {
        // backgroundColor: 'red !important',
        // borderRadius: '50% !important',
        padding: '3px',
        '.am5stock-control-icon-color-bg': {
          width: '0px !important',
          zIndex: '999999999999999999999 !important'
        }
      },
      '&.am5stock-control-label': {
        userSelect: 'none !important'
      }

    })}
  />
);
