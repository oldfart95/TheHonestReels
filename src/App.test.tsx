import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('renders the landing overlay disclaimer', () => {
    render(<App />);
    expect(screen.getAllByText(/Educational Use Only/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /Begin The Experience/i })).toBeInTheDocument();
  });
});
