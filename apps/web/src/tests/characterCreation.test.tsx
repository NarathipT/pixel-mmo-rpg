import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { CharacterCreateScreen } from '../screens/CharacterCreateScreen';

it('allows a starter preset to be adjusted before creation', async () => {
  const onCreate = vi.fn();

  render(<CharacterCreateScreen onCreate={onCreate} onBack={() => undefined} />);

  await userEvent.click(screen.getByRole('button', { name: /Blade Trainee/i }));
  await userEvent.click(screen.getByRole('button', { name: /increase dex/i }));
  await userEvent.type(screen.getByLabelText(/character name/i), 'Mira');
  await userEvent.click(screen.getByRole('button', { name: /create character/i }));

  expect(onCreate).toHaveBeenCalledWith(
    expect.objectContaining({
      name: 'Mira',
      stats: expect.objectContaining({ dex: 6 })
    })
  );
});