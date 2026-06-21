import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#C9A84C',       // Gold
      light: '#E8C96B',
      dark: '#9B7E35',
    },
    secondary: {
      main: '#1A1A2E',       // Deep dark blue
    },
    background: {
      default: '#0D0D0D',
      paper: '#1A1A1A',
    },
    text: {
      primary: '#F5F5F5',
      secondary: '#B0A080',
    },
    success: { main: '#4CAF50' },
    error: { main: '#F44336' },
    warning: { main: '#FF9800' },
  },
  typography: {
    fontFamily: '"Playfair Display", "Georgia", serif',
    h1: { fontWeight: 700, letterSpacing: '0.02em' },
    h2: { fontWeight: 600 },
    h3: { fontWeight: 600 },
    button: { fontFamily: '"Roboto", sans-serif', fontWeight: 500 },
    body1: { fontFamily: '"Roboto", sans-serif' },
    body2: { fontFamily: '"Roboto", sans-serif' },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 2,
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          padding: '10px 24px',
        },
        containedPrimary: {
          background: 'linear-gradient(135deg, #C9A84C 0%, #E8C96B 50%, #C9A84C 100%)',
          color: '#0D0D0D',
          '&:hover': {
            background: 'linear-gradient(135deg, #9B7E35 0%, #C9A84C 100%)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: '#1A1A1A',
          border: '1px solid #2A2A2A',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: '0 8px 30px rgba(201, 168, 76, 0.2)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            '&:hover fieldset': { borderColor: '#C9A84C' },
            '&.Mui-focused fieldset': { borderColor: '#C9A84C' },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 4 },
      },
    },
  },
});

export default theme;
