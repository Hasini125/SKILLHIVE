import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCoins } from '../hooks/useCoins';

interface TopbarProps {
  toggleSidebar: () => void;
}

const Topbar: React.FC<TopbarProps> = ({ toggleSidebar }) => {
  const { logout } = useAuth();
  const { totalCoins } = useCoins();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="relative z-10 py-4 bg-white shadow-md dark:bg-gray-800">
      <div className="container flex items-center justify-between h-full px-6 mx-auto text-purple-600 dark:text-purple-300">
        {/* Mobile hamburger */}
        <button
          className="p-1 mr-5 -ml-1 rounded-md md:hidden focus:outline-none focus:shadow-outline-purple"
          onClick={toggleSidebar}
          aria-label="Menu"
        >
          <i className="fas fa-bars w-6 h-6"></i>
        </button>
        
        {/* Logo for mobile */}
        <div className="md:hidden">
            <a href="/#" className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500 flex items-center">
              <i className="fas fa-graduation-cap mr-2"></i>
              SkillHive
            </a>
        </div>


        <div className="flex justify-center flex-1 lg:mr-32">
           {/* This space is intentionally left blank to push other elements to the sides */}
        </div>
        
        <ul className="flex items-center flex-shrink-0 space-x-4">
          <li className="hidden md:block">
             <div className="px-4 py-2 text-md font-semibold text-white bg-gradient-to-r from-purple-500 to-pink-500 rounded-full shadow-lg transition-transform transform hover:scale-105">
                <i className="fas fa-coins mr-2"></i>
                <span>{totalCoins} Coins</span>
             </div>
          </li>
          <li className="md:hidden">
             <div className="px-3 py-1 text-sm font-semibold text-white bg-gradient-to-r from-purple-500 to-pink-500 rounded-full shadow-lg">
                <i className="fas fa-coins mr-1"></i>
                <span>{totalCoins}</span>
             </div>
          </li>
          <li className="relative">
            <div className="group">
              <button
                className="align-middle rounded-full focus:shadow-outline-purple focus:outline-none"
                aria-label="Account"
                aria-haspopup="true"
              >
                <i className="fas fa-user-circle text-3xl text-gray-500 dark:text-gray-400 group-hover:text-purple-500"></i>
              </button>
              <div className="hidden group-hover:block absolute right-0 w-56 p-2 mt-2 space-y-2 text-gray-600 bg-white border border-gray-100 rounded-md shadow-md dark:border-gray-700 dark:text-gray-300 dark:bg-gray-700">
                <Link
                  className="inline-flex items-center w-full px-2 py-1 text-sm font-semibold transition-colors duration-150 rounded-md hover:bg-gray-100 hover:text-gray-800 dark:hover:bg-gray-800 dark:hover:text-gray-200"
                  to="/profile"
                >
                  <i className="fas fa-user w-4 h-4 mr-3"></i>
                  <span>Profile</span>
                </Link>
                <button
                  className="inline-flex items-center w-full px-2 py-1 text-sm font-semibold transition-colors duration-150 rounded-md hover:bg-gray-100 hover:text-gray-800 dark:hover:bg-gray-800 dark:hover:text-gray-200"
                  onClick={handleLogout}
                >
                  <i className="fas fa-sign-out-alt w-4 h-4 mr-3"></i>
                  <span>Log out</span>
                </button>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </header>
  );
};

export default Topbar;