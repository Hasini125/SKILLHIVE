
import { useContext } from 'react';
// Re-exporting from context file as a workaround
import { useAuth as useAuthActual } from '../context/AuthContext';

export const useAuth = useAuthActual;
