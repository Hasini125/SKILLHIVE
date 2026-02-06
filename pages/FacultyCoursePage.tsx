
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { FACULTY_COURSES_DATA, ZOOM_API_KEYS } from '../constants';

interface ChatMessage {
    sender: 'user' | 'faculty';
    text: string;
}

const StarRating = ({ onRate }: { onRate: (rating: number) => void }) => {
    const [rating, setRating] = useState(0);
    const [hover, setHover] = useState(0);

    return (
        <div className="flex items-center justify-center space-x-1">
            {[...Array(5)].map((_, index) => {
                const starValue = index + 1;
                return (
                    <button
                        key={starValue}
                        type="button"
                        className={`text-3xl transition-colors ${starValue <= (hover || rating) ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'}`}
                        onClick={() => {
                            setRating(starValue);
                            onRate(starValue);
                        }}
                        onMouseEnter={() => setHover(starValue)}
                        onMouseLeave={() => setHover(0)}
                    >
                        <i className="fas fa-star"></i>
                    </button>
                );
            })}
        </div>
    );
};


const FacultyCoursePage: React.FC = () => {
    const { courseId } = useParams<{ courseId: string }>();
    const { user } = useAuth();
    const course = useMemo(() => FACULTY_COURSES_DATA.find(c => c.id === courseId), [courseId]);
    const courseChatKey = `skillhive_chat_${courseId}_${user?.email}`;
    
    // Zoom Countdown State
    const [timeLeft, setTimeLeft] = useState<string>('');
    const [isClassLive, setIsClassLive] = useState(false);

    // Dynamic Faculty Name
    const [actualFacultyName, setActualFacultyName] = useState<string>('');
    const [zoomLink, setZoomLink] = useState<string>('https://zoom.us');

    // User-to-Faculty Chat State
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [userInput, setUserInput] = useState('');
    const chatContainerRef = useRef<HTMLDivElement>(null);

    // Assignment Data State
    const [myAssignments, setMyAssignments] = useState<any[]>([]);
    const [assignmentFile, setAssignmentFile] = useState<File | null>(null);
    const [assignmentMsg, setAssignmentMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

    // Rating State
    const [ratingSubmitted, setRatingSubmitted] = useState(false);

    // Load Enrollment & Assignment Data
    useEffect(() => {
        if (!user || !courseId) return;

        const loadData = () => {
            // 1. Fetch Teacher Name
            const requests = JSON.parse(localStorage.getItem('skillhive_faculty_requests') || '[]');
            const myRequest = requests.find((req: any) => req.studentEmail === user.email && req.courseId === courseId);
            
            let facultyName = course?.faculty.name || 'Faculty';
            if (myRequest && myRequest.acceptedBy) {
                facultyName = myRequest.acceptedBy;
            }
            setActualFacultyName(facultyName);
            
            // 2. Fetch Zoom Link via Custom Teacher Links first, then API Key Registry
            const storedLinks = JSON.parse(localStorage.getItem('skillhive_teacher_zoom_links') || '{}');
            setZoomLink(storedLinks[facultyName] || ZOOM_API_KEYS[facultyName] || "https://zoom.us/join");

            // 3. Fetch Assignments & Marks
            const allAssignments = JSON.parse(localStorage.getItem('skillhive_assignments') || '[]');
            const filtered = allAssignments.filter((a: any) => a.studentEmail === user.email && a.courseId === courseId);
            setMyAssignments(filtered);
        };

        loadData();
        const interval = setInterval(loadData, 3000);
        return () => clearInterval(interval);
    }, [user, courseId, course]);

    // Chat Polling
    useEffect(() => {
        if (!course || !actualFacultyName) return;

        const loadChat = () => {
            try {
                const storedHistory = localStorage.getItem(courseChatKey);
                if (storedHistory) {
                    setChatHistory(JSON.parse(storedHistory));
                } else {
                    const initialMessage: ChatMessage = { sender: 'faculty', text: `Hi! I'm ${actualFacultyName}. Welcome to the course!` };
                    setChatHistory([initialMessage]);
                    localStorage.setItem(courseChatKey, JSON.stringify([initialMessage]));
                }
            } catch (error) {}
        };

        loadChat();
        const interval = setInterval(loadChat, 2000);
        return () => clearInterval(interval);
    }, [courseChatKey, course, actualFacultyName]);

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [chatHistory]);

    // Zoom Timer
    useEffect(() => {
        const nextClassDate = new Date();
        nextClassDate.setHours(10, 0, 0, 0);
        const daysUntilSat = (6 - nextClassDate.getDay() + 7) % 7;
        nextClassDate.setDate(nextClassDate.getDate() + daysUntilSat);

        const interval = setInterval(() => {
            const distance = nextClassDate.getTime() - new Date().getTime();
            if (distance < 0) {
                setIsClassLive(true); setTimeLeft("Live Now!");
            } else {
                const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
                const s = Math.floor((distance % (1000 * 60)) / 1000);
                setTimeLeft(`${h}h ${m}m ${s}s`);
            }
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const handleSendMessage = () => {
        if (!userInput.trim()) return;
        const updatedHistory: ChatMessage[] = [...chatHistory, { sender: 'user', text: userInput }];
        setChatHistory(updatedHistory);
        localStorage.setItem(courseChatKey, JSON.stringify(updatedHistory));
        setUserInput('');
    };

    const handleAssignmentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!assignmentFile) return setAssignmentMsg({ text: "⚠ Select a file.", type: 'error' });

        const newAssign = {
            id: Date.now().toString(),
            studentEmail: user?.email,
            studentName: user?.name,
            courseId: course?.id,
            courseTitle: course?.title,
            fileName: assignmentFile.name,
            timestamp: Date.now(),
            status: 'submitted'
        };

        const existing = JSON.parse(localStorage.getItem('skillhive_assignments') || '[]');
        localStorage.setItem('skillhive_assignments', JSON.stringify([...existing, newAssign]));
        setAssignmentMsg({ text: "✅ Submitted to Faculty!", type: 'success' });
        setAssignmentFile(null);
    };

    const handleJoinZoom = () => {
        window.open(zoomLink, '_blank');
    };

    if (!course) return <div className="p-8 text-center">Course not found.</div>;

    return (
        <div className="space-y-12 pb-20">
            <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border-b-4 border-purple-500">
                <h1 className="text-3xl font-black text-gray-800 dark:text-white uppercase tracking-tighter">{course.title}</h1>
                <p className="text-gray-500 mt-1 font-bold">Guided by {actualFacultyName}</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-8">
                    {/* Zoom Countdown */}
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 relative">
                        <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4"><i className="fas fa-video mr-2 text-blue-500"></i>Next Live Class</h3>
                        <div className="text-4xl font-black text-blue-600 font-mono mb-4">{timeLeft}</div>
                        <button onClick={handleJoinZoom} className="w-full py-4 bg-blue-600 text-white font-black rounded-xl hover:bg-blue-700 transition shadow-lg">JOIN SESSION</button>
                    </div>

                    {/* Chat Box */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg h-[500px] flex flex-col border border-gray-100 dark:border-gray-700">
                        <h3 className="text-lg font-bold p-4 border-b dark:border-gray-700">Message {actualFacultyName}</h3>
                        <div ref={chatContainerRef} className="flex-grow p-4 space-y-4 overflow-y-auto bg-gray-50 dark:bg-gray-900/30">
                            {chatHistory.map((msg, i) => (
                                <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <p className={`max-w-[85%] px-4 py-2 rounded-2xl text-sm ${msg.sender === 'user' ? 'bg-purple-600 text-white' : 'bg-white dark:bg-gray-700'}`}>
                                        {msg.text}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <div className="p-4 border-t dark:border-gray-700 flex gap-2">
                            <input type="text" value={userInput} onChange={e => setUserInput(e.target.value)} onKeyPress={e => e.key === 'Enter' && handleSendMessage()} className="flex-grow p-3 bg-gray-100 dark:bg-gray-700 rounded-xl outline-none" placeholder="Ask faculty..." />
                            <button onClick={handleSendMessage} className="p-3 bg-purple-600 text-white rounded-xl"><i className="fas fa-paper-plane"></i></button>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-2 space-y-8">
                    {/* Materials & Notices */}
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
                        <h3 className="text-2xl font-bold mb-6">Course Materials</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                           {course.videos.map((v, i) => <video key={i} controls src={v} className="w-full rounded-xl shadow-md border dark:border-gray-600" />)}
                        </div>
                        <div className="p-6 bg-yellow-50 dark:bg-gray-700/50 rounded-2xl border border-yellow-200 dark:border-gray-600">
                            <h4 className="font-bold text-yellow-800 dark:text-yellow-400 mb-2">Faculty Board</h4>
                            <ul className="list-disc list-inside text-sm space-y-2">
                               {course.notices.map((n, i) => <li key={i} dangerouslySetInnerHTML={{ __html: n }} />)}
                            </ul>
                        </div>
                    </div>

                    {/* Assignments & Grading Section */}
                    <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700">
                        <h3 className="text-2xl font-bold mb-6">Assignments & Grading</h3>
                        
                        <div className="space-y-4 mb-8">
                            {myAssignments.length > 0 ? (
                                myAssignments.map(a => (
                                    <div key={a.id} className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 flex justify-between items-center">
                                        <div>
                                            <p className="font-bold text-gray-800 dark:text-white">{a.fileName}</p>
                                            <p className="text-[10px] text-gray-500 uppercase font-black">Status: {a.status}</p>
                                        </div>
                                        <div className="text-right">
                                            {a.marks ? (
                                                <div className="px-4 py-2 bg-green-100 text-green-700 rounded-lg font-black text-xl shadow-inner">
                                                    {a.marks}
                                                </div>
                                            ) : (
                                                <span className="text-xs text-gray-400 font-bold bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full italic">Pending Grade</span>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-400 italic">No assignments submitted yet.</p>
                            )}
                        </div>

                        <form onSubmit={handleAssignmentSubmit} className="flex flex-col sm:flex-row gap-4 p-6 bg-purple-50 dark:bg-purple-900/20 rounded-2xl border border-purple-100 dark:border-purple-800">
                           <input type="file" onChange={e => setAssignmentFile(e.target.files ? e.target.files[0] : null)} className="flex-grow text-sm" />
                           <button type="submit" className="px-8 py-3 bg-purple-600 text-white font-black rounded-xl hover:bg-purple-700 transition shadow-lg whitespace-nowrap">SUBMIT NEW</button>
                        </form>
                    </div>

                    <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 text-center">
                        {ratingSubmitted ? <p className="font-bold text-green-600">Feedback Received!</p> : (
                            <form onSubmit={(e) => { e.preventDefault(); setRatingSubmitted(true); }}>
                                <h3 className="text-lg font-bold mb-4">How is your learning experience?</h3>
                                <StarRating onRate={() => {}} />
                                <button className="mt-6 px-10 py-3 bg-purple-600 text-white font-bold rounded-xl shadow-lg">Submit Review</button>
                            </form>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FacultyCoursePage;
