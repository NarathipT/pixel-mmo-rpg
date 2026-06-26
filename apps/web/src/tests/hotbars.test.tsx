import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Hotbars } from '../components/Hotbars';

it('renders ten skill slots and six item slots', () => {
  render(<Hotbars skillSlots={['slash', null, null, null, null, null, null, null, null, null]} itemSlots={['minor-potion', null, null, null, null, null]} />);

  expect(screen.getAllByLabelText(/skill slot/i)).toHaveLength(10);
  expect(screen.getAllByLabelText(/item slot/i)).toHaveLength(6);
  expect(screen.getByText('1')).toBeInTheDocument();
  expect(screen.getByText('Shift+1')).toBeInTheDocument();
});