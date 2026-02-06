import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCoins } from '../hooks/useCoins';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Week 1', learning: 2, teaching: 1 },
  { name: 'Week 2', learning: 3, teaching: 1 },
  { name: 'Week 3', learning: 1, teaching: 2 },
  { name: 'Week 4', learning: 4, teaching: 3 },
];

const leaderboard = [
    { name: 'Alice', coins: 1250 },
    { name: 'Bob', coins: 980 },
    { name: 'Charlie', coins: 850 },
    { name: 'Diana', coins: 720 },
];

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const { totalCoins } = useCoins();
  
  const isTrialActive = user?.plan === 'free' && user.trialStartDate && (Date.now() - user.trialStartDate < 7 * 24 * 60 * 60 * 1000);
  const isPremiumActive = user?.plan === 'monthly' || user?.plan === 'yearly';

  const StatCard = ({ icon, title, value, color }: { icon: string; title: string; value: string | number; color: string }) => (
    <div className={`bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg flex items-center space-x-4`}>
      <div className={`p-3 rounded-full ${color}`}>
        <i className={`fas ${icon} text-xl text-white`}></i>
      </div>
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
        <p className="text-2xl font-bold text-gray-800 dark:text-white">{value}</p>
      </div>
    </div>
  );

  return (
    <div>
        <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Dashboard</h1>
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
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard icon="fa-coins" title="Total Coins" value={totalCoins} color="bg-yellow-500" />
        <StatCard icon="fa-graduation-cap" title="Courses Enrolled" value={user?.enrolledCourses.length || 0} color="bg-blue-500" />
        <StatCard icon="fa-layer-group" title="Projects Completed" value={user?.completedProjects || 0} color="bg-green-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Progress Chart</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="learning" fill="#8884d8" name="Learning Hours" />
              <Bar dataKey="teaching" fill="#82ca9d" name="Teaching Hours" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Leaderboard</h2>
            <ul className="space-y-4">
                {leaderboard.map((person, index) => (
                    <li key={person.name} className="flex items-center justify-between">
                        <div className="flex items-center">
                            <span className="font-bold text-gray-500 dark:text-gray-400 mr-3">{index+1}.</span>
                            <p className="font-semibold text-gray-700 dark:text-gray-200">{person.name}</p>
                        </div>
                        <span className="font-bold text-purple-500">{person.coins} <i className="fas fa-coins text-yellow-400"></i></span>
                    </li>
                ))}
            </ul>
        </div>
      </div>
      
      <div className="mt-8">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Quick Actions</h2>
        <div className="flex space-x-4">
            <Link to="/learn" className="flex-1 text-center py-4 px-6 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg shadow-lg font-semibold transform hover:scale-105 transition-transform duration-300">Start Learning</Link>
            <Link to="/teach" className="flex-1 text-center py-4 px-6 bg-gradient-to-r from-green-500 to-teal-500 text-white rounded-lg shadow-lg font-semibold transform hover:scale-105 transition-transform duration-300">Start Teaching</Link>
            <Link to="/builderboard" className="flex-1 text-center py-4 px-6 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-lg shadow-lg font-semibold transform hover:scale-105 transition-transform duration-300">Find a Project</Link>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;