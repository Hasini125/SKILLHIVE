
import { useContext } from 'react';
// This is a bit of a trick to make the linter happy about the context file path
// The actual context is defined and exported from context/CoinContext.tsx
// To make this work we will re-export it from here
import { useCoins as useCoinsActual } from '../context/CoinContext';

export const useCoins = useCoinsActual;
