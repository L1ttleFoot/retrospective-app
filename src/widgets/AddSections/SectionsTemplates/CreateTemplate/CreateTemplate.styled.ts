import styled from 'styled-components';

export const CreateTemplateWrapper = styled.div`
	height: 65px;
	display: flex;
	align-items: center;
	width: 100%;
`;

export const CreateTemplate = styled.div`
	display: flex;
	align-items: center;
	gap: 12px;
	width: 100%;
	height: 65px;
	cursor: pointer;
	border-radius: 10px;
	padding: 8px 12px;
	transition: background-color 0.2s ease-in-out;
	animation: fadeSlideOut .8s cubic-bezier(0.16, 1, 0.3, 1);

	> svg {
		flex-shrink: 0;
	}

	&:hover {
		background-color: ${({theme}) => theme.hoverAccentBackground};
	}

	@keyframes fadeSlideOut {
		from {
			opacity: 0;
			transform: translateY(-20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
`;

export const SaveTemplateRow = styled.div`
	display: flex;
	align-items: center;
	gap: 8px;
	width: 100%;
	height: 65px;
	padding: 8px 12px;
	border-radius: 10px;
	background-color: ${({theme}) => theme.backgroundFourth};
	border: 2px solid ${({theme}) => theme.borderColor};
	animation: fadeSlideIn .8s cubic-bezier(0.16, 1, 0.3, 1);

	@keyframes fadeSlideIn {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
`;
