import styled, {keyframes} from 'styled-components';

const appear = keyframes`
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

export const MessageWrapper = styled.div`
  position: relative;
  animation: ${appear} 240ms cubic-bezier(0.2, 0.8, 0.2, 1);

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

export const MessageItem = styled.div<{
	$color?: string;
	$isBeingDragged?: boolean;
	$isPinned: boolean;
	$isEditing?: boolean;
}>`
  display: flex;
  justify-content: space-between;
  position: relative;
  min-width: 150px;
  height: 120px;
  padding: 10px 40px 10px 10px;
  padding-right: ${({$isEditing}) => ($isEditing ? '10px' : '40px')};
  font-size: 16px;
  flex-direction: column;
  border-radius: 12px;
  border: 2px solid ${({$color}) => $color};
  background: ${({theme, $isPinned, $color}) =>
		$isPinned && $color ? `color-mix(in srgb, ${$color} 35%, transparent)` : theme.backgroundThird};
  box-shadow: ${({theme}) => theme.boxShadow};
  word-wrap: break-word;
  overflow-y: auto;
  opacity: ${({$isBeingDragged}) => ($isBeingDragged ? 0.6 : 1)};
  width: ${({$isBeingDragged}) => ($isBeingDragged ? 'clamp(200px,30%, 300px)' : null)};
  display: ${({$isBeingDragged}) => ($isBeingDragged ? 'none' : 'flex')}; 
`;

export const MessageItemText = styled.div``;

export const MessageItemBottom = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-wrap: wrap;
  gap: 3px;
  position: sticky;
  bottom: -0px;
  background: ${({theme}) => theme.backgroundThird};
  padding-bottom: 5px;
`;

export const ReactionsArea = styled.div`
  height: 23px;
  position: absolute;
  bottom: 8px;
  left: 12px;
  display: flex;
  gap:5px;
  align-items: center;
`;

export const ActionsArea = styled.div<{$color?: string}>`
  position: absolute;
  top: 4px;
  right: 4px;
  bottom: 4px;
  width: 32px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  padding: 2px 0;
  background-color: ${({$color}) => $color};
  border-radius: 8px;

  & button {
    flex-shrink: 0;
    min-width: 24px;
    min-height: 24px;
    width: 24px;
    height: 24px;
    color: white;
    touch-action: none;
  }

  & button svg {
    width: 20px;
    height: 20px;
  }
`;

export const ActionsDivider = styled.div.attrs({
	'aria-hidden': true,
	'data-testid': 'actions-separator',
})`
  width: 16px;
  height: 1px;
  margin: 1px 0;
  background: #ffffff66;
  flex-shrink: 0;
`;
