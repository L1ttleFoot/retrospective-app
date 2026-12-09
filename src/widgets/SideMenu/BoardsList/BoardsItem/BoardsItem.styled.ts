import {motion} from 'motion/react';
import styled from 'styled-components';

export const BoardsItem = styled(motion.div)<{
	$isCurrent?: boolean;
	$collapsed?: boolean;
	$hue?: number;
}>`
  position: relative;
  padding: ${({$collapsed}) => ($collapsed ? '0' : '10px')};
  height: ${({$collapsed}) => ($collapsed ? '44px' : 'auto')};
  width: ${({$collapsed}) => ($collapsed ? '44px' : '100%')};
  display: flex;
  flex-direction: row;
  border-radius: 10px;
  background: ${({$collapsed, $hue = 0, theme}) =>
		$collapsed
			? `hsl(${$hue} ${theme.currentTheme === 'dark' ? '25% 25%' : '45% 88%'})`
			: theme.backgroundFourth};
  box-shadow: ${({$collapsed, theme}) =>
		$collapsed || theme.boxShadow === 'none' ? 'none' : '0 2px 8px rgba(61, 72, 108, 0.16)'};
  cursor: pointer;
  align-items: center;
  justify-content: ${({$collapsed}) => ($collapsed ? 'center' : 'flex-start')};
  flex-shrink: 0;
  gap: 5px;
  border: 2px solid ${({$isCurrent, theme}) => ($isCurrent ? `${theme.colors.primary}` : `transparent`)};

`;

export const Info = styled.div`
  display: flex;
  flex-direction: column;
`;

export const Label = styled.span``;

export const CreatedDate = styled.span`
  font-size: 11px;
  color: ${({theme}) => theme.colorSecond};
`;

export const Initials = styled.span`
  font-size: 14px;
  font-weight: 600;
  color: ${({theme}) => theme.color};
  user-select: none;
`;

export const Tooltip = styled.div`
  padding: 6px 10px;
  border-radius: 8px;
  background: ${({theme}) => theme.backgroundFourth};
  border: 1px solid ${({theme}) => theme.borderColor};
  color: ${({theme}) => theme.color};
  font-size: 12px;
  max-width: 320px;
  box-shadow: ${({theme}) => theme.boxShadow};
  z-index: 200;
  pointer-events: none;
`;
