import { useState } from 'react'
import type { FormEvent } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'

interface Props {
  handleClose: () => void
  onSubmit: (prompt: string) => void
  open: boolean
}

const normalizePrompt = (value: FormDataEntryValue | null) =>
  typeof value === 'string' ? value.trim() : ''

export const NeuroSelectionModal = (props: Props) => {
  const [hasPromptError, setHasPromptError] = useState(false)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const prompt = normalizePrompt(
      new FormData(event.currentTarget).get('prompt'),
    )
    if (!prompt) {
      setHasPromptError(true)
      return
    }

    setHasPromptError(false)
    props.onSubmit(prompt)
    props.handleClose()
  }

  return (
    <Dialog
      open={props.open}
      onClose={props.handleClose}
      PaperProps={{
        component: 'form',
        onSubmit: handleSubmit,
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
          error={hasPromptError}
          helperText={
            hasPromptError ? 'Введите запрос для нейросети' : undefined
          }
          onChange={() => setHasPromptError(false)}
        />
      </DialogContent>
      <DialogActions>
        <Button type={'button'} onClick={props.handleClose}>
          Отмена
        </Button>
        <Button type={'submit'}>Начать</Button>
      </DialogActions>
    </Dialog>
  )
}
