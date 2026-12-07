import { useState } from 'react'
import { useKeycloak } from '@react-keycloak/web'
import { ProfileDrawer } from './ProfileDrawer'
import { ProfileIconButton } from './ProfileIconButton'

export const ProfileMenuWithActions = () => {
  const [open, setOpen] = useState(false)
  const { keycloak } = useKeycloak()

  const toLogin = () => {
    void keycloak.login()
  }

  const toggleDrawer = (newOpen: boolean) => () => {
    setOpen(newOpen)
  }

  return (
    <div>
      <ProfileIconButton open={toggleDrawer(true)} />
      <ProfileDrawer
        authAction={toLogin}
        open={open}
        toggleDrawer={toggleDrawer}
      />
    </div>
  )
}
