import { createContext } from 'react';
import type { GameContextType } from '../types/GameTypes';

export const GameContext = createContext<GameContextType | undefined>(undefined);