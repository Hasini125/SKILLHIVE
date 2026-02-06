import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CoinProvider } from './context/CoinContext';

import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

import StartPage from './pages/StartPage';
import LoginPage from './pages/LoginPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import FreeTrialPage from './pages/FreeTrialPage';
import InterestsPage from './pages/InterestsPage';
import ExamPage from './pages/ExamPage';
import HomePage from './pages/HomePage';
import DashboardPage from './pages/DashboardPage';
import LearnPage from './pages/LearnPage';
import LearnWithFacultyPage from './pages/LearnWithFacultyPage';
import TeachPage from './pages/TeachPage';
import SwapCoinsPage from './pages/SwapCoinsPage';
import BuilderBoardPage from './pages/BuilderBoardPage';
import ProfilePage from './pages/ProfilePage';
import ContactPage from './pages/ContactPage';
import AboutPage from './pages/AboutPage';
import FacultyCoursePage from './pages/FacultyCoursePage';
import LiveClassPage from './pages/LiveClassPage';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <CoinProvider>
        <HashRouter>
          <Routes>
            <Route path="/" element={<StartPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            
            {/* Routes with Sidebar and Topbar */}
            <Route element={<ProtectedRoute />}>
                <Route path="/freetrial" element={<FreeTrialPage />} />
                <Route path="/interests" element={<InterestsPage />} />
                <Route path="/exam" element={<ExamPage />} />

                <Route element={<Layout />}>
                    <Route path="/home" element={<HomePage />} />
                    <Route path="/dashboard" element={<DashboardPage />} />
                    <Route path="/learn" element={<LearnPage />} />
                    <Route path="/learn-with-faculty" element={<LearnWithFacultyPage />} />
                    <Route path="/faculty-course/:courseId" element={<FacultyCoursePage />} />
                    <Route path="/teach" element={<TeachPage />} />
                    <Route path="/live-class" element={<LiveClassPage />} />
                    <Route path="/swapcoins" element={<SwapCoinsPage />} />
                    <Route path="/builderboard" element={<BuilderBoardPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/contact" element={<ContactPage />} />
                    <Route path="/about" element={<AboutPage />} />
                </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </HashRouter>
      </CoinProvider>
    </AuthProvider>
  );
};

export default App;