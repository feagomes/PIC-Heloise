import { createTheme } from '@mui/material/styles'
export const theme = createTheme({
  palette: {
    primary: {
      main: '#B83268',
      dark: '#962553',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#FFF7FA',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#3C2345',
      secondary: '#65476C',
    },
    divider: '#EBC9D6',
    error: {
      main: '#B42318',
      light: '#FDECEA',
    },
    warning: {
      main: '#713F12',
      light: '#FEF9C3',
    },
    success: {
      main: '#1E6B47',
      light: '#E8F5EE',
    },
    pink: '#FBE3EC',
    attention: {
      text: '#9A3412',
      background: '#FFEDD5',
    },
  },
  breakpoints: {
    values: {
      xs: 0,
      sm: 700,
      md: 921,
      lg: 1200,
      xl: 1536,
    },
  },
  shape: {
    borderRadius: 14,
  },
  typography: {
    fontFamily: '"Atkinson Hyperlegible", Arial, sans-serif',
    fontSize: 16,
    h1: {
      fontFamily: 'Fraunces, Georgia, serif',
      fontSize: '1.5rem',
      fontWeight: 600,
      lineHeight: 1.18,
    },
    h2: {
      fontFamily: 'Fraunces, Georgia, serif',
      fontSize: '1.35rem',
      fontWeight: 600,
      lineHeight: 1.25,
    },
    button: {
      fontWeight: 700,
      textTransform: 'none',
      fontSize: '1rem',
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        ':focus-visible': {
          outline: '3px solid #962553',
          outlineOffset: 2,
        },
        fieldset: {
          border: 0,
          margin: 0,
          minWidth: 0,
          padding: 0,
        },
        'h1, h2, h3, p, dl, dd': {
          margin: 0,
        },
        'ol, ul': {
          listStyle: 'none',
          margin: 0,
          padding: 0,
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          minHeight: 48,
          lineHeight: 1.3,
          padding: '10px 16px',
        },
        outlined: {
          backgroundColor: '#FFFFFF',
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          minWidth: 48,
          minHeight: 48,
          flex: 'none',
          borderRadius: 14,
          background: '#FFFFFF',
          border: '1px solid #EBC9D6',
          color: '#3C2345',
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          background: '#FFFFFF',
          minHeight: 52,
        },
        input: {
          padding: '12px 14px',
        },
        notchedOutline: {
          borderColor: '#EBC9D6',
        },
      },
    },
  },
})
