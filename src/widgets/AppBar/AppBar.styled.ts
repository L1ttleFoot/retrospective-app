import styled from 'styled-components';

export const AppBar = styled.div`
  height: 50px;
  width: 100%;
  padding: 10px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  gap: 5px;
  background: ${({theme}) => theme.backgroundSecond};
  box-shadow: ${({theme}) => theme.boxShadow};
`;
