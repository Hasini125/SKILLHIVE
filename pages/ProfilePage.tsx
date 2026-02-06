import React, { useState, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

const ProfilePage: React.FC = () => {
  const { user, updateUser, logout } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSave = () => {
    if (user) {
      updateUser({ ...user, name, email });
      setIsEditing(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && user) {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onloadend = () => {
            updateUser({ ...user, profilePicture: reader.result as string });
        };
        reader.readAsDataURL(file);
    }
  };

  if (!user) return <p>Loading...</p>;
  
  const totalCoins = (user.appCoins || 0) + (user.purchasedCoins || 0);

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">Profile</h1>
      <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg">
        <div className="flex items-center space-x-6 mb-8">
            <div className="relative w-24 h-24">
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    className="hidden"
                    accept="image/*"
                />
                {user.profilePicture ? (
                    <img className="w-24 h-24 rounded-full object-cover" src={user.profilePicture} alt="Profile" />
                ) : (
                    <div className="w-24 h-24 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                        <i className="fas fa-user text-4xl text-gray-400"></i>
                    </div>
                )}
                <button
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-0 right-0 w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center border-2 border-white dark:border-gray-800 hover:bg-purple-600 transition-colors"
                    aria-label="Upload profile picture"
                >
                    <i className="fas fa-camera"></i>
                </button>
            </div>
          <div>
            {isEditing ? (
              <input type="text" value={name} onChange={e => setName(e.target.value)} className="text-3xl font-bold text-gray-800 dark:text-white bg-transparent border-b-2 border-purple-500 focus:outline-none"/>
            ) : (
              <h2 className="text-3xl font-bold text-gray-800 dark:text-white">{user.name}</h2>
            )}
            {isEditing ? (
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="text-gray-500 dark:text-gray-400 bg-transparent border-b-2 border-purple-500 focus:outline-none w-full mt-1"/>
            ) : (
                <p className="text-gray-500 dark:text-gray-400">{user.email}</p>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
            <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">Total Coins</h3>
            <p className="text-2xl font-bold text-purple-500"><i className="fas fa-coins mr-2"></i>{totalCoins}</p>
          </div>
          <div className="p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
            <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">Skills to Learn</h3>
            <div className="flex flex-wrap gap-2">
              {user.interests.learn.length > 0 ? user.interests.learn.map(skill => (
                <span key={skill} className="px-3 py-1 bg-blue-200 text-blue-800 dark:bg-blue-900 dark:text-blue-300 text-sm font-semibold rounded-full">{skill}</span>
              )) : <span className="text-sm text-gray-500">No learning interests selected.</span>}
            </div>
          </div>
          <div className="p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
            <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">Skills to Teach</h3>
            <div className="flex flex-wrap gap-2">
              {user.interests.teach.length > 0 ? user.interests.teach.map(skill => (
                <span key={skill} className="px-3 py-1 bg-green-200 text-green-800 dark:bg-green-900 dark:text-green-300 text-sm font-semibold rounded-full">{skill}</span>
              )) : <span className="text-sm text-gray-500">No teaching interests selected.</span>}
            </div>
          </div>
        </div>

        <div className="mt-8 flex space-x-4">
          {isEditing ? (
            <>
              <button onClick={handleSave} className="flex-1 py-2 px-4 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors">Save</button>
              <button onClick={() => setIsEditing(false)} className="flex-1 py-2 px-4 bg-gray-300 dark:bg-gray-600 text-gray-800 dark:text-gray-200 rounded-lg font-semibold hover:bg-gray-400 dark:hover:bg-gray-500 transition-colors">Cancel</button>
            </>
          ) : (
            <button onClick={() => setIsEditing(true)} className="flex-1 py-2 px-4 bg-purple-500 text-white rounded-lg font-semibold hover:bg-purple-600 transition-colors">Edit Profile</button>
          )}
           <button onClick={handleLogout} className="flex-1 py-2 px-4 bg-red-500 text-white rounded-lg font-semibold hover:bg-red-600 transition-colors">Logout</button>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;