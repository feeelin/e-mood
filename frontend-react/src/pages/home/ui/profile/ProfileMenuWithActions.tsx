import { useEffect, useState } from 'react'
import { useKeycloak } from '@react-keycloak/web'
import { ProfileIconButton } from '@/shared/ui'
import { ProfileDrawer } from './ProfileDrawer'

export const ProfileMenuWithActions = () => {
  const [open, setOpen] = useState(false)
  const { keycloak } = useKeycloak()
  const { userInfo } = keycloak
  const authenticated = keycloak.authenticated

  useEffect(() => {
    console.log(userInfo)
  }, [authenticated, userInfo])

  const toLogin = () => {
    void keycloak.login()
  }

  const toggleDrawer = (newOpen: boolean) => () => {
    setOpen(newOpen)
  }

  return (
    <div>
      <ProfileIconButton open={toggleDrawer(true)}></ProfileIconButton>
      <ProfileDrawer
        authAction={toLogin}
        open={open}
        setOpen={setOpen}
        toggleDrawer={toggleDrawer}
      />
    </div>
  )
}
