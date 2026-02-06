
import React from 'react';

const AboutPage: React.FC = () => {
  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">About SkillHive</h1>
      <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg space-y-6">
        <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500">
          Our Mission
        </h2>
        <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
          At SkillHive, we believe that knowledge should be accessible, collaborative, and rewarding. Our mission is to create a vibrant skill-exchange community where individuals can seamlessly switch between the roles of a learner and a teacher. We empower users to not only acquire new skills but also to share their expertise, collaborate on real-world projects, and earn tangible rewards for their contributions.
        </p>
        <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500">
          Our Vision
        </h2>
        <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
          We envision a future where learning is not a passive activity but an active, engaging, and circular economy. SkillHive aims to be the leading platform where skills are the currency. By connecting passionate learners with expert mentors and innovative projects, we are building a global ecosystem that fosters continuous growth, practical application of knowledge, and mutual success.
        </p>
        <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500">
          What is SkillHive?
        </h2>
        <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
          SkillHive is more than just a learning platform; it's a dynamic community built on the principle of reciprocal growth. Here's what makes us unique:
        </p>
        <ul className="list-disc list-inside text-gray-600 dark:text-gray-300 space-y-2">
          <li><strong>Learn & Earn:</strong> Enroll in courses by spending coins, and earn coins back by completing projects and passing exams.</li>
          <li><strong>Teach & Prosper:</strong> Share your knowledge by creating courses. When learners complete your course, you earn the rewards.</li>
          <li><strong>Build Together:</strong> The Builder Board is our collaborative hub. Post your project ideas or join existing ones to gain practical experience and earn coins.</li>
          <li><strong>Coin Economy:</strong> Our unique coin system fuels the platform. Coins can be earned, spent, and even swapped between users, making learning a valuable asset.</li>
        </ul>
      </div>
    </div>
  );
};

export default AboutPage;
