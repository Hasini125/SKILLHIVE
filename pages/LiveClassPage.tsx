
import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCoins } from '../hooks/useCoins';
import { ZOOM_API_KEYS } from '../constants';

interface SessionData {
  teacher: {
    name: string;
    email: string;
    skill: string;
    coins: number;
    duration: string;
    zoomLink?: string;
  };
  learner: {
    name: string;
    email?: string;
    skill: string;
  };
  videos?: string[];
  assessments?: string[];
  completed?: boolean;
}

interface ChatMessage {
    sender: 'teacher' | 'learner';
    text: string;
    timestamp: number;
}

const LiveClassPage: React.FC = () => {
  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const [rating, setRating] = useState('5 Star (Excellent)');
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);
  
  const { user } = useAuth();
  const { addCoins } = useCoins();
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const chatContainerRef = useRef<HTMLDivElement>(null);
  
  const [newVideoLink, setNewVideoLink] = useState('');
  const [newAssessment, setNewAssessment] = useState('');

  // Use a deterministic key based on emails to ensure both parties hit the same record
  const chatKey = sessionData 
    ? `skillhive_live_chat_${sessionData.teacher.email}_${sessionData.learner.email || sessionData.learner.name}` 
    : null;
    
  const isCurrentUserTeacher = user?.email === sessionData?.teacher.email;

  useEffect(() => {
    try {
      const data = localStorage.getItem('skillhive_acceptedData');
      if (data) {
        const parsedData = JSON.parse(data);
        if(!parsedData.videos) parsedData.videos = [];
        if(!parsedData.assessments) parsedData.assessments = [];
        setSessionData(parsedData);
        setIsCompleted(parsedData.completed || false);
      }
    } catch (error) {
      console.error('Failed to load session data', error);
    }
  }, []);

  // Sync Chat History with Polling
  useEffect(() => {
    if (chatKey) {
        const loadChat = () => {
            try {
                const storedHistory = localStorage.getItem(chatKey);
                if (storedHistory) {
                    const parsed = JSON.parse(storedHistory);
                    // Only update if history actually changed to avoid scroll issues
                    if (parsed.length !== chatHistory.length) {
                        setChatHistory(parsed);
                    }
                } else if (sessionData) {
                    const initial: ChatMessage = { 
                        sender: 'teacher', 
                        text: `Hi ${sessionData.learner.name}! Let's start our session on ${sessionData.teacher.skill}.`,
                        timestamp: Date.now()
                    };
                    setChatHistory([initial]);
                    localStorage.setItem(chatKey, JSON.stringify([initial]));
                }
            } catch (error) { console.error("Failed to load chat history", error) }
        };

        loadChat();
        const interval = setInterval(loadChat, 1000); 
        return () => clearInterval(interval);
    }
  }, [chatKey, sessionData, chatHistory.length]);

  useEffect(() => {
    if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const handleSendMessage = () => {
    if (!userInput.trim() || !sessionData || !user || !chatKey) return;
    
    const senderRole: 'teacher' | 'learner' = isCurrentUserTeacher ? 'teacher' : 'learner';
    const newMessage: ChatMessage = { 
        sender: senderRole, 
        text: userInput,
        timestamp: Date.now()
    };
    
    // Read current state from storage to avoid overwriting polled changes
    const currentStored = JSON.parse(localStorage.getItem(chatKey) || '[]');
    const updatedHistory = [...currentStored, newMessage];
    
    localStorage.setItem(chatKey, JSON.stringify(updatedHistory));
    setChatHistory(updatedHistory);
    setUserInput('');
  };
  
  const handleFileShare = (e: React.FormEvent) => {
    e.preventDefault();
    if (file) {
      setMessage(`Successfully shared "${file.name}"!`);
      setFile(null);
      const input = document.getElementById('file-upload') as HTMLInputElement;
      if (input) input.value = '';
    } else {
      setMessage('Please select a file to share.');
    }
  };

  const handleCompleteCourse = () => {
    if (!sessionData || isCompleted || !isCurrentUserTeacher) return;

    addCoins(sessionData.teacher.coins, 'app');
    setIsCompleted(true);
    const updatedSessionData = { ...sessionData, completed: true };
    localStorage.setItem('skillhive_acceptedData', JSON.stringify(updatedSessionData));
    setSessionData(updatedSessionData);
    setMessage(`✅ Course completed! ${sessionData.teacher.coins} coins awarded to ${sessionData.teacher.name}.`);
  };

  const handleJoinZoom = () => {
      if (!sessionData) return;
      if (sessionData.teacher.zoomLink) {
          window.open(sessionData.teacher.zoomLink, '_blank');
          return;
      }
      const teacherName = sessionData.teacher.name;
      const storedLinks = JSON.parse(localStorage.getItem('skillhive_teacher_zoom_links') || '{}');
      const zoomUrl = storedLinks[teacherName] || ZOOM_API_KEYS[teacherName] || "https://zoom.us/join";
      window.open(zoomUrl, '_blank');
  };

  if (!sessionData) {
    return <div className="text-center p-8 text-gray-500">Loading live session...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg">
      <header className="text-center mb-8 border-b pb-4 border-gray-200 dark:border-gray-700">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">🔥 Live Class Session</h1>
      </header>
      
      <section className="mb-8">
        <h2 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-4">Class Details</h2>
        <div className="bg-purple-50 dark:bg-gray-700 p-6 rounded-lg border-l-4 border-purple-500">
            <div className="grid grid-cols-2 gap-4 text-gray-800 dark:text-gray-200">
                <p><strong>Teacher:</strong></p><p>{sessionData.teacher.name}</p>
                <p><strong>Learner:</strong></p><p>{sessionData.learner.name}</p>
                <p><strong>Course:</strong></p><p>{sessionData.teacher.skill}</p>
            </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-8">
              <section className="bg-gray-50 dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-4"><i className="fas fa-video mr-2 text-blue-500"></i>Recorded Videos</h2>
                {sessionData.videos && sessionData.videos.length > 0 ? (
                    <ul className="list-disc list-inside space-y-2">
                        {sessionData.videos.map((vid, i) => (
                            <li key={i} className="text-blue-600 underline truncate"><a href={vid} target="_blank" rel="noopener noreferrer">{vid}</a></li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-gray-500 text-sm">No videos uploaded yet.</p>
                )}
                
                {isCurrentUserTeacher && (
                    <div className="mt-4 flex gap-2">
                        <input type="text" value={newVideoLink} onChange={e => setNewVideoLink(e.target.value)} placeholder="Paste video link" className="flex-1 p-2 text-sm border rounded dark:bg-gray-800 dark:border-gray-600" />
                        <button onClick={() => { 
                            if(!newVideoLink.trim()) return;
                            const updated = { ...sessionData, videos: [...(sessionData.videos || []), newVideoLink] };
                            setSessionData(updated);
                            localStorage.setItem('skillhive_acceptedData', JSON.stringify(updated));
                            setNewVideoLink('');
                        }} className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600">Add</button>
                    </div>
                )}
              </section>

              <section className="bg-gray-50 dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-4"><i className="fas fa-clipboard-list mr-2 text-orange-500"></i>Assessments</h2>
                {sessionData.assessments && sessionData.assessments.length > 0 ? (
                    <ul className="list-disc list-inside space-y-2">
                        {sessionData.assessments.map((task, i) => (
                            <li key={i} className="text-gray-800 dark:text-gray-200">{task}</li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-gray-500 text-sm">No assessments assigned yet.</p>
                )}

                 {isCurrentUserTeacher && (
                    <div className="mt-4 flex gap-2">
                        <input type="text" value={newAssessment} onChange={e => setNewAssessment(e.target.value)} placeholder="Add task or quiz link" className="flex-1 p-2 text-sm border rounded dark:bg-gray-800 dark:border-gray-600" />
                        <button onClick={() => {
                            if(!newAssessment.trim()) return;
                            const updated = { ...sessionData, assessments: [...(sessionData.assessments || []), newAssessment] };
                            setSessionData(updated);
                            localStorage.setItem('skillhive_acceptedData', JSON.stringify(updated));
                            setNewAssessment('');
                        }} className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600">Add</button>
                    </div>
                )}
              </section>

               <section>
                <h2 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-4">Share Files</h2>
                <form onSubmit={handleFileShare} className="flex flex-col gap-2">
                    <input type="file" id="file-upload" onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)} className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 dark:file:bg-purple-900 dark:file:text-purple-300 file:text-purple-700 hover:file:bg-purple-100" />
                    <button type="submit" className="py-2 bg-purple-500 text-white font-semibold rounded-lg hover:bg-purple-600 transition shadow-md">
                        Share File
                    </button>
                </form>
                {message && <p className="mt-2 text-green-600 text-sm">{message}</p>}
              </section>
          </div>

          <div className="space-y-8">
             <section>
                <button onClick={handleJoinZoom} className="w-full text-center block py-4 px-4 bg-blue-600 text-white rounded-xl font-bold text-xl hover:bg-blue-700 transition-all duration-300 shadow-xl transform hover:scale-105">
                    <i className="fas fa-video mr-3"></i> Join Zoom Class
                </button>
                <p className="text-center text-sm text-gray-500 mt-2">Personal meeting link provided by {sessionData.teacher.name}.</p>
              </section>

              <section className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 flex flex-col h-[500px]">
                <div className="p-4 border-b dark:border-gray-700 font-bold text-gray-700 dark:text-gray-200">
                    <i className="fas fa-comments mr-2"></i>Live Chat
                </div>
                <div ref={chatContainerRef} className="flex-grow p-4 space-y-4 overflow-y-auto bg-gray-50 dark:bg-gray-900">
                    {chatHistory.map((msg, index) => {
                        const amITheSender = (isCurrentUserTeacher && msg.sender === 'teacher') || (!isCurrentUserTeacher && msg.sender === 'learner');
                        return (
                            <div key={index} className={`flex ${amITheSender ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] px-4 py-2 rounded-2xl ${amITheSender ? 'bg-purple-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200'}`}>
                                    <p className="text-[10px] opacity-75 mb-1 font-bold uppercase">{msg.sender === 'teacher' ? 'Teacher' : 'Learner'}</p>
                                    <p className="text-sm">{msg.text}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
                <div className="p-4 border-t dark:border-gray-700 flex items-center bg-gray-50 dark:bg-gray-800">
                    <input
                        type="text"
                        value={userInput}
                        onChange={(e) => setUserInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Type a message..."
                        className="flex-grow p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-white dark:bg-gray-700 dark:text-white"
                    />
                    <button onClick={handleSendMessage} className="ml-3 py-2 px-4 bg-purple-500 text-white rounded-lg font-semibold hover:bg-purple-600">
                        <i className="fas fa-paper-plane"></i>
                    </button>
                </div>
            </section>
          </div>
      </div>
      
      <hr className="my-8 dark:border-gray-600"/>

      <section className="my-8 text-center bg-gray-100 dark:bg-gray-700 p-6 rounded-xl">
        <h2 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-4">Course Actions</h2>
        {!isCurrentUserTeacher && (
             <div className="mb-4">
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Rate this Session</label>
                <select value={rating} onChange={(e) => setRating(e.target.value)} className="p-2 border border-gray-300 rounded mb-2 dark:bg-gray-800">
                    <option>5 Star (Excellent)</option>
                    <option>4 Star (Good)</option>
                    <option>3 Star (Average)</option>
                    <option>2 Star (Below Average)</option>
                    <option>1 Star (Poor)</option>
                </select>
             </div>
        )}
        
        {isCompleted ? (
            <div className="p-4 bg-green-200 text-green-800 rounded-lg inline-block">
                <p className="font-bold"><i className="fas fa-check-circle mr-2"></i>Course Completed</p>
            </div>
        ) : (
            <button
                onClick={handleCompleteCourse}
                disabled={!isCurrentUserTeacher}
                className="py-3 px-8 bg-green-500 text-white rounded-lg font-bold shadow-lg hover:bg-green-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isCurrentUserTeacher ? 'Mark Course as Complete & Collect Coins' : 'Waiting for Teacher to Complete'}
            </button>
        )}
      </section>
    </div>
  );
};

export default LiveClassPage;
