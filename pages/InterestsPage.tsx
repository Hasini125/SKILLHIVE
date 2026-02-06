import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { SKILLS } from '../constants';

const InterestsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const pendingPlan = location.state?.pendingPlan;

  const { user, updateUser } = useAuth();
  const [teachSkills, setTeachSkills] = useState<string[]>(user?.interests.teach || []);
  
  // OTP State for Teachers
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);

  const toggleSkill = (skill: string) => {
    const skillSet = new Set(teachSkills);
    if (skillSet.has(skill)) {
      skillSet.delete(skill);
    } else {
      skillSet.add(skill);
    }
    setTeachSkills(Array.from(skillSet));
  };

  const handleContinue = () => {
    if (user) {
      updateUser({ ...user, interests: { learn: [], teach: teachSkills } });
      
      if (user.role === 'teacher') {
          // Teachers skip exam, do OTP verification
          const newOtp = Math.floor(1000 + Math.random() * 9000).toString();
          setGeneratedOtp(newOtp);
          setShowOtpModal(true);
      } else {
          // Students go to Exam, passing any pending plan
          navigate('/exam', { state: { pendingPlan } });
      }
    }
  };
  
  const handleVerifyOtp = (e: React.FormEvent) => {
      e.preventDefault();
      if (otp === generatedOtp) {
          alert("✅ Identity Verified Successfully!");
          navigate('/home');
      } else {
          alert("❌ Invalid OTP. Please try again.");
      }
  };
  
  const handleSkip = () => {
      navigate('/home');
  }

  interface SkillPillProps {
    skill: string;
    selected: boolean;
    onClick: () => void;
  }
  const SkillPill: React.FC<SkillPillProps> = ({ skill, selected, onClick }) => (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-full font-semibold border-2 transition-all duration-300 ${selected ? 'bg-purple-500 text-white border-purple-500' : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-purple-400'}`}
    >
      {skill}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      
      {/* Teacher OTP Modal */}
      {showOtpModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-2xl max-w-sm w-full">
                <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 text-center">Teacher Verification</h3>
                <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-4" role="alert">
                    <p className="font-bold">OTP Sent!</p>
                    <p>Your verification code is: <span className="text-2xl font-mono block text-center mt-2">{generatedOtp}</span></p>
                </div>
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <input 
                        type="text" 
                        value={otp} 
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder="Enter 4-digit OTP"
                        className="w-full p-3 text-center text-xl tracking-widest border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
                        maxLength={4}
                    />
                    <button type="submit" className="w-full py-3 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition">
                        Verify & Continue
                    </button>
                </form>
            </div>
        </div>
      )}

      <div className="max-w-2xl w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 space-y-8">
        <div>
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Select Your Interests</h2>
          <p className="text-gray-500 dark:text-gray-400">This helps us customize your experience.</p>
        </div>
        
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300">What can you Teach?</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Select the skills you're proficient in and would like to share with the community.</p>
          <div className="flex flex-wrap gap-3 pt-2">
            {SKILLS.map(skill => (
              <SkillPill key={`${skill}-teach`} skill={skill} selected={teachSkills.includes(skill)} onClick={() => toggleSkill(skill)} />
            ))}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 pt-4">
          {user?.plan === 'free' && !pendingPlan && (
            <button
              onClick={handleSkip}
              className="w-full sm:w-auto py-3 px-6 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold text-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-all duration-300"
            >
              Skip for now
            </button>
          )}
          <button
            onClick={handleContinue}
            className="w-full sm:flex-1 py-3 px-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold text-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-300 shadow-lg"
          >
            {user?.role === 'teacher' ? 'Verify & Go to Home' : 'Continue to Exam'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InterestsPage;