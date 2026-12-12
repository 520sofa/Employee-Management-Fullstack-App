import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// The hero is a react-three-fiber/WebGL scene that can't run in jsdom.
jest.mock('../src/components/hero3d/HeroBackground', () => () => (
  <div data-testid="hero-background-mock" />
));

import LandingPage from '../src/components/LandingPage';
import { setSession } from '../src/services/authService';

const makeToken = expSeconds => {
  const payload = btoa(JSON.stringify({ sub: 'admin', exp: expSeconds }));
  return `header.${payload}.signature`;
};

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/']}>
      <LandingPage />
    </MemoryRouter>,
  );

beforeEach(() => {
  localStorage.clear();
  // Force MUI's useMediaQuery(theme.breakpoints.up('md')) to report a desktop
  // viewport so the header's desktop action buttons render.
  window.matchMedia = query => ({
    matches: true,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  });
});

describe('LandingPage header auth state', () => {
  it('shows "Sign in" when signed out', () => {
    renderPage();
    expect(screen.getAllByText('Sign in').length).toBeGreaterThan(0);
  });

  it('shows the account name instead of "Sign in" when signed in', () => {
    setSession(makeToken(Math.floor(Date.now() / 1000) + 3600), 'admin');
    renderPage();

    expect(screen.queryByText('Sign in')).not.toBeInTheDocument();
    expect(screen.getAllByText('admin').length).toBeGreaterThan(0);
    expect(screen.getAllByLabelText('Log out').length).toBeGreaterThan(0);
  });
});
