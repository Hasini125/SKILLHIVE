
import React from 'react';

const ContactPage: React.FC = () => {
  return (
    <div>
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-gray-800 dark:text-white">Contact the SkillHive Support Team</h1>
            <div className="w-24 h-1 bg-gradient-to-r from-purple-500 to-pink-500 mx-auto mt-4"></div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg">
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed mb-8">
            We're here to help! Whether you have technical questions or feedback on skill swaps, please use the appropriate contact method below.
          </p>

          <h2 className="text-2xl font-bold text-purple-600 dark:text-purple-400 mb-6">Inquiries & Support</h2>
          
          <div className="space-y-6 border-l-4 border-purple-200 dark:border-gray-700 pl-6">
            <div className="flex flex-col sm:flex-row">
              <p className="font-semibold text-gray-700 dark:text-gray-200 w-full sm:w-48 mb-1 sm:mb-0">General Inquiries:</p>
              <a href="mailto:info@skillhive.app" className="text-purple-500 hover:underline">info@skillhive.app</a>
            </div>
            <div className="flex flex-col sm:flex-row">
              <p className="font-semibold text-gray-700 dark:text-gray-200 w-full sm:w-48 mb-1 sm:mb-0">Technical Support:</p>
              <a href="mailto:support@skillhive.app" className="text-purple-500 hover:underline">support@skillhive.app</a>
            </div>
            <div className="flex flex-col sm:flex-row">
              <p className="font-semibold text-gray-700 dark:text-gray-200 w-full sm:w-48 mb-1 sm:mb-0">Product Feedback:</p>
              <a href="mailto:feedback@skillhive.app" className="text-purple-500 hover:underline">feedback@skillhive.app</a>
            </div>
             <div className="flex flex-col sm:flex-row items-start sm:items-center pt-4 border-t border-gray-200 dark:border-gray-700 mt-4">
              <p className="font-semibold text-gray-700 dark:text-gray-200 w-full sm:w-48 mb-1 sm:mb-0">Response Time:</p>
              <p className="text-gray-500 dark:text-gray-400">We aim to answer all support queries within 24-48 hours.</p>
            </div>
          </div>
          
          <p className="text-center text-gray-500 dark:text-gray-400 mt-10">
            Thank you for being part of the SkillHive community!
          </p>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
