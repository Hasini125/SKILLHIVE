import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCoins } from '../hooks/useCoins';

const HomePage: React.FC = () => {
  const { user } = useAuth();
  const { totalCoins } = useCoins();
  const location = useLocation();
  const examPassed = location.state?.examPassed;
  const examFailed = location.state?.examFailed;

  const isTrialActive = user?.plan === 'free' && user.trialStartDate && (Date.now() - user.trialStartDate < 7 * 24 * 60 * 60 * 1000);
  const isPremiumActive = user?.plan === 'monthly' || user?.plan === 'yearly';

  // FIX: Defined the missing quickLinks constant.
  const quickLinks = [
    { name: 'Start Learning', path: '/learn', icon: 'fa-graduation-cap' },
    { name: 'Start Teaching', path: '/teach', icon: 'fa-chalkboard-teacher' },
    { name: 'Builder Board', path: '/builderboard', icon: 'fa-layer-group' },
    { name: 'Swap Coins', path: '/swapcoins', icon: 'fa-coins' },
  ];

  return (
    <div>
      {examPassed && (
        <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-6 rounded-lg shadow-md" role="alert">
          <p className="font-bold">Congratulations!</p>
          <p>You passed the exam and earned 30 coins!</p>
        </div>
      )}
      {examFailed && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-lg shadow-md" role="alert">
          <p className="font-bold">Exam Failed</p>
          <p>You didn't pass the exam this time. Don't worry, keep learning and try again!</p>
        </div>
      )}
      <div className="flex justify-between items-center">
        <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Welcome, {user?.name}!</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">Let's start learning and earning.</p>
        </div>
        {isTrialActive && (
             <div className="px-4 py-2 text-sm font-bold text-green-800 bg-green-200 rounded-lg shadow-md">
                <i className="fas fa-star mr-2"></i>
                Free Trial Active
             </div>
        )}
        {isPremiumActive && (
             <div className="px-4 py-2 text-sm font-bold text-orange-700 bg-orange-100 rounded-lg shadow-md flex items-center">
                <i className="fas fa-crown mr-2 text-orange-700"></i>
                <span>Premium Trial Active</span>
             </div>
        )}
      </div>


      <div className="mt-8 p-6 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl shadow-lg text-white">
        <h2 className="text-2xl font-bold">Your Wallet</h2>
        <p className="mt-4 text-4xl font-semibold"><i className="fas fa-coins mr-3"></i>{totalCoins} Coins</p>
        <Link to="/dashboard" className="mt-4 inline-block bg-white text-purple-600 font-bold py-2 px-4 rounded-full text-sm hover:bg-gray-200 transition">
          Go to Dashboard
        </Link>
      </div>

      <div className="mt-8">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Quick Links</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickLinks.map(link => (
            <Link key={link.name} to={link.path} className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-lg text-center transform hover:scale-105 transition-transform duration-300">
              <i className={`fas ${link.icon} text-4xl text-purple-500 mb-3`}></i>
              <h3 className="font-semibold text-gray-700 dark:text-gray-200">{link.name}</h3>
            </Link>
          ))}
        </div>
      </div>
      
      <div className="mt-8">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Trending Skills</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300">
                <img className="h-48 w-full object-cover" src="https://images.unsplash.com/photo-1542831371-29b0f74f9713?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80" alt="Web Development" />
                <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Web Development</h3>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">Build beautiful, responsive websites using HTML, CSS, and JavaScript.</p>
                </div>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300">
                <img className="h-48 w-full object-cover" src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80" alt="Data Science" />
                <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Data Science</h3>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">Analyze data, create machine learning models, and make data-driven decisions.</p>
                </div>
            </div>
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300">
                <img className="h-48 w-full object-cover" src="https://images.unsplash.com/photo-1535378620166-273708d44e4c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80" alt="AI & Machine Learning" />
                <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">AI & Machine Learning</h3>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">Dive into artificial intelligence and learn the algorithms that power smart systems.</p>
                </div>
            </div>
        </div>
      </div>

    </div>
  );
};

export default HomePage;