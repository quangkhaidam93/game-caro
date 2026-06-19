import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './providers/ThemeProvider';
import { LobbyPage } from '@/pages/LobbyPage';
import { MatchPage } from '@/pages/MatchPage';
import { SpectatorPage } from '@/pages/SpectatorPage';

export const App = () => (
  <ThemeProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LobbyPage />} />
        <Route path="/match/:matchID" element={<MatchPage />} />
        <Route path="/match/:matchID/watch" element={<SpectatorPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </ThemeProvider>
);
