import React from 'react';
import { Project } from '../types';

interface ProjectCardProps {
  project: Project;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 transform hover:scale-105 transition-transform duration-300">
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{project.title}</h3>
      <p className="text-gray-600 dark:text-gray-400 mb-4">{project.description}</p>
      <div className="flex flex-wrap gap-2 mb-4">
        {/* FIX: Property 'techStack' does not exist on type 'Project'. Using 'type' instead. */}
        {project.type && (
          <span className="px-2 py-1 bg-purple-200 text-purple-800 dark:bg-purple-900 dark:text-purple-300 text-xs font-semibold rounded-full">{project.type}</span>
        )}
      </div>
      <div className="flex justify-between items-center text-gray-500 dark:text-gray-300 text-sm mb-4">
        {/* FIX: Property 'author' does not exist on type 'Project'. Using 'posterName' instead. */}
        <span><i className="fas fa-user-circle mr-2"></i>{project.posterName}</span>
        {/* FIX: Property 'duration' does not exist on type 'Project'. Using 'timeLimit' instead. */}
        <span><i className="fas fa-clock mr-2"></i>{project.timeLimit}</span>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500">
          {/* FIX: Property 'offeredCoins' does not exist on type 'Project'. Corrected to 'offerCoins'. */}
          <i className="fas fa-coins mr-2"></i>{project.offerCoins} Reward
        </span>
        <button className="py-2 px-4 rounded-full font-semibold text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 shadow-lg transition-all duration-300">
          Apply
        </button>
      </div>
    </div>
  );
};

export default ProjectCard;