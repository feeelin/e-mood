import { Logo } from '@/shared/ui'
import { PlaylistBrowserMenu } from '../playlists/PlaylistBrowserMenu'
import { PlaylistsList } from '../playlists/PlaylistsList'
import { ProfileMenuWithActions } from '../profile/ProfileMenuWithActions'
import classes from './Header.module.css'

export const Header = () => {
  return (
    <div className={classes.container}>
      <Logo />
      <div className={classes.headerButtonsContainer}>
        <PlaylistBrowserMenu
          content={
            <div>
              <PlaylistsList />
            </div>
          }
        />
        <ProfileMenuWithActions />
      </div>
    </div>
  )
}
