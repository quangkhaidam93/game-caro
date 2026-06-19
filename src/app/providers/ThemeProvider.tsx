import { ThemeProvider as StyledThemeProvider, createGlobalStyle } from 'styled-components';
import { themes } from '@/shared/config/theme';
import { ThemeModeProvider, useThemeMode } from '@/features/theme-toggle';

const GlobalStyle = createGlobalStyle`
  *, *::before, *::after { box-sizing: border-box; }
  html, body, #root {
    margin: 0;
    padding: 0;
    height: 100%;
    background: ${({ theme }) => theme.bg};
    color: ${({ theme }) => theme.text};
    font-family: system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    -webkit-font-smoothing: antialiased;
    -webkit-tap-highlight-color: transparent;
  }
  body {
    overscroll-behavior-y: contain;
    transition: background 200ms ease, color 200ms ease;
  }
  button, input { font: inherit; color: inherit; }
  button { touch-action: manipulation; }
  a { color: ${({ theme }) => theme.primary}; text-decoration: none; }
`;

const StyledThemeBridge = ({ children }: { children: React.ReactNode }) => {
  const { resolved } = useThemeMode();
  return (
    <StyledThemeProvider theme={themes[resolved]}>
      <GlobalStyle />
      {children}
    </StyledThemeProvider>
  );
};

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => (
  <ThemeModeProvider>
    <StyledThemeBridge>{children}</StyledThemeBridge>
  </ThemeModeProvider>
);
