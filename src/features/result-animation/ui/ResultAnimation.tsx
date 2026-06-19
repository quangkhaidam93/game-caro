import { useMemo } from 'react';
import styled, { keyframes, css } from 'styled-components';

export type ResultKind = 'win' | 'lose' | 'draw';

export type ResultAnimationProps = {
  kind: ResultKind;
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
};

const CONFETTI_COUNT = 70;

export const ResultAnimation = ({ kind, title, subtitle, actions }: ResultAnimationProps) => {
  const pieces = useMemo(
    () =>
      kind === 'win'
        ? Array.from({ length: CONFETTI_COUNT }, (_, i) => ({
            id: i,
            left: (i * 37) % 100,
            delay: ((i * 53) % 1800) / 1000,
            dur: 2.4 + ((i * 17) % 1200) / 1000,
            color: ['#facc15', '#22c55e', '#3b82f6', '#f87171', '#a855f7'][i % 5],
            rotate: (i * 23) % 360,
          }))
        : [],
    [kind],
  );

  return (
    <Overlay $kind={kind} role="dialog" aria-live="assertive">
      {kind === 'win' && (
        <ConfettiLayer aria-hidden>
          {pieces.map(p => (
            <Piece
              key={p.id}
              $left={p.left}
              $delay={p.delay}
              $dur={p.dur}
              $rotate={p.rotate}
              style={{ background: p.color }}
            />
          ))}
        </ConfettiLayer>
      )}

      <Card $kind={kind}>
        <Emoji $kind={kind}>
          {kind === 'win' ? '🏆' : kind === 'lose' ? '💔' : '🤝'}
        </Emoji>
        <Title $kind={kind}>{title}</Title>
        {subtitle && <Subtitle>{subtitle}</Subtitle>}
        {actions && <Actions>{actions}</Actions>}
      </Card>
    </Overlay>
  );
};

const fadeIn = keyframes`
  from { opacity: 0; }
  to   { opacity: 1; }
`;

const popIn = keyframes`
  0%   { transform: scale(0.4) rotate(-8deg); opacity: 0; }
  60%  { transform: scale(1.08) rotate(2deg); opacity: 1; }
  100% { transform: scale(1) rotate(0deg); opacity: 1; }
`;

const sink = keyframes`
  from { transform: translateY(-12px) scale(0.96); opacity: 0; filter: blur(6px); }
  to   { transform: translateY(0) scale(1); opacity: 1; filter: blur(0); }
`;

const drift = keyframes`
  0%   { transform: scale(0.9); opacity: 0; }
  40%  { opacity: 1; }
  100% { transform: scale(1); opacity: 1; }
`;

const bounce = keyframes`
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-12px); }
`;

const shake = keyframes`
  0%, 100% { transform: translateX(0); }
  25%      { transform: translateX(-6px); }
  50%      { transform: translateX(6px); }
  75%      { transform: translateX(-3px); }
`;

const fall = keyframes`
  0%   { transform: translateY(-20vh) rotate(0deg); opacity: 1; }
  100% { transform: translateY(110vh) rotate(540deg); opacity: 0; }
`;

const Overlay = styled.div<{ $kind: ResultKind }>`
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: ${({ $kind }) =>
    $kind === 'win'
      ? 'radial-gradient(ellipse at center, rgba(15, 23, 42, 0.55) 0%, rgba(0, 0, 0, 0.85) 80%)'
      : $kind === 'lose'
      ? 'rgba(0, 0, 0, 0.78)'
      : 'rgba(0, 0, 0, 0.65)'};
  backdrop-filter: blur(4px);
  animation: ${fadeIn} 280ms ease;
  pointer-events: auto;
`;

const ConfettiLayer = styled.div`
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
`;

const Piece = styled.span<{
  $left: number;
  $delay: number;
  $dur: number;
  $rotate: number;
}>`
  position: absolute;
  top: 0;
  left: ${p => p.$left}%;
  width: 10px;
  height: 14px;
  border-radius: 2px;
  transform: rotate(${p => p.$rotate}deg);
  animation: ${fall} ${p => p.$dur}s linear ${p => p.$delay}s infinite;
`;

const Card = styled.div<{ $kind: ResultKind }>`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 32px 24px;
  min-width: 280px;
  max-width: 90vw;
  border-radius: 18px;
  background: ${({ theme }) => theme.surface};
  color: ${({ theme }) => theme.text};
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.6);
  text-align: center;
  ${({ $kind }) => {
    switch ($kind) {
      case 'win':
        return css`animation: ${popIn} 600ms cubic-bezier(0.34, 1.56, 0.64, 1) both;`;
      case 'lose':
        return css`animation: ${sink} 700ms ease-out both, ${shake} 400ms ease 700ms;`;
      default:
        return css`animation: ${drift} 600ms ease-out both;`;
    }
  }}
`;

const Emoji = styled.div<{ $kind: ResultKind }>`
  font-size: 64px;
  line-height: 1;
  ${({ $kind }) =>
    $kind === 'win'
      ? css`animation: ${bounce} 1.4s ease-in-out 600ms infinite;`
      : $kind === 'lose'
      ? css`filter: grayscale(0.4);`
      : null}
`;

const Title = styled.h2<{ $kind: ResultKind }>`
  margin: 0;
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: ${({ theme, $kind }) =>
    $kind === 'win' ? theme.success : $kind === 'lose' ? theme.danger : theme.text};
`;

const Subtitle = styled.p`
  margin: 0;
  font-size: 14px;
  color: ${({ theme }) => theme.muted};
  max-width: 320px;
`;

const Actions = styled.div`
  margin-top: 6px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
`;
