import React from 'react';
import { Course } from '../types';

interface CourseCardProps {
  course: Course;
  onEnroll: (course: Course) => void;
  isEnrolled: boolean;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, onEnroll, isEnrolled }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden flex flex-col">
      <img className="h-40 w-full object-cover" src={course.img} alt={course.title} />
      <div className="p-6 flex flex-col flex-grow">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{course.title}</h3>
        
        <p className="text-gray-600 dark:text-gray-400 mb-1">
          <span className="font-semibold text-indigo-500 dark:text-indigo-400">Difficulty:</span> {course.difficulty}
        </p>
        <p className="text-gray-600 dark:text-gray-400 mb-1">
          <span className="font-semibold text-red-500">Price:</span> {course.cost} Coins
        </p>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          <span className="font-semibold">Duration:</span> {course.duration}
        </p>
        
        <div className="mb-4">
          <p className="font-semibold text-gray-700 dark:text-gray-200">Resources:</p>
          <ul className="mt-1 space-y-1">
            {course.resources.map(resource => (
              <li key={resource.name}>
                <a href={resource.link} className="text-blue-500 hover:underline text-sm" target="_blank" rel="noopener noreferrer">
                  {resource.name}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-auto">
          <button
            onClick={() => onEnroll(course)}
            disabled={isEnrolled}
            className={`w-full py-2 px-4 rounded-lg font-semibold text-white transition-all duration-300
              ${isEnrolled 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
          >
            {isEnrolled ? 'Enrolled' : 'Enroll Now'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;