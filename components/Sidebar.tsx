import React from 'react';
import { NavLink } from 'react-router-dom';
import { SIDEBAR_LINKS } from '../constants';

interface SidebarProps {
  isSidebarOpen: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const Sidebar: React.FC<SidebarProps> = ({ isSidebarOpen, setSidebarOpen }) => {
  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-30 w-64 px-4 py-8 overflow-y-auto bg-white dark:bg-gray-800 border-r dark:border-gray-700 transform ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } transition-transform duration-300 ease-in-out md:relative md:translate-x-0`}
      >
        <div className="flex items-center justify-between mb-10">
          <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-2">
            <a href="/#" className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500 flex items-center">
              <i className="fas fa-graduation-cap mr-2"></i>
              <span>SkillHive</span>
            </a>
          </div>
          <button className="md:hidden" onClick={() => setSidebarOpen(false)}>
            <i className="fas fa-times text-gray-600 dark:text-gray-300"></i>
          </button>
        </div>

        <nav>
          {SIDEBAR_LINKS.map((link) => (
            <NavLink
              key={link.label}
              to={link.href}
              className={({ isActive }) =>
                `flex items-center px-4 py-2 mt-5 text-gray-600 dark:text-gray-400 transition-colors duration-300 transform rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-gray-700 dark:hover:text-gray-200 ${
                  isActive ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white dark:text-white shadow-lg' : ''
                }`
              }
              onClick={() => setSidebarOpen(false)}
            >
              <i className={`fas ${link.icon} w-5 h-5`}></i>
              <span className="mx-4 font-medium">{link.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black opacity-50 z-20 md:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}
    </>
  );
};

export default Sidebar;