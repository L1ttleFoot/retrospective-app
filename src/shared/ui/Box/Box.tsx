import {ReactNode} from 'react';

type BoxProps = {children: ReactNode; m?: string; p?: string};

export const Box = ({m, p, children}: BoxProps) => {
	return <div style={{margin: m, padding: p}}>{children}</div>;
};
