import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { FACULTY_COURSES_DATA } from '../constants';
import EnrolledFacultyCourseView from '../components/EnrolledFacultyCourseView';
import { Link } from 'react-router-dom';

const EnrolledFacultyCoursesPage: React.FC = () => {
    const { user } = useAuth();
    const enrolledCourseIds = user?.enrolledFacultyCourses || [];
    const enrolledCourses = FACULTY_COURSES_DATA.filter(course => enrolledCourseIds.includes(course.id));

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white text-center mb-8">
                My Enrolled Faculty Courses
            </h1>

            {enrolledCourses.length > 0 ? (
                <div className="space-y-12">
                    {enrolledCourses.map(course => (
                        <EnrolledFacultyCourseView key={course.id} course={course} />
                    ))}
                </div>
            ) : (
                <div className="text-center bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg max-w-lg mx-auto">
                    <i className="fas fa-bookmark text-5xl text-purple-400 mb-4"></i>
                    <p className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-2">No Courses Yet</p>
                    <p className="text-gray-500 dark:text-gray-400 mb-6">You haven't enrolled in any faculty courses yet. Start exploring to unlock your learning materials!</p>
                    <Link to="/learn-with-faculty" className="py-2 px-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-lg shadow-md hover:opacity-90 transition duration-300">
                        Browse Courses
                    </Link>
                </div>
            )}
        </div>
    );
};

export default EnrolledFacultyCoursesPage;
