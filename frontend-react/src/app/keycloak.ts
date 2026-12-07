import Keycloak from 'keycloak-js'
import type { KeycloakConfig, KeycloakInitOptions } from 'keycloak-js'
import type { AuthClientEvent, AuthClientTokens } from '@react-keycloak/core'

export const keycloakInitOptions: KeycloakInitOptions = {
  onLoad: 'check-sso',
  responseMode: 'query',
  pkceMethod: 'S256',
}

const keycloakConfig: KeycloakConfig = {
  clientId: 'tulahack-client',
  realm: 'tulahack',
  url: 'https://keycloak.eureka-team.ru',
}

export const keycloak = new Keycloak(keycloakConfig)

export const onKeycloakEvent = (event: AuthClientEvent) => {
  console.log('onKeycloakEvent', event)
}

export const onKeycloakTokens = (tokens: AuthClientTokens) => {
  console.log(
    'onKeycloakTokens fired, received tokens',
    `${tokens.token?.slice(0, 10)}...`,
  )
}
