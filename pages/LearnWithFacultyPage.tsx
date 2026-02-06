
import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useCoins } from '../hooks/useCoins';
import { FACULTY_COURSES_DATA, AUTHORIZED_TEACHERS, ZOOM_API_KEYS } from '../constants';
import { FacultyCourse } from '../types';

interface ChatMessage {
    sender: 'user' | 'faculty';
    text: string;
}

const LearnWithFacultyPage: React.FC = () => {
    const { user, updateUser } = useAuth();
    const { spendCoins, addCoins } = useCoins();
    const navigate = useNavigate();

    // -- Teacher State --
    const [facultyRequests, setFacultyRequests] = useState<any[]>([]);
    const [myStudents, setMyStudents] = useState<any[]>([]);
    
    // Zoom Link State
    const [isEditingZoom, setIsEditingZoom] = useState(false);
    const [customZoomLink, setCustomZoomLink] = useState('');
    
    // Chat Modal State
    const [activeChatStudent, setActiveChatStudent] = useState<any | null>(null);
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
    const [teacherInput, setTeacherInput] = useState('');
    const chatContainerRef = useRef<HTMLDivElement>(null);

    // Assignment Viewing & Grading State
    const [viewAssignmentsStudent, setViewAssignmentsStudent] = useState<any | null>(null);
    const [studentAssignments, setStudentAssignments] = useState<any[]>([]);
    const [marksInput, setMarksInput] = useState<{[key: string]: string}>({});

    // Load custom zoom link
    useEffect(() => {
        if (user?.role === 'teacher') {
            const storedLinks = JSON.parse(localStorage.getItem('skillhive_teacher_zoom_links') || '{}');
            setCustomZoomLink(storedLinks[user.name] || ZOOM_API_KEYS[user.name] || '');
        }
    }, [user]);

    // Multi-device simulation: Poll localStorage for data
    useEffect(() => {
        if (user?.role === 'teacher') {
            const loadTeacherData = () => {
                const allRequests = JSON.parse(localStorage.getItem('skillhive_faculty_requests') || '[]');
                
                // 1. Pending Requests (Students who enrolled from "other laptops")
                const pending = allRequests.filter((req: any) => req.status === 'pending');
                setFacultyRequests(pending);

                // 2. My Accepted Students
                const accepted = allRequests.filter((req: any) => req.status === 'accepted' && (req.acceptedBy === user.name)); 
                setMyStudents(accepted);
            };
            loadTeacherData();
            const interval = setInterval(loadTeacherData, 2000);
            return () => clearInterval(interval);
        }
    }, [user]);

    // -- Chat Polling for Teacher --
    useEffect(() => {
        if (activeChatStudent) {
            const chatKey = `skillhive_chat_${activeChatStudent.courseId}_${activeChatStudent.studentEmail}`;
            const loadChat = () => {
                const storedHistory = localStorage.getItem(chatKey);
                if (storedHistory) {
                    setChatHistory(JSON.parse(storedHistory));
                } else {
                     setChatHistory([]);
                }
            };
            loadChat();
            const interval = setInterval(loadChat, 1000); 
            return () => clearInterval(interval);
        }
    }, [activeChatStudent]);
    
    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [chatHistory]);


    // -- Student State --
    const enrolledCourseIds = user?.enrolledFacultyCourses || [];

    // -- Teacher Handlers --
    const handleSaveZoomLink = () => {
        if (!user) return;
        const storedLinks = JSON.parse(localStorage.getItem('skillhive_teacher_zoom_links') || '{}');
        storedLinks[user.name] = customZoomLink;
        localStorage.setItem('skillhive_teacher_zoom_links', JSON.stringify(storedLinks));
        setIsEditingZoom(false);
        alert("✅ Subject Zoom API/Link Updated!");
    };

    const handleAcceptFacultyRequest = (request: any) => {
        const allRequests = JSON.parse(localStorage.getItem('skillhive_faculty_requests') || '[]');
        const updatedRequests = allRequests.map((req: any) => {
            if (req.studentEmail === request.studentEmail && req.courseId === request.courseId) {
                return { 
                    ...req, 
                    status: 'accepted',
                    acceptedBy: user?.name || 'Faculty' 
                };
            }
            return req;
        });
        localStorage.setItem('skillhive_faculty_requests', JSON.stringify(updatedRequests));
        setFacultyRequests(prev => prev.filter(req => req !== request));
        alert(`✅ Accepted ${request.studentName} into the course!`);
    };
    
    const openChat = (student: any) => {
        setActiveChatStudent(student);
    };

    const closeChat = () => {
        setActiveChatStudent(null);
        setChatHistory([]);
    };

    const handleSendTeacherMessage = () => {
        if (!teacherInput.trim() || !activeChatStudent) return;
        
        const chatKey = `skillhive_chat_${activeChatStudent.courseId}_${activeChatStudent.studentEmail}`;
        const newMessage: ChatMessage = { sender: 'faculty', text: teacherInput };
        const updatedHistory = [...chatHistory, newMessage];
        
        setChatHistory(updatedHistory);
        localStorage.setItem(chatKey, JSON.stringify(updatedHistory));
        setTeacherInput('');
    };

    // Assignment Viewing & Marks Logic
    const openAssignments = (student: any) => {
        setViewAssignmentsStudent(student);
        const allAssignments = JSON.parse(localStorage.getItem('skillhive_assignments') || '[]');
        const filtered = allAssignments.filter((a: any) => 
            a.studentEmail === student.studentEmail && a.courseId === student.courseId
        );
        setStudentAssignments(filtered);
        
        // Initialize marks input
        const marks: any = {};
        filtered.forEach((a: any) => {
            if (a.marks) marks[a.id] = a.marks;
        });
        setMarksInput(marks);
    };

    const closeAssignments = () => {
        setViewAssignmentsStudent(null);
        setStudentAssignments([]);
        setMarksInput({});
    };

    const handleSaveMarks = (assignmentId: string) => {
        const marksValue = marksInput[assignmentId];
        if (!marksValue) return;

        const allAssignments = JSON.parse(localStorage.getItem('skillhive_assignments') || '[]');
        const updated = allAssignments.map((a: any) => {
            if (a.id === assignmentId) {
                return { ...a, marks: marksValue };
            }
            return a;
        });
        localStorage.setItem('skillhive_assignments', JSON.stringify(updated));
        
        // Update local state to reflect change immediately
        setStudentAssignments(studentAssignments.map(a => a.id === assignmentId ? { ...a, marks: marksValue } : a));
        alert(`✅ Marks saved for assignment!`);
    };
    
    const handleStartZoom = () => {
        const teacherName = user?.name || "";
        const storedLinks = JSON.parse(localStorage.getItem('skillhive_teacher_zoom_links') || '{}');
        const meetingLink = storedLinks[teacherName] || ZOOM_API_KEYS[teacherName] || "https://zoom.us/start";
        window.open(meetingLink, '_blank');
    };

    // -- Student Handlers --
    const handleEnroll = (course: FacultyCourse) => {
        if (!user || enrolledCourseIds.includes(course.id)) return;
    
        const completeEnrollment = (deducted: boolean) => {
            updateUser({
                ...user,
                enrolledFacultyCourses: [...user.enrolledFacultyCourses, course.id]
            });

            const requests = JSON.parse(localStorage.getItem('skillhive_faculty_requests') || '[]');
            requests.push({
                studentEmail: user.email,
                studentName: user.name,
                courseId: course.id,
                courseTitle: course.title,
                facultyName: course.faculty.name, 
                status: 'pending',
                timestamp: Date.now()
            });
            localStorage.setItem('skillhive_faculty_requests', JSON.stringify(requests));

            alert(`✅ Enrollment Request Sent! Please wait for Faculty to accept.`);
            navigate(`/faculty-course/${course.id}`);
        };

        if (spendCoins(course.price)) {
            completeEnrollment(true);
        } else {
             // Basic Fallback for insufficient coins
             alert("Not enough coins! Please swap more coins to enroll.");
             navigate('/swapcoins');
        }
    };

    // --- RENDER FOR TEACHER ---
    if (user?.role === 'teacher') {
        // Double check authorized names just in case
        if (!AUTHORIZED_TEACHERS.includes(user.name)) {
            return (
                <div className="text-center py-20 bg-red-50 rounded-xl border border-red-200">
                    <i className="fas fa-lock text-5xl text-red-500 mb-4"></i>
                    <h2 className="text-2xl font-bold text-red-700">Restricted Access</h2>
                    <p className="text-red-600">This area is only for authorized faculty members.</p>
                </div>
            );
        }

        return (
            <div className="container mx-auto px-4 py-8 relative">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white">
                            👨‍🏫 Faculty Management Portal
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-2">Authenticated as: <span className="font-bold text-purple-600">{user.name}</span></p>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                        {isEditingZoom ? (
                            <div className="flex gap-2 w-full">
                                <input 
                                    type="text" 
                                    value={customZoomLink} 
                                    onChange={(e) => setCustomZoomLink(e.target.value)}
                                    placeholder="Enter Zoom Link or API URL"
                                    className="p-2 border rounded-lg flex-grow dark:bg-gray-700 dark:text-white dark:border-gray-600 outline-none focus:ring-2 focus:ring-purple-500"
                                />
                                <button 
                                    onClick={handleSaveZoomLink}
                                    className="bg-green-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-green-700 transition"
                                >
                                    Save
                                </button>
                                <button 
                                    onClick={() => setIsEditingZoom(false)}
                                    className="bg-gray-400 text-white px-4 py-2 rounded-lg font-bold hover:bg-gray-500 transition"
                                >
                                    X
                                </button>
                            </div>
                        ) : (
                            <>
                                <button 
                                    onClick={() => setIsEditingZoom(true)}
                                    className="bg-purple-100 text-purple-700 px-4 py-2 rounded-full font-bold hover:bg-purple-200 transition flex items-center justify-center border border-purple-200"
                                >
                                    <i className="fas fa-edit mr-2"></i> Set Zoom API Link
                                </button>
                                <button 
                                    onClick={handleStartZoom}
                                    className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-full shadow-lg transform hover:scale-105 transition flex items-center justify-center"
                                >
                                    <i className="fas fa-video mr-2"></i> Open My Subject Zoom
                                </button>
                            </>
                        )}
                    </div>
                </div>
                
                {/* Pending Requests Section */}
                <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg border-2 border-indigo-100 dark:border-indigo-900 mb-10">
                    <h2 className="text-2xl font-bold text-indigo-700 dark:text-indigo-300 mb-6 flex items-center">
                        <i className="fas fa-user-clock mr-3"></i> Pending Enrollments (New Students)
                    </h2>
                    
                    {facultyRequests.length > 0 ? (
                        <div className="grid gap-4">
                            {facultyRequests.map((req, idx) => (
                                <div key={idx} className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg flex flex-col sm:flex-row justify-between items-center border border-gray-200 dark:border-gray-600 shadow-sm transition hover:shadow-md">
                                    <div className="mb-4 sm:mb-0 text-left w-full">
                                        <div className="flex items-center gap-3 mb-1">
                                            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-bold">
                                                {req.studentName.charAt(0)}
                                            </div>
                                            <p className="font-bold text-gray-800 dark:text-white text-lg">{req.studentName}</p>
                                        </div>
                                        <p className="text-gray-600 dark:text-gray-300 ml-1">Applying for: <strong className="text-indigo-600 dark:text-indigo-400">{req.courseTitle}</strong></p>
                                        <p className="text-xs text-gray-400 ml-1 mt-1">Requested: {new Date(req.timestamp).toLocaleDateString()} {new Date(req.timestamp).toLocaleTimeString()}</p>
                                    </div>
                                    <button 
                                        onClick={() => handleAcceptFacultyRequest(req)}
                                        className="px-8 py-3 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transition shadow-lg flex items-center whitespace-nowrap"
                                    >
                                        <i className="fas fa-check-circle mr-2"></i> Accept
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12 bg-gray-50 dark:bg-gray-700/50 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600">
                            <i className="fas fa-inbox text-4xl text-gray-400 mb-3"></i>
                            <p className="text-gray-500 dark:text-gray-400 text-lg">No pending enrollments from students.</p>
                        </div>
                    )}
                </div>

                {/* My Accepted Students Section */}
                <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg border-2 border-green-100 dark:border-green-900 mb-10">
                    <h2 className="text-2xl font-bold text-green-700 dark:text-green-300 mb-6 flex items-center">
                        <i className="fas fa-users mr-3"></i> Student Progress & Grading
                    </h2>
                    
                    {myStudents.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {myStudents.map((student, idx) => (
                                <div key={idx} className="bg-gray-50 dark:bg-gray-700 p-6 rounded-lg border border-gray-200 dark:border-gray-600 shadow-sm relative">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center text-green-600 font-bold text-xl">
                                            {student.studentName.charAt(0)}
                                        </div>
                                        <div className="text-left">
                                            <p className="font-bold text-gray-800 dark:text-white">{student.studentName}</p>
                                            <p className="text-xs text-gray-500">{student.studentEmail}</p>
                                        </div>
                                    </div>
                                    <div className="mb-4 text-left">
                                         <span className="bg-indigo-100 text-indigo-800 text-xs px-2 py-1 rounded-full font-semibold">{student.courseTitle}</span>
                                    </div>
                                    <div className="space-y-2">
                                        <button 
                                            onClick={() => openChat(student)}
                                            className="w-full py-2 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 transition flex items-center justify-center gap-2"
                                        >
                                            <i className="fas fa-comments"></i> Chat
                                        </button>
                                        <button 
                                            onClick={() => openAssignments(student)}
                                            className="w-full py-2 bg-orange-500 text-white font-semibold rounded-lg hover:bg-orange-600 transition flex items-center justify-center gap-2"
                                        >
                                            <i className="fas fa-marker"></i> Give Marks
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-500">
                            You haven't accepted any students yet.
                        </div>
                    )}
                </div>

                {/* TEACHER CHAT MODAL */}
                {activeChatStudent && (
                    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-gray-800 w-full max-w-lg rounded-xl shadow-2xl flex flex-col h-[600px] animate-fade-in-down">
                            <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center bg-purple-600 text-white rounded-t-xl text-left">
                                <div>
                                    <h3 className="font-bold text-lg">{activeChatStudent.studentName}</h3>
                                    <p className="text-xs opacity-80">{activeChatStudent.courseTitle}</p>
                                </div>
                                <button onClick={closeChat} className="text-white hover:text-gray-200">
                                    <i className="fas fa-times text-xl"></i>
                                </button>
                            </div>
                            
                            <div ref={chatContainerRef} className="flex-grow p-4 space-y-4 overflow-y-auto bg-gray-50 dark:bg-gray-900">
                                {chatHistory.map((msg, idx) => (
                                    <div key={idx} className={`flex ${msg.sender === 'faculty' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-xs px-4 py-2 rounded-2xl text-left ${msg.sender === 'faculty' ? 'bg-purple-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200'}`}>
                                            <p className="text-xs opacity-75 mb-1">{msg.sender === 'faculty' ? 'You' : activeChatStudent.studentName}</p>
                                            <p>{msg.text}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="p-4 border-t dark:border-gray-700 flex items-center bg-white dark:bg-gray-800 rounded-b-xl">
                                <input
                                    type="text"
                                    value={teacherInput}
                                    onChange={(e) => setTeacherInput(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSendTeacherMessage()}
                                    placeholder="Type a message..."
                                    className="flex-grow p-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white"
                                />
                                <button onClick={handleSendTeacherMessage} className="ml-3 py-2 px-4 bg-purple-500 text-white rounded-lg font-semibold hover:bg-purple-600">
                                    <i className="fas fa-paper-plane"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* TEACHER GRADING MODAL */}
                {viewAssignmentsStudent && (
                    <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-gray-800 w-full max-w-lg rounded-xl shadow-2xl animate-fade-in-down overflow-hidden">
                            <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center bg-orange-500 text-white rounded-t-xl text-left">
                                <div>
                                    <h3 className="font-bold text-lg">Grade Student: {viewAssignmentsStudent.studentName}</h3>
                                    <p className="text-xs opacity-90">{viewAssignmentsStudent.courseTitle}</p>
                                </div>
                                <button onClick={closeAssignments} className="text-white hover:text-gray-200">
                                    <i className="fas fa-times text-xl"></i>
                                </button>
                            </div>
                            
                            <div className="p-6 max-h-[400px] overflow-y-auto bg-gray-50 dark:bg-gray-900">
                                {studentAssignments.length > 0 ? (
                                    <div className="space-y-4">
                                        {studentAssignments.map((assign, idx) => (
                                            <div key={idx} className="bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm text-left">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div>
                                                        <p className="font-bold text-gray-800 dark:text-white flex items-center">
                                                            <i className="fas fa-file-alt mr-2 text-orange-500"></i>
                                                            {assign.fileName}
                                                        </p>
                                                        <p className="text-[10px] text-gray-500 mt-1 uppercase font-bold tracking-wider">Submitted: {new Date(assign.timestamp).toLocaleDateString()}</p>
                                                    </div>
                                                    <button className="text-blue-500 hover:text-blue-600 text-xs font-bold uppercase"><i className="fas fa-download mr-1"></i> View</button>
                                                </div>
                                                
                                                <div className="flex gap-2">
                                                    <input 
                                                        type="text" 
                                                        placeholder="Enter Marks (e.g. 95/100)"
                                                        value={marksInput[assign.id] || ''}
                                                        onChange={(e) => setMarksInput({...marksInput, [assign.id]: e.target.value})}
                                                        className="flex-grow p-2 border rounded-lg text-sm bg-gray-50 dark:bg-gray-700 outline-none focus:ring-1 focus:ring-orange-500"
                                                    />
                                                    <button 
                                                        onClick={() => handleSaveMarks(assign.id)}
                                                        className="px-4 py-2 bg-green-500 text-white rounded-lg text-xs font-bold hover:bg-green-600 transition"
                                                    >
                                                        Save
                                                    </button>
                                                </div>
                                                {assign.marks && (
                                                    <p className="mt-2 text-xs font-bold text-green-600">Current Marks: {assign.marks}</p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center text-gray-500 py-8">
                                        <i className="fas fa-folder-open text-4xl mb-3 text-gray-300"></i>
                                        <p>No assignments submitted yet.</p>
                                    </div>
                                )}
                            </div>
                            
                            <div className="p-4 bg-gray-100 dark:bg-gray-800 text-right">
                                <button onClick={closeAssignments} className="px-6 py-2 bg-gray-300 dark:bg-gray-700 text-gray-800 dark:text-white rounded-lg font-bold hover:bg-gray-400 transition">
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // --- RENDER FOR STUDENT ---
    return (
        <div className="container mx-auto px-4 py-8">
            <div className="text-center mb-12">
                <h1 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white">
                    📚 Professional Faculty Courses
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">Learn from the experts. Certificates upon completion.</p>
            </div>

            <div className="flex flex-wrap justify-center gap-8">
                {FACULTY_COURSES_DATA.map((course) => (
                    <div key={course.id} className="w-full sm:w-[48%] lg:w-[30%] bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden flex flex-col transform hover:scale-105 transition-transform duration-300 border border-gray-100 dark:border-gray-700">
                        <div className="relative">
                            <img className="h-48 w-full object-cover" src={course.img} alt={course.title} />
                            <div className="absolute top-2 right-2 px-3 py-1 bg-white/90 dark:bg-gray-900/90 rounded-full text-[10px] font-black uppercase text-purple-600">
                                {course.difficulty}
                            </div>
                        </div>
                        <div className="p-6 flex-grow flex flex-col">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{course.title}</h3>
                            <div className="flex items-center gap-2 mb-4">
                                <i className="fas fa-user-tie text-purple-500"></i>
                                <span className="text-xs font-bold text-gray-500 dark:text-gray-400">{course.faculty.name}</span>
                            </div>
                            <p className="text-lg font-black text-green-600 mb-2">{course.price}💰</p>
                            <p className="text-xs text-gray-400 mb-5">Access course materials, live sessions, and personalized feedback from our expert faculty.</p>
                            
                            <div className="mt-auto">
                                {enrolledCourseIds.includes(course.id) ? (
                                    <Link to={`/faculty-course/${course.id}`} className="w-full inline-block py-3 px-4 bg-indigo-600 text-white rounded-xl font-bold text-sm text-center hover:bg-indigo-700 transition shadow-lg">
                                        Open Course Dashboard
                                    </Link>
                                ) : (
                                    <button onClick={() => handleEnroll(course)} className="w-full py-3 px-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-bold hover:from-purple-600 hover:to-pink-600 transition-all duration-300 shadow-xl">
                                        Enroll Now
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default LearnWithFacultyPage;
