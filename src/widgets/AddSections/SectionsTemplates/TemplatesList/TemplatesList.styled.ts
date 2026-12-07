import styled from 'styled-components';

export const TemplatesList = styled.div`
	display: flex;
	flex-direction: column;
	width: 100%;
	position: relative;
`;

export const DropdownTrigger = styled.div<{$isOpen?: boolean}>`
	display: flex;
	flex-direction: row;
	align-items: center;
	padding: 12px 16px;
	border-radius: 10px;
	justify-content: space-between;
	cursor: pointer;
	background: ${({theme}) => theme.backgroundFourth};
	border: 2px solid ${({$isOpen, theme}) => ($isOpen ? theme.colors.primary : theme.borderColor)};
	transition: border-color 0.2s ease, background-color 0.2s ease;

	&:hover {
		background: ${({theme}) => theme.hoverBackground};
		border-color: ${({$isOpen, theme}) => ($isOpen ? theme.colors.primary : theme.hoverBorderColor)};
	}

	> svg {
		flex-shrink: 0;
		transition: transform 0.2s ease;
		transform: ${({$isOpen}) => ($isOpen ? 'rotate(180deg)' : 'rotate(0deg)')};
	}
`;

export const DropdownTriggerLabel = styled.div`
	display: flex;
	flex-direction: row;
	align-items: center;
	gap: 10px;
	user-select: none;
`;

export const DropdownMenu = styled.div`
	position: absolute;
	top: calc(100% + 8px);
	z-index: 10;
	width: 100%;
	max-height: 260px;
	overflow-y: auto;
	overflow-x: hidden;
	padding: 8px;
	border-radius: 12px;
	display: flex;
	flex-direction: column;
	gap: 8px;
	background: ${({theme}) => theme.backgroundThird};
	border: 2px solid ${({theme}) => theme.borderColor};
	box-shadow: ${({theme}) => (theme.boxShadow !== 'none' ? theme.boxShadow : '0 12px 28px rgba(0, 0, 0, 0.45)')};
	animation: dropdownFadeIn 0.18s cubic-bezier(0.16, 1, 0.3, 1);
	user-select: none;

	@keyframes dropdownFadeIn {
		from {
			opacity: 0;
			transform: translateY(-6px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
`;

export const TemplateItem = styled.div<{$isSelected?: boolean}>`
	padding: 10px 12px;
	width: 100%;
	display: flex;
	flex-direction: row;
	border-radius: 8px;
	background: ${({theme}) => theme.backgroundFourth};
	cursor: pointer;
	align-items: center;
	justify-content: space-between;
	gap: 10px;
	border: 2px solid ${({$isSelected, theme}) => ($isSelected ? theme.colors.primary : theme.borderColor)};
	transition: background-color 0.15s ease, border-color 0.15s ease;

	&:hover {
		background: ${({theme}) => theme.hoverBackground};
		border-color: ${({$isSelected, theme}) => ($isSelected ? theme.colors.primary : theme.hoverBorderColor)};
	}
`;

export const TemplateInfo = styled.div`
	display: flex;
	flex-direction: column;
	gap: 6px;
	min-width: 0;
	flex: 1;
`;

export const TemplateTitle = styled.div`
	font-size: 15px;
	font-weight: 500;
	color: ${({theme}) => theme.color};
`;

export const SectionTags = styled.div`
	display: flex;
	align-items: center;
	flex-wrap: wrap;
	gap: 6px;
`;

export const SectionTag = styled.div`
	display: inline-flex;
	align-items: center;
	gap: 5px;
	padding: 2px 8px;
	border-radius: 6px;
	background: ${({theme}) => theme.backgroundThird};
	border: 1px solid ${({theme}) => theme.borderColor};
	font-size: 12px;
	color: ${({theme}) => theme.colorSecond};
`;

export const SectionDot = styled.div<{$color: string}>`
	width: 8px;
	height: 8px;
	border-radius: 50%;
	background-color: ${({$color}) => $color};
	flex-shrink: 0;
`;

export const EmptyState = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 6px;
	padding: 18px 14px;
	text-align: center;
	border-radius: 8px;
	background: ${({theme}) => theme.backgroundFourth};
	border: 1px solid ${({theme}) => theme.borderColor};

	> svg {
		color: ${({theme}) => theme.colorSecond};
		opacity: 0.7;
	}
`;

export const EmptyTitle = styled.div`
	font-size: 14px;
	font-weight: 500;
	color: ${({theme}) => theme.color};
`;

export const EmptySubtitle = styled.div`
	font-size: 12px;
	color: ${({theme}) => theme.colorSecond};
`;
