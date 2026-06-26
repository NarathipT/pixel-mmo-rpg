import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { AuthScreen } from '../screens/AuthScreen';

it('shows a readable auth error', () => {
  render(<AuthScreen onSubmit={vi.fn()} authError="Username already exists" />);

  expect(screen.getByText('Username already exists')).toBeInTheDocument();
});