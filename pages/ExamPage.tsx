import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCoins } from '../hooks/useCoins';
import { MOCK_QUESTIONS } from '../constants';
import { Question } from '../types';

interface PaymentOtpModalProps {
    planName: string;
    amount: number;
    email: string;
    onClose: () => void;
    onSuccess: () => void;
}

const PaymentOtpModal: React.FC<PaymentOtpModalProps> = ({ planName, amount, email, onClose, onSuccess }) => {
    const [otp, setOtp] = useState('');
    // Generate OTP immediately on mount
    const [generatedOtp] = useState(() => Math.floor(1000 + Math.random() * 9000).toString());

    const handleVerifyOtp = (e: React.FormEvent) => {
        e.preventDefault();
        if (otp === generatedOtp) {
            onSuccess();
        } else {
            alert("❌ Invalid OTP. Please try again.");
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full relative animate-fade-in-down">
                <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white z-10">
                    <i className="fas fa-times"></i>
                </button>
                
                <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 text-white text-center rounded-t-2xl">
                    <h3 className="text-2xl font-bold">{planName} Activation</h3>
                    <p className="opacity-90">Verify to complete payment</p>
                    <div className="mt-2 text-3xl font-bold">₹{amount}</div>
                </div>

                <div className="p-8">
                    <form onSubmit={handleVerifyOtp} className="space-y-6">
                        {/* Simulated Notification */}
                        <div className="bg-gray-100 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 p-4 rounded-lg relative shadow-inner">
                            <div className="absolute -top-3 -right-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-bounce">New</div>
                            <div className="flex items-start gap-3">
                                <div className="bg-green-100 p-2 rounded-full"><i className="fas fa-envelope text-green-600"></i></div>
                                <div>
                                    <p className="font-bold text-gray-800 dark:text-white text-sm">SkillHive Payment</p>
                                    <p className="text-xs text-gray-500 dark:text-gray-300">Sent to: {email}</p>
                                    <p className="text-gray-700 dark:text-gray-200 text-sm mt-1">
                                        Your OTP is: <span className="font-mono font-bold text-lg text-purple-500">{generatedOtp}</span>
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Enter OTP</label>
                            <input 
                                type="text" 
                                value={otp} 
                                onChange={e => setOtp(e.target.value)}
                                placeholder="Enter 4-digit OTP"
                                className="w-full text-center text-3xl tracking-widest p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-purple-500"
                                maxLength={4}
                                autoFocus
                            />
                        </div>
                        <button type="submit" className="w-full py-3 bg-green-500 text-white font-bold rounded-lg shadow hover:bg-green-600 transition transform hover:scale-105">
                            Verify & Pay
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

const ExamPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const pendingPlan = location.state?.pendingPlan; // 'monthly' | 'yearly'
  
  const { user, updateUser } = useAuth();
  const { addCoins } = useCoins();
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<{[key: string]: string}>({});
  const [isFinished, setIsFinished] = useState(false);
  const [score, setScore] = useState(0);

  // Payment Modal State
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    if (user?.interests.learn && user.interests.learn.length > 0) {
      const userInterests = user.interests.learn;
      const filteredQuestions = MOCK_QUESTIONS.filter(q => userInterests.includes(q.category));
      const shuffled = filteredQuestions.sort(() => 0.5 - Math.random());
      setQuestions(shuffled.slice(0, 10));
    } else {
        const shuffled = MOCK_QUESTIONS.sort(() => 0.5 - Math.random());
        setQuestions(shuffled.slice(0, 10));
    }
  }, [user]);

  const handleAnswerSelect = (questionId: string, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const handleSubmit = () => {
    if (questions.length === 0) return;
    let correctAnswers = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.correctAnswer) {
        correctAnswers++;
      }
    });
    const finalScore = (correctAnswers / questions.length) * 100;
    setScore(finalScore);
    setIsFinished(true);
    
    const passed = finalScore >= 60;
    
    if (passed) {
        // If user is trying to buy a plan, show payment flow now
        if (pendingPlan) {
             // Delay slightly to let them see "Congratulations"
             setTimeout(() => setShowPaymentModal(true), 1500);
        } else {
             // Free plan flow
             addCoins(30, 'app');
             setTimeout(() => navigate('/home', { state: { examPassed: true } }), 3000);
        }
    } else {
        setTimeout(() => navigate('/home', { state: { examFailed: true } }), 3000);
    }
  };

  const handlePaymentSuccess = () => {
      if (user && pendingPlan) {
          updateUser({ ...user, plan: pendingPlan });
          addCoins(30, 'app'); // Award exam coins too
          setShowPaymentModal(false);
          alert(`🎉 Plan Activated! Welcome to SkillHive ${pendingPlan === 'monthly' ? 'Pro' : 'Yearly'}.`);
          navigate('/home', { state: { examPassed: true } });
      }
  };

  if (isFinished && !showPaymentModal) {
    const passed = score >= 60;
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full text-center bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl">
          <h2 className="text-3xl font-bold mb-4">{passed ? 'Congratulations!' : 'Better Luck Next Time!'}</h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-2">Your score: <span className="font-bold">{score.toFixed(0)}%</span></p>
          {passed ? (
            <p className="text-green-500 font-semibold mb-4">You've passed the exam!</p>
          ) : (
            <p className="text-red-500 font-semibold mb-4">You needed 60% to pass. Keep learning!</p>
          )}
          {pendingPlan && passed && <p className="text-purple-500 animate-pulse">Proceeding to activation...</p>}
          {!pendingPlan && passed && <p className="text-gray-500">Redirecting to home...</p>}
          {!passed && <p className="text-gray-500">Redirecting to home...</p>}
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      {/* Payment Modal Overlay */}
      {showPaymentModal && user && pendingPlan && (
          <PaymentOtpModal 
            planName={pendingPlan === 'monthly' ? 'Pro Plan' : 'Yearly Plan'}
            amount={pendingPlan === 'monthly' ? 499 : 2999}
            email={user.email}
            onClose={() => setShowPaymentModal(false)}
            onSuccess={handlePaymentSuccess}
          />
      )}

      {questions.length > 0 && currentQuestion && !showPaymentModal ? (
        <div className="max-w-2xl w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Welcome Exam</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Question {currentQuestionIndex + 1} of {questions.length}</p>
          
          <div className="mb-6">
            <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300">{currentQuestion.question}</h3>
          </div>

          <div className="space-y-3">
            {currentQuestion.options.map(option => (
              <button
                key={option}
                onClick={() => handleAnswerSelect(currentQuestion.id, option)}
                className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-200 ${answers[currentQuestion.id] === option ? 'bg-purple-500 text-white border-purple-500' : 'bg-gray-100 dark:bg-gray-700 border-gray-200 dark:border-gray-600 hover:border-purple-400'}`}
              >
                {option}
              </button>
            ))}
          </div>
          
          <div className="mt-8 flex justify-between items-center">
            <button onClick={() => setCurrentQuestionIndex(prev => prev - 1)} disabled={currentQuestionIndex === 0} className="py-2 px-6 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-semibold disabled:opacity-50">Back</button>

            {currentQuestionIndex < questions.length - 1 ? (
              <button onClick={() => setCurrentQuestionIndex(prev => prev + 1)} className="py-2 px-6 bg-purple-500 text-white rounded-lg font-semibold ml-auto">Next</button>
            ) : (
              <button onClick={handleSubmit} className="py-2 px-6 bg-green-500 text-white rounded-lg font-semibold ml-auto">Submit Exam</button>
            )}
          </div>
        </div>
      ) : (
        !showPaymentModal && (
            <div className="max-w-2xl w-full bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 text-center">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Loading Exam</h2>
                <p className="text-gray-500 dark:text-gray-400">Preparing your questions...</p>
            </div>
        )
      )}
    </div>
  );
};

export default ExamPage;