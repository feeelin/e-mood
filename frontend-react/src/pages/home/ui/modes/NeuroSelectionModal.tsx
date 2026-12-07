import type { FormEvent } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'

interface Props {
  handleClickOpen?: () => void
  handleClose?: () => void
  open: boolean
}

export const NeuroSelectionModal = (props: Props) => {
  return (
    <Dialog
      open={props.open}
      onClose={() => props.handleClose}
      PaperProps={{
        component: 'form',
        onSubmit: (event: FormEvent<HTMLFormElement>) => {
          event.preventDefault()
          const formData = new FormData(event.currentTarget)
          const formJson = Object.fromEntries(formData.entries())
          const email = formJson.email
          console.log(email)
          props.handleClose?.()
        },
      }}
    >
      <DialogTitle>Нейрорежим</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Введите текстовый запрос для генерации нейротрека. От подробности
          описания зависит результат генерации.
        </DialogContentText>
        <TextField
          autoFocus
          required
          margin="dense"
          id="name"
          name="prompt"
          label="Задача для нейросети"
          type="text"
          fullWidth
          variant="standard"
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={() => props.handleClose?.()}>Отмена</Button>
        <Button>Начать</Button>
      </DialogActions>
    </Dialog>
  )
}
