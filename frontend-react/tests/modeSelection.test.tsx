import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ModeSelection } from '@/pages/home/ui/modes/ModeSelection'

const playlistControl = () =>
  screen.getByRole('button', { name: /Rock Classic super beautiful/ })
const neuroControl = () =>
  screen.getByRole('button', { name: /Нейрорежим/ })

describe('ModeSelection', () => {
  it('reopens dialogs from active modes and keeps activation mutually exclusive', async () => {
    render(<ModeSelection playlistTitle="Rock Classic super beautiful" />)

    expect(screen.getByText('Выключено')).toBeInTheDocument()
    expect(screen.getByText('Скоро появится!')).toBeInTheDocument()

    fireEvent.click(playlistControl())
    expect(await screen.findByText('Pop music')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Закрыть'))

    await waitFor(() =>
      expect(screen.queryByText('Pop music')).not.toBeInTheDocument(),
    )
    expect(screen.getByText('Выключено')).toBeInTheDocument()

    fireEvent.click(playlistControl())
    fireEvent.click(await screen.findByText('Pop music'))

    await waitFor(() =>
      expect(screen.queryByText('Pop music')).not.toBeInTheDocument(),
    )
    expect(screen.getByText('Сейчас играет')).toBeInTheDocument()
    expect(screen.getByText('Скоро появится!')).toBeInTheDocument()

    // Clicking the active playlist reopens its dialog without toggling it off.
    fireEvent.click(playlistControl())
    expect(await screen.findByText('Pop music')).toBeInTheDocument()
    expect(screen.getByText('Сейчас играет')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Закрыть'))
    await waitFor(() =>
      expect(screen.queryByText('Pop music')).not.toBeInTheDocument(),
    )
    expect(screen.getByText('Сейчас играет')).toBeInTheDocument()

    fireEvent.click(neuroControl())
    const prompt = await screen.findByRole('textbox', {
      name: /Задача для нейросети/,
    })
    fireEvent.change(prompt, { target: { value: 'rainy piano' } })
    fireEvent.click(screen.getByText('Начать'))

    await waitFor(() =>
      expect(
        screen.queryByRole('textbox', { name: /Задача для нейросети/ }),
      ).not.toBeInTheDocument(),
    )
    expect(screen.getByText('Сейчас играет')).toBeInTheDocument()
    expect(screen.getByText('Выключено')).toBeInTheDocument()

    // The active neuro dialog reopens; cancelling preserves the active mode.
    fireEvent.click(neuroControl())
    expect(
      await screen.findByRole('textbox', { name: /Задача для нейросети/ }),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByText('Отмена'))
    await waitFor(() =>
      expect(
        screen.queryByRole('textbox', { name: /Задача для нейросети/ }),
      ).not.toBeInTheDocument(),
    )
    expect(screen.getByText('Сейчас играет')).toBeInTheDocument()
    expect(screen.getByText('Выключено')).toBeInTheDocument()

    fireEvent.click(playlistControl())
    fireEvent.click(await screen.findByText('Rock Classic'))

    await waitFor(() =>
      expect(screen.queryByText('Rock Classic')).not.toBeInTheDocument(),
    )
    expect(screen.getByText('Сейчас играет')).toBeInTheDocument()
    expect(screen.getByText('Скоро появится!')).toBeInTheDocument()
  })
})
