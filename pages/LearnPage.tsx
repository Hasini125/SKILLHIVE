import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { SKILLS } from '../constants';

interface SupportChatMessage {
  sender: 'user';
  text: string;
}

const LearnPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [learnerName, setLearnerName] = useState(user?.name || '');
  const [learnSkill, setLearnSkill] = useState('');
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' | 'info' } | null>(null);
  const [acceptedTeacher, setAcceptedTeacher] = useState<any | null>(null);
  
  const supportChatKey = `skillhive_support_chat_learn_${user?.id}`;
  const [supportChatHistory, setSupportChatHistory] = useState<SupportChatMessage[]>([]);
  const [supportUserInput, setSupportUserInput] = useState('');
  const supportChatContainerRef = useRef<HTMLDivElement>(null);

  // Poll for acceptance
  useEffect(() => {
    if (learnSkill) {
      const checkAcceptance = () => {
        const acceptedData = JSON.parse(localStorage.getItem('skillhive_acceptedData') || 'null');
        if (acceptedData && acceptedData.learner.name === learnerName && acceptedData.learner.skill === learnSkill) {
            setAcceptedTeacher(acceptedData.teacher);
        }
      };
      
      const interval = setInterval(checkAcceptance, 2000);
      return () => clearInterval(interval);
    }
  }, [learnSkill, learnerName]);

  const handleRegisterInterest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!learnerName || !learnSkill) {
      setMessage({ text: 'Please fill all fields!', type: 'error' });
      return;
    }

    try {
      const learnersList = JSON.parse(localStorage.getItem('skillhive_learnersList') || '[]');
      const newLearner = { name: learnerName, skill: learnSkill };
      // Remove previous request if same
      const updatedList = learnersList.filter((l: any) => l.name !== learnerName || l.skill !== learnSkill);
      updatedList.push(newLearner);
      localStorage.setItem('skillhive_learnersList', JSON.stringify(updatedList));
      
      setMessage({ text: `✅ Request sent for ${learnSkill}. Waiting for a teacher to accept...`, type: 'info' });
    } catch (error) {
      console.error("Failed to update learners list", error);
      setMessage({ text: 'An error occurred.', type: 'error' });
    }
  };

  const handleGoToClass = () => {
      navigate('/live-class');
  };
  
  // Support Chat logic
  useEffect(() => {
    if(!user) return;
    try {
        const storedHistory = localStorage.getItem(supportChatKey);
        if (storedHistory) {
            setSupportChatHistory(JSON.parse(storedHistory));
        }
    } catch (e) { console.error("Failed to parse support chat history", e); }
  }, [supportChatKey, user]);

  useEffect(() => {
    if (supportChatContainerRef.current) {
        supportChatContainerRef.current.scrollTop = supportChatContainerRef.current.scrollHeight;
    }
  }, [supportChatHistory]);

  const handleSendSupportMessage = () => {
    if (!supportUserInput.trim()) return;
    const newMessage: SupportChatMessage = { sender: 'user', text: supportUserInput };
    const updatedHistory = [...supportChatHistory, newMessage];
    setSupportChatHistory(updatedHistory);
    setSupportUserInput('');
    localStorage.setItem(supportChatKey, JSON.stringify(updatedHistory));
  };


  return (
    <div className="max-w-xl mx-auto">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg text-center">
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">📚 Learn on SkillHive</h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8">Request a skill and wait for a teacher to accept you.</p>

            {acceptedTeacher ? (
                 <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-6 rounded shadow-md text-center">
                    <p className="font-bold text-xl mb-2">🎉 Request Accepted!</p>
                    <p className="mb-4">Teacher <strong>{acceptedTeacher.name}</strong> has accepted your request to learn <strong>{learnSkill}</strong>.</p>
                    <button onClick={handleGoToClass} className="py-3 px-8 bg-green-600 text-white font-bold rounded-full hover:bg-green-700 transition shadow-lg transform hover:scale-105">
                        <i className="fas fa-video mr-2"></i> Go to Class
                    </button>
                 </div>
            ) : (
                <form onSubmit={handleRegisterInterest} className="space-y-6">
                    <div>
                        <label htmlFor="learnName" className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Your Name</label>
                        <input type="text" id="learnName" value={learnerName} onChange={e => setLearnerName(e.target.value)} placeholder="Enter your name" className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700" />
                    </div>
                    <div>
                        <label htmlFor="learnSkill" className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-1">Select Course to Learn</label>
                        <select id="learnSkill" value={learnSkill} onChange={e => setLearnSkill(e.target.value)} className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700">
                            <option value="">-- Select Course --</option>
                            {SKILLS.map(skill => <option key={skill} value={skill}>{skill}</option>)}
                        </select>
                    </div>
                    <button type="submit" className="w-full py-3 px-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold text-lg hover:from-purple-600 hover:to-pink-600 transition-all duration-300 shadow-lg">
                        {message && message.type === 'info' ? 'Update Request' : '📝 Request Teacher'}
                    </button>
                </form>
            )}

            {message && !acceptedTeacher && <p className={`mt-4 font-bold ${message.type === 'error' ? 'text-red-500' : 'text-blue-500 animate-pulse'}`}>{message.text}</p>}

            <Link to="/teach" className="inline-block mt-8 font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500 hover:brightness-125">
                👩‍🏫 Go to Teach Page
            </Link>

            <div className="mt-8 text-left text-sm text-gray-500 dark:text-gray-400 border-t pt-6 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-2 text-center">Contact Support</h3>
                <div className="bg-gray-50 dark:bg-gray-900 rounded-xl shadow-inner flex flex-col h-[300px]">
                    <div ref={supportChatContainerRef} className="flex-grow p-4 space-y-4 overflow-y-auto">
                        {supportChatHistory.map((msg, index) => (
                            <div key={index} className="flex justify-end">
                                <p className="max-w-xs px-4 py-2 rounded-2xl bg-blue-500 text-white">
                                    {msg.text}
                                </p>
                            </div>
                        ))}
                    </div>
                    <div className="p-4 border-t dark:border-gray-700 flex items-center">
                        <input
                            type="text"
                            value={supportUserInput}
                            onChange={(e) => setSupportUserInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSendSupportMessage()}
                            placeholder="Write your problem here..."
                            className="flex-grow p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white dark:bg-gray-700"
                        />
                        <button onClick={handleSendSupportMessage} className="ml-3 py-2 px-4 bg-purple-500 text-white rounded-lg font-semibold hover:bg-purple-600">
                            <i className="fas fa-paper-plane"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};

export default LearnPage;