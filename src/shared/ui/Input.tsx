import styled from 'styled-components';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  hint?: string;
};

export const Input = ({ label, hint, ...rest }: InputProps) => (
  <Field>
    {label && <Label>{label}</Label>}
    <Box {...rest} />
    {hint && <Hint>{hint}</Hint>}
  </Field>
);

const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Label = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.muted};
`;

const Box = styled.input`
  width: 100%;
  min-height: 44px;
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.surface};
  color: ${({ theme }) => theme.text};
  font-size: 16px;
  &:focus-visible {
    outline: 2px solid ${({ theme }) => theme.primary};
    outline-offset: 1px;
  }
`;

const Hint = styled.span`
  font-size: 12px;
  color: ${({ theme }) => theme.muted};
`;
