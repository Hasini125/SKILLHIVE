import React from 'react';
import { Link } from 'react-router-dom';

const StartPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex flex-col items-center justify-center text-center p-4">
      <div className="max-w-2xl animate-fade-in-down">
        <h1 className="text-7xl md:text-8xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500 mb-4">
          SkillHive
        </h1>
        <p className="text-xl md:text-2xl text-gray-700 dark:text-gray-300 font-light mb-4">Swap. Learn. Grow.</p>
        <p className="text-md md:text-lg text-gray-500 dark:text-gray-400 max-w-lg mx-auto mb-8">
          Join a community where skills are currency and learning is mutual. Share what you know, learn what you need, and grow together.
        </p>
        <Link
          to="/login"
          className="bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold py-3 px-10 rounded-full text-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-300 transform hover:scale-105 shadow-lg"
        >
          Get Started <i className="fas fa-arrow-right ml-2"></i>
        </Link>
      </div>
      <style>{`
        @keyframes fade-in-down {
          0% {
            opacity: 0;
            transform: translateY(-20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-down {
          animation: fade-in-down 1s ease-out;
        }
      `}</style>
    </div>
  );
};

export default StartPage;