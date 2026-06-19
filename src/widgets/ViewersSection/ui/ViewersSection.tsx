import { useState } from 'react';
import styled from 'styled-components';
import { bp } from '@/shared/config/breakpoints';
import { Dialog } from '@/shared/ui/Dialog';
import type { Viewer } from '@/features/track-presence';
import { getOwnViewerID } from '@/features/track-presence';

export type ViewersSectionProps = {
  viewers: Viewer[];
  /** Max inline avatars before collapsing into "+N more". Mobile-aware. */
  maxInline?: number;
};

const initials = (name: string): string => {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const colorFromName = (name: string): string => {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
  return `hsl(${h}, 60%, 45%)`;
};

export const ViewersSection = ({ viewers, maxInline = 3 }: ViewersSectionProps) => {
  const [open, setOpen] = useState(false);
  const ownID = getOwnViewerID();
  const inline = viewers.slice(0, maxInline);
  const extra = viewers.length - inline.length;

  return (
    <>
      <Bar
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`${viewers.length} viewer${viewers.length === 1 ? '' : 's'} watching, tap to see all`}
      >
        <EyeIcon aria-hidden>👁</EyeIcon>
        <Count>
          {viewers.length === 0
            ? 'No viewers'
            : `${viewers.length} viewer${viewers.length === 1 ? '' : 's'}`}
        </Count>
        <AvatarRow>
          {inline.map(v => (
            <Avatar key={v.id} title={v.name} style={{ background: colorFromName(v.name) }}>
              {initials(v.name)}
            </Avatar>
          ))}
          {extra > 0 && <Avatar $more>+{extra}</Avatar>}
        </AvatarRow>
      </Bar>

      <Dialog open={open} onClose={() => setOpen(false)} title={`Viewers (${viewers.length})`}>
        {viewers.length === 0 ? (
          <Empty>Nobody is watching this match right now.</Empty>
        ) : (
          <List>
            {viewers.map(v => (
              <Row key={v.id}>
                <Avatar $lg style={{ background: colorFromName(v.name) }}>
                  {initials(v.name)}
                </Avatar>
                <Name>
                  {v.name}
                  {v.id === ownID && <YouTag>You</YouTag>}
                </Name>
              </Row>
            ))}
          </List>
        )}
      </Dialog>
    </>
  );
};

const Bar = styled.button`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.surface};
  color: ${({ theme }) => theme.text};
  cursor: pointer;
  width: 100%;
  text-align: left;
  font-weight: 600;
  font-size: 13px;
  touch-action: manipulation;

  &:hover {
    border-color: ${({ theme }) => theme.primary};
  }

  @media (min-width: ${bp.sm}px) {
    width: auto;
  }
`;

const EyeIcon = styled.span`
  font-size: 16px;
  line-height: 1;
`;

const Count = styled.span`
  color: ${({ theme }) => theme.muted};
  white-space: nowrap;
  flex-shrink: 0;
`;

const AvatarRow = styled.div`
  display: flex;
  align-items: center;
  margin-left: auto;
  & > * + * {
    margin-left: -8px;
  }
`;

const Avatar = styled.span<{ $more?: boolean; $lg?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: ${p => (p.$lg ? 36 : 26)}px;
  height: ${p => (p.$lg ? 36 : 26)}px;
  border-radius: 999px;
  border: 2px solid ${({ theme }) => theme.surface};
  background: ${({ theme, $more }) => ($more ? theme.surfaceAlt : theme.primary)};
  color: ${({ theme, $more }) => ($more ? theme.text : 'white')};
  font-size: ${p => (p.$lg ? 13 : 11)}px;
  font-weight: 700;
  flex-shrink: 0;
`;

const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 60dvh;
  overflow-y: auto;
`;

const Row = styled.li`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 4px;
  border-bottom: 1px solid ${({ theme }) => theme.border};
  &:last-child {
    border-bottom: none;
  }
`;

const Name = styled.span`
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const YouTag = styled.span`
  font-size: 11px;
  padding: 2px 6px;
  border-radius: 999px;
  background: ${({ theme }) => theme.primary};
  color: white;
  font-weight: 700;
`;

const Empty = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.muted};
  text-align: center;
  padding: 16px 0;
`;
