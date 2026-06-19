import styled, { css } from 'styled-components';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
};

export const Button = ({ variant = 'primary', size = 'md', fullWidth = false, ...rest }: ButtonProps) => (
  <Root $variant={variant} $size={size} $fullWidth={fullWidth} {...rest} />
);

const sizeStyles: Record<Size, ReturnType<typeof css>> = {
  sm: css`padding: 6px 10px; font-size: 13px; min-height: 32px;`,
  md: css`padding: 10px 14px; font-size: 14px; min-height: 44px;`,
  lg: css`padding: 12px 18px; font-size: 16px; min-height: 48px;`,
};

const variantStyles: Record<Variant, ReturnType<typeof css>> = {
  primary: css`
    background: ${({ theme }) => theme.primary};
    color: white;
    &:hover:not(:disabled) { background: ${({ theme }) => theme.primaryHover}; }
  `,
  secondary: css`
    background: ${({ theme }) => theme.surfaceAlt};
    color: ${({ theme }) => theme.text};
    &:hover:not(:disabled) { background: ${({ theme }) => theme.border}; }
  `,
  ghost: css`
    background: transparent;
    color: ${({ theme }) => theme.text};
    border: 1px solid ${({ theme }) => theme.border};
    &:hover:not(:disabled) { background: ${({ theme }) => theme.surface}; }
  `,
  danger: css`
    background: ${({ theme }) => theme.danger};
    color: white;
    &:hover:not(:disabled) { filter: brightness(1.1); }
  `,
};

const Root = styled.button<{ $variant: Variant; $size: Size; $fullWidth: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: background 120ms ease, filter 120ms ease;
  touch-action: manipulation;
  ${({ $size }) => sizeStyles[$size]}
  ${({ $variant }) => variantStyles[$variant]}
  ${({ $fullWidth }) => $fullWidth && 'width: 100%;'}
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.primary};
    outline-offset: 2px;
  }
`;
