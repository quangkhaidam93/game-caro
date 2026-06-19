import styled from 'styled-components';
import { useThemeMode, type ThemeMode } from '../model/useThemeMode';

const OPTIONS: Array<{ value: ThemeMode; label: string; icon: string }> = [
  { value: 'light', label: 'Day', icon: '☀' },
  { value: 'dark', label: 'Night', icon: '☾' },
  { value: 'system', label: 'System', icon: '⌘' },
];

export const ThemeToggle = () => {
  const { mode, setMode } = useThemeMode();
  return (
    <Row role="radiogroup" aria-label="Theme">
      {OPTIONS.map(opt => (
        <Item
          key={opt.value}
          type="button"
          role="radio"
          aria-checked={mode === opt.value}
          $active={mode === opt.value}
          onClick={() => setMode(opt.value)}
        >
          <Icon>{opt.icon}</Icon>
          <Label>{opt.label}</Label>
        </Item>
      ))}
    </Row>
  );
};

const Row = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  padding: 4px;
  background: ${({ theme }) => theme.bg};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: 10px;
`;

const Item = styled.button<{ $active: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 8px 6px;
  min-height: 56px;
  border: none;
  border-radius: 8px;
  background: ${({ theme, $active }) => ($active ? theme.primary : 'transparent')};
  color: ${({ theme, $active }) => ($active ? 'white' : theme.text)};
  font-weight: 600;
  cursor: pointer;
  transition: background 120ms ease, color 120ms ease;
`;

const Icon = styled.span`
  font-size: 18px;
  line-height: 1;
`;

const Label = styled.span`
  font-size: 12px;
`;
