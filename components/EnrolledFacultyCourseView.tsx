import React, { useState, useEffect } from 'react';
import { FacultyCourse } from '../types';
import { useAuth } from '../hooks/useAuth';

interface EnrolledFacultyCourseViewProps {
  course: FacultyCourse;
}

const EnrolledFacultyCourseView: React.FC<EnrolledFacultyCourseViewProps> = ({ course }) => {
    const { user } = useAuth();
    const [assignmentFile, setAssignmentFile] = useState<File | null>(null);
    const [assignmentMsg, setAssignmentMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
    const [isAccepted, setIsAccepted] = useState(false);
    const [actualFacultyName, setActualFacultyName] = useState<string>('');

    useEffect(() => {
        if (!user || !course) return;
        const requests = JSON.parse(localStorage.getItem('skillhive_faculty_requests') || '[]');
        const myRequest = requests.find((req: any) => req.studentEmail === user.email && req.courseId === course.id);
        
        if (myRequest && myRequest.status === 'accepted') {
            setIsAccepted(true);
            // Use the specific teacher name who accepted the request
            setActualFacultyName(myRequest.acceptedBy || course.faculty.name);
        } else {
            setIsAccepted(false);
            setActualFacultyName(course.faculty.name); // Default fallback
        }
    }, [user, course]);

    const handleAssignmentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!assignmentFile) {
            setAssignmentMsg({ text: "⚠ Please select a file first.", type: 'error' });
            return;
        }

        // Save assignment to localStorage for the teacher to see
        const newAssignment = {
            id: Date.now().toString(),
            studentEmail: user?.email,
            studentName: user?.name,
            courseId: course.id,
            courseTitle: course.title,
            fileName: assignmentFile.name,
            timestamp: Date.now(),
            status: 'submitted'
        };

        const existingAssignments = JSON.parse(localStorage.getItem('skillhive_assignments') || '[]');
        localStorage.setItem('skillhive_assignments', JSON.stringify([...existingAssignments, newAssignment]));

        setAssignmentMsg({ text: `✅ Assignment "${assignmentFile.name}" submitted successfully! Sent to ${actualFacultyName}.`, type: 'success' });
        setAssignmentFile(null);
        // Reset the file input visually
        const fileInput = document.getElementById(`assignmentUpload-${course.id}`) as HTMLInputElement;
        if (fileInput) fileInput.value = '';
    };

    if (!course) return null;

    if (!isAccepted) {
        return (
            <div className="mt-12 bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-xl text-center border-l-4 border-yellow-500">
                <i className="fas fa-hourglass-half text-4xl text-yellow-500 mb-4"></i>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Enrollment Pending</h2>
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                    You have enrolled in <strong>{course.title}</strong>. Waiting for a Faculty member to accept your request.
                </p>
                <p className="text-sm text-gray-500">Please check back later or contact support if it takes too long.</p>
            </div>
        );
    }

    return (
        <div className="mt-12 bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-2xl animate-fade-in-down">
            <div className="text-center mb-6 border-b pb-4 border-gray-200 dark:border-gray-700">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">🎓 Faculty Teaching & Notices</h2>
                <p className="font-bold text-lg text-gray-700 dark:text-gray-300">{course.title} - Faculty: <span className="text-purple-500">{actualFacultyName}</span></p>
                <p className="text-gray-600 dark:text-gray-400">Course Duration: {course.weeks} week(s)</p>
            </div>

            <div className="mb-8">
                <h3 className="text-xl font-semibold mb-4 text-gray-700 dark:text-gray-300">📹 Teaching Videos</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {course.videos.map((video, index) => (
                       <video key={index} controls src={video} className="w-full rounded-lg shadow-md"></video>
                   ))}
                </div>
            </div>

             <div className="mb-8 p-6 bg-yellow-50 border border-yellow-200 dark:bg-gray-700 dark:border-gray-600 rounded-lg">
                <h3 className="text-xl font-semibold mb-3 text-yellow-800 dark:text-yellow-300">📢 Notices</h3>
                <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300">
                   {course.notices.map((notice, index) => (
                       <li key={index} dangerouslySetInnerHTML={{ __html: notice }}></li>
                   ))}
                </ul>
            </div>

            <div className="mt-8 p-6 bg-green-50 border border-green-200 dark:bg-gray-700 dark:border-gray-600 rounded-lg">
                <h3 className="text-xl font-semibold mb-3 text-green-800 dark:text-green-300">📂 Upload Your Assignment</h3>
                <form onSubmit={handleAssignmentSubmit} className="flex flex-col sm:flex-row items-center gap-4">
                   <input 
                     type="file" 
                     id={`assignmentUpload-${course.id}`}
                     onChange={(e) => setAssignmentFile(e.target.files ? e.target.files[0] : null)}
                     className="flex-grow w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-50 dark:file:bg-purple-900 dark:file:text-purple-300 file:text-purple-700 hover:file:bg-purple-100" 
                   />
                   <button type="submit" className="w-full sm:w-auto py-2 px-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 transition-all duration-300 shadow-lg">
                       Submit Assignment
                   </button>
                </form>
                {assignmentMsg && (
                   <p className={`mt-3 text-sm font-semibold ${assignmentMsg.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                       {assignmentMsg.text}
                   </p>
                )}
            </div>
            <style>{`
                @keyframes fade-in-down {
                  0% { opacity: 0; transform: translateY(-10px); }
                  100% { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-down { animation: fade-in-down 0.5s ease-out; }
            `}</style>
        </div>
    );
};

export default EnrolledFacultyCourseView;