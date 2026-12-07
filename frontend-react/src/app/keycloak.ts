import Keycloak from 'keycloak-js'
import type { KeycloakConfig, KeycloakInitOptions } from 'keycloak-js'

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
