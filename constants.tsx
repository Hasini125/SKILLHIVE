
import { Course, Project, Question, FacultyCourse } from './types';

export const SIDEBAR_LINKS = [
  { icon: 'fa-tachometer-alt', label: 'Dashboard', href: '/dashboard' },
  { icon: 'fa-home', label: 'Home', href: '/home' },
  { icon: 'fa-graduation-cap', label: 'Learn', href: '/learn' },
  { icon: 'fa-chalkboard-teacher', label: 'Teach', href: '/teach' },
  { icon: 'fa-user-graduate', label: 'Learn with Faculty', href: '/learn-with-faculty' },
  { icon: 'fa-coins', label: 'Swap Coins', href: '/swapcoins' },
  { icon: 'fa-layer-group', label: 'Builder Board', href: '/builderboard' },
  { icon: 'fa-info-circle', label: 'About', href: '/about' },
  { icon: 'fa-envelope', label: 'Contact', href: '/contact' }
];

export const AUTHORIZED_TEACHERS = [
  "Dr. Alice Smith",
  "Dr. Bob Johnson",
  "Dr. Charlie Lee",
  "Dr. Ravi Kumar",
  "Chef Anjali",
  "Mr. Kiran",
  "Admin Teacher"
];

/**
 * ZOOM_API_KEYS
 * Simulates a mapping of Teachers/Subjects to unique Zoom Meeting URLs.
 * These are managed by the SkillHive system.
 */
export const ZOOM_API_KEYS: { [key: string]: string } = {
  "Dr. Alice Smith": "https://zoom.us/j/alice-html-basics-112233",
  "Dr. Bob Johnson": "https://zoom.us/j/bob-css-design-445566",
  "Dr. Charlie Lee": "https://zoom.us/j/charlie-js-pro-778899",
  "Dr. Ravi Kumar": "https://zoom.us/j/ravi-speaking-101010",
  "Chef Anjali": "https://zoom.us/j/anjali-cooking-202020",
  "Mr. Kiran": "https://zoom.us/j/kiran-photography-303030",
  "Admin Teacher": "https://zoom.us/j/admin-global-class-000000"
};

export const SKILLS = ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'Python', 'AI/ML', 'UI/UX Design', 'Data Science', 'Solidity', 'Cooking'];

export const COURSE_DATA: { [key: string]: { coins: number; duration: string } } = {
  "HTML": { coins: 9, duration: "3 Days" },
  "CSS": { coins: 12, duration: "4 Days" },
  "JavaScript": { coins: 15, duration: "5 Days" },
  "React": { coins: 20, duration: "5 Days" },
  "Node.js": { coins: 18, duration: "6 Days" },
  "Python": { coins: 25, duration: "7 Days" },
  "AI/ML": { coins: 40, duration: "10 Days" },
  "UI/UX Design": { coins: 14, duration: "4 Days" },
  "Data Science": { coins: 30, duration: "8 Days" },
  "Solidity": { coins: 35, duration: "7 Days" },
  "Cooking": { coins: 10, duration: "2 Days" }
};

export const MOCK_COURSES: Course[] = [
  { 
    id: 'c1', 
    title: 'HTML Basics', 
    category: 'HTML', 
    facultyName: 'John Doe', 
    duration: '2 week(s)', 
    difficulty: 'Beginner', 
    cost: 5, 
    description: 'Learn the fundamentals of HTML.',
    img: 'https://i.ytimg.com/vi/88PXJAA6szs/maxresdefault.jpg',
    resources: [
      { name: 'HTML Tags Cheat Sheet', link: '#' },
      { name: 'HTML Example Page', link: '#' },
    ] 
  },
  { 
    id: 'c2', 
    title: 'CSS Styling', 
    category: 'CSS', 
    facultyName: 'Jane Smith', 
    duration: '3 week(s)', 
    difficulty: 'Intermediate', 
    cost: 10, 
    description: 'Master advanced CSS concepts.',
    img: 'https://th.bing.com/th/id/OIP.zmAegOzUSLQ_d6tSl_iZwwHaEK?w=298&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3',
    resources: [
      { name: 'CSS Flexbox Guide', link: '#' },
      { name: 'CSS Grid Tutorial', link: '#' },
    ]
  },
  { 
    id: 'c3', 
    title: 'JavaScript Programming', 
    category: 'JavaScript', 
    facultyName: 'Sam Wilson', 
    duration: '4 week(s)', 
    difficulty: 'Intermediate', 
    cost: 15, 
    description: 'A deep dive into JavaScript for web development.',
    img: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=900&q=60&auto=format&fit=crop',
    resources: [
      { name: 'JS Promises', link: '#' },
      { name: 'JS Async/Await', link: '#' },
    ]
  },
  { 
    id: 'c4', 
    title: 'React for Beginners', 
    category: 'React', 
    facultyName: 'Alexa Ray', 
    duration: '4 Weeks', 
    difficulty: 'Beginner', 
    cost: 50, 
    description: 'Learn the fundamentals of React.',
    img: 'https://i.ytimg.com/vi/SqcY0GlETPk/maxresdefault.jpg',
    resources: [
      { name: 'React Docs', link: '#' },
      { name: 'Create React App', link: '#' },
    ] 
  },
  { 
    id: 'c5', 
    title: 'Python for Data Science', 
    category: 'Python', 
    facultyName: 'Peter Parker', 
    duration: '8 Weeks', 
    difficulty: 'Intermediate', 
    cost: 100, 
    description: 'A deep dive into Python for data analysis.',
    img: 'https://www.pragimtech.com/wp-content/uploads/2019/03/python-for-data-science.jpg',
    resources: [
      { name: 'Pandas Cheatsheet', link: '#' },
      { name: 'Numpy Guide', link: '#' },
    ]
  },
];

export const MOCK_PROJECTS: Project[] = [];

export const MOCK_QUESTIONS: Question[] = [
    { id: 'q1', category: 'HTML', question: 'What does HTML stand for?', options: ['Hyper Text Markup Language', 'Home Tool Markup Language', 'Hyperlinks and Text Markup Language'], correctAnswer: 'Hyper Text Markup Language' },
    { id: 'q2', category: 'CSS', question: 'Which property is used to change the background color?', options: ['color', 'bgcolor', 'background-color'], correctAnswer: 'background-color' },
    { id: 'q3', category: 'JavaScript', question: 'How do you write "Hello World" in an alert box?', options: ['alert("Hello World");', 'msgBox("Hello World");', 'alertBox("Hello World");'], correctAnswer: 'alert("Hello World");' },
    { id: 'q4', category: 'React', question: 'Which hook is used to manage state in a functional component?', options: ['useState', 'useEffect', 'useState()'], correctAnswer: 'useState' },
    { id: 'q5', category: 'Python', question: 'How do you insert comments in Python code?', options: ['// This is a comment', '# This is a comment', '/* This is a comment */'], correctAnswer: '# This is a comment' },
    { id: 'q6', category: 'AI/ML', question: 'What is a common library for machine learning in Python?', options: ['NumPy', 'Scikit-learn', 'Pandas'], correctAnswer: 'Scikit-learn' },
    { id: 'q7', category: 'UI/UX Design', question: 'What is a wireframe?', options: ['A high-fidelity prototype', 'A basic visual guide for a layout', 'A type of user testing'], correctAnswer: 'A basic visual guide for a layout' },
    { id: 'q8', category: 'Node.js', question: 'What is Node.js?', options: ['A frontend framework', 'A JavaScript runtime environment', 'A database'], correctAnswer: 'A JavaScript runtime environment' },
    { id: 'q9', category: 'Data Science', question: 'Which Python library is widely used for data manipulation and analysis?', options: ['Matplotlib', 'TensorFlow', 'Pandas'], correctAnswer: 'Pandas' },
    { id: 'q10', category: 'Solidity', question: 'Solidity is primarily used for writing smart contracts on which blockchain?', options: ['Bitcoin', 'Ethereum', 'Solana'], correctAnswer: 'Ethereum' },
    { id: 'q11', category: 'Cooking', question: 'What does "al dente" mean?', options: ['To the tooth', 'Very soft', 'Overcooked'], correctAnswer: 'To the tooth' },
    { id: 'q12', category: 'HTML', question: 'Which HTML tag is used to define an internal style sheet?', options: ['<script>', '<css>', '<style>'], correctAnswer: '<style>' },
    { id: 'q13', category: 'CSS', question: 'What is the correct CSS syntax for making all the <p> elements bold?', options: ['p {text-size:bold;}', 'p {font-weight:bold;}', '<p style="font-size:bold;">'], correctAnswer: 'p {font-weight:bold;}' },
    { id: 'q14', category: 'JavaScript', question: 'Which operator is used to assign a value to a variable?', options: ['*', '=', 'x', '-'], correctAnswer: '=' },
    { id: 'q15', category: 'React', question: 'What is JSX?', options: ['JavaScript XML', 'JavaScript Extension', 'JSON Syntax'], correctAnswer: 'JavaScript XML' },
];

export const FACULTY_COURSES_DATA: FacultyCourse[] = [
    {
        id: "fc1",
        title: "HTML Basics",
        difficulty: "Basic",
        price: 10,
        weeks: 2,
        img: "https://i.ytimg.com/vi/88PXJAA6szs/maxresdefault.jpg",
        faculty: { name: "Dr. Alice Smith", phd: "PhD in Computer Science" },
        videos: ["https://www.w3schools.com/html/mov_bbb.mp4", "https://www.w3schools.com/html/movie.mp4"],
        notices: [
            "Videos will be uploaded at 10 AM daily",
            "Submit assignments by Friday",
            "Zoom session every Saturday: <a href='#' target='_blank' class='text-blue-500 hover:underline'>Join Zoom</a>"
        ]
    },
    {
        id: "fc2",
        title: "CSS Styling",
        difficulty: "Medium",
        price: 20,
        weeks: 3,
        img: "https://th.bing.com/th/id/OIP.zmAegOzUSLQ_d6tSl_iZwwHaEK?w=298&h=180&c=7&r=0&o=7&dpr=1.3&pid=1.7&rm=3",
        faculty: { name: "Dr. Bob Johnson", phd: "PhD in Design and UI" },
        videos: ["https://www.w3schools.com/html/mov_bbb.mp4"],
        notices: [
            "New grid lesson uploaded",
            "Project submission deadline extended",
            "Zoom session every Saturday: <a href='#' target='_blank' class='text-blue-500 hover:underline'>Join Zoom</a>"
        ]
    },
    {
        id: "fc3",
        title: "JavaScript Programming",
        difficulty: "Hard",
        price: 35,
        weeks: 4,
        img: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=900&q=60&auto=format&fit=crop",
        faculty: { name: "Dr. Charlie Lee", phd: "PhD in Software Engineering" },
        videos: ["https://www.w3schools.com/html/movie.mp4"],
        notices: [
            "Live Q&A every Wednesday",
            "Final project demo next week",
            "Zoom session every Saturday: <a href='#' target='_blank' class='text-blue-500 hover:underline'>Join Zoom</a>"
        ]
    },
    {
        id: "fc4",
        title: "Speaking Skills",
        difficulty: "Basic",
        price: 15,
        weeks: 2,
        languages: ["English", "Telugu", "Tamil", "Malayalam", "Hindi", "Kannada", "Chinese", "Japanese"],
        img: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900&q=60&auto=format&fit=crop",
        faculty: { name: "Dr. Ravi Kumar", phd: "PhD in Communication" },
        videos: ["https://www.w3schools.com/html/movie.mp4"],
        notices: [
            "Practice exercises every Wednesday",
            "Zoom session every Saturday: <a href='#' target='_blank' class='text-blue-500 hover:underline'>Join Zoom</a>"
        ]
    },
    {
        id: "fc5",
        title: "Cooking",
        difficulty: "Medium",
        price: 25,
        weeks: 3,
        cuisine: ["South Indian", "North Indian", "Italian", "Mexican"],
        img: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=900&q=60&auto=format&fit=crop",
        faculty: { name: "Chef Anjali", phd: "Master Chef" },
        videos: ["https://www.w3schools.com/html/mov_bbb.mp4"],
        notices: ["Zoom session every Saturday: <a href='#' target='_blank' class='text-blue-500 hover:underline'>Join Zoom</a>"]
    },
    {
        id: "fc6",
        title: "Photography",
        difficulty: "Hard",
        price: 30,
        weeks: 4,
        img: "https://www.artslaw.com.au/wp-content/uploads/2018/10/annie-spratt-ogDort6vKuE-unsplash-scaled.jpg",
        faculty: { name: "Mr. Kiran", phd: "Professional Photographer" },
        videos: ["https://www.w3schools.com/html/movie.mp4"],
        notices: ["Zoom session every Saturday: <a href='#' target='_blank' class='text-blue-500 hover:underline'>Join Zoom</a>"]
    }
];
