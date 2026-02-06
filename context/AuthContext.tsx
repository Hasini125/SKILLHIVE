
import React, { createContext, useState, useEffect, useCallback, useContext } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => 'success' | 'invalid_password' | 'not_found';
  signup: (name: string, email: string, password: string, role: 'student' | 'teacher') => boolean;
  logout: () => void;
  updateUser: (updatedUser: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('skillhive_user');
      if (storedUser) {
        let parsedUser: User = JSON.parse(storedUser);
        setUser(parsedUser);
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem('skillhive_user');
    }
  }, []);

  const updateUser = useCallback((updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('skillhive_user', JSON.stringify(updatedUser));
    const users = JSON.parse(localStorage.getItem('skillhive_users') || '{}');
    users[updatedUser.email] = { ...users[updatedUser.email], ...updatedUser };
    localStorage.setItem('skillhive_users', JSON.stringify(users));
  }, []);

  const login = (email: string, password: string): 'success' | 'invalid_password' | 'not_found' => {
    const users = JSON.parse(localStorage.getItem('skillhive_users') || '{}');
    const existingUser = users[email];
    
    if (existingUser) {
      if (existingUser.password === password) {
        const userToLogin = { ...existingUser };
        // Don't store password in the active user state for slightly better hygiene
        delete userToLogin.password; 
        setUser(userToLogin);
        localStorage.setItem('skillhive_user', JSON.stringify(userToLogin));
        return 'success';
      }
      return 'invalid_password';
    }
    return 'not_found';
  };

  const signup = (name: string, email: string, password: string, role: 'student' | 'teacher'): boolean => {
    const users = JSON.parse(localStorage.getItem('skillhive_users') || '{}');
    if (users[email]) {
      return false; 
    }
    const newUser: any = {
      id: `user_${Date.now()}`,
      name,
      email,
      password, // Store password in the global database
      role,
      interests: { learn: [], teach: [] },
      appCoins: 0,
      purchasedCoins: 0,
      enrolledCourses: [],
      enrolledFacultyCourses: [],
      completedProjects: 0,
      profilePicture: '',
    };
    users[email] = newUser;
    localStorage.setItem('skillhive_users', JSON.stringify(users));
    
    const userToState = { ...newUser };
    delete userToState.password;
    setUser(userToState);
    localStorage.setItem('skillhive_user', JSON.stringify(userToState));
    return true;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('skillhive_user');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, signup, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
