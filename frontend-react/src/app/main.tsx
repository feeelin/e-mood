import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ReactKeycloakProvider } from '@react-keycloak/web'
import { CssBaseline, ThemeProvider } from '@mui/material'
import { HomePage } from '@/pages/home'
import {
  keycloak,
  keycloakInitOptions,
  onKeycloakEvent,
  onKeycloakTokens,
} from './keycloak'
import { theme } from './theme'
import './styles/index.css'

createRoot(document.getElementById('root')!).render(
  <ReactKeycloakProvider
    authClient={keycloak}
    onTokens={onKeycloakTokens}
    onEvent={onKeycloakEvent}
    initOptions={keycloakInitOptions}
  >
    <StrictMode>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <HomePage />
      </ThemeProvider>
    </StrictMode>
  </ReactKeycloakProvider>,
)
