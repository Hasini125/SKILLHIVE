import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const FreeTrialPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  
  const handleSelectPlan = (plan: 'free' | 'monthly' | 'yearly') => {
    if (plan === 'free') {
        // Free plan activates immediately
        if (user) {
            const trialStartDate = Date.now();
            updateUser({ ...user, plan: 'free', trialStartDate });
            navigate('/interests');
        }
    } else {
        // Paid plans: Go to Interests -> Exam -> Payment/OTP
        navigate('/interests', { state: { pendingPlan: plan } });
    }
  };

  const PlanFeature = ({ text }: { text: string }) => (
    <li className="flex items-center space-x-3">
      <i className="fas fa-check-circle text-green-500"></i>
      <span className="text-gray-600 dark:text-gray-300">{text}</span>
    </li>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="max-w-5xl w-full text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 dark:text-white mb-2">
            <span role="img" aria-label="fire">🔥</span> SkillHive Plans <span role="img" aria-label="fire">🔥</span>
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-12">Choose the plan that fits your learning journey.</p>
        
        <div className="grid md:grid-cols-3 gap-8 text-left">
            {/* Basic Plan */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-8 space-y-6 flex flex-col">
                <h3 className="text-2xl font-bold text-gray-800 dark:text-white">Basic Plan</h3>
                <div className="text-4xl font-extrabold text-gray-900 dark:text-white">₹0 <span className="text-lg font-normal text-gray-500 dark:text-gray-400">/ 7-day trial</span></div>
                <ul className="space-y-3 flex-grow">
                    <PlanFeature text="Access to beginner courses" />
                    <PlanFeature text="Skill matching & swapping" />
                    <PlanFeature text="Community discussions" />
                    <PlanFeature text="Email support" />
                </ul>
                <button onClick={() => handleSelectPlan('free')} className="w-full py-3 px-4 bg-purple-100 text-purple-700 rounded-lg font-semibold text-lg hover:bg-purple-200 transition-all duration-300">
                    Start Free Trial
                </button>
            </div>
            
            {/* Pro Plan */}
            <div className="bg-white dark:bg-gray-800 border-2 border-purple-500 rounded-2xl p-8 space-y-6 relative flex flex-col shadow-2xl transform scale-105 z-10">
                <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-1 rounded-full text-sm font-semibold">POPULAR</div>
                <h3 className="text-2xl font-bold text-gray-800 dark:text-white">Pro Plan</h3>
                <div className="text-4xl font-extrabold text-gray-900 dark:text-white">₹499 <span className="text-lg font-normal text-gray-500 dark:text-gray-400">/ month</span></div>
                <ul className="space-y-3 flex-grow">
                    <PlanFeature text="All Basic features" />
                    <PlanFeature text="Advanced courses & certifications" />
                    <PlanFeature text="Priority matching & mentorship" />
                    <PlanFeature text="Live workshops" />
                </ul>
                <button onClick={() => handleSelectPlan('monthly')} className="w-full py-3 px-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold text-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-300 shadow-lg">
                    Buy Pro Plan
                </button>
            </div>

            {/* Yearly Plan */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-8 space-y-6 flex flex-col">
                <h3 className="text-2xl font-bold text-gray-800 dark:text-white">Yearly</h3>
                <div className="text-4xl font-extrabold text-gray-900 dark:text-white">₹2999 <span className="text-lg font-normal text-gray-500 dark:text-gray-400">/ year</span></div>
                <ul className="space-y-3 flex-grow">
                    <PlanFeature text="Everything in Monthly" />
                    <PlanFeature text="2 months free" />
                    <PlanFeature text="Exclusive access to new features" />
                    <PlanFeature text="Highest priority support" />
                </ul>
                <button onClick={() => handleSelectPlan('yearly')} className="w-full py-3 px-4 bg-purple-100 text-purple-700 rounded-lg font-semibold text-lg hover:bg-purple-200 transition-all duration-300">
                    Buy Yearly Plan
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default FreeTrialPage;