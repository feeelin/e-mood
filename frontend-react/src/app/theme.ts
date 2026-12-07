import { createTheme } from '@mui/material'

export const theme = createTheme({
  palette: {
    mode: 'dark',
    secondary: {
      main: '#004f4e',
    },
    contrastThreshold: 3,
    tonalOffset: 0.2,
  },
})
