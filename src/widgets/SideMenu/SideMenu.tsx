import {useAuth} from '@/store/useAuth';

import {BoardsList} from './BoardsList';
import {CreateBoard} from './CreateBoard';
import * as Styled from './SideMenu.styled';

export const SideMenu = ({open}: {open: boolean}) => {
	const {isAuth} = useAuth();

	return (
		<Styled.Selector $open={open}>
			{isAuth && (
				<>
					<CreateBoard />
					<BoardsList />
				</>
			)}
		</Styled.Selector>
	);
};
