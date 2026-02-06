import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useCoins } from '../hooks/useCoins';
import { Project, ChatMessage } from '../types';

const COIN_MAP: { [key: string]: number } = {
  'Frontend': 100,
  'Backend & Database': 170,
  'Full Stack': 200,
};

const BuilderBoardPage: React.FC = () => {
  const { user } = useAuth();
  const { totalCoins, addCoins, spendCoins } = useCoins();

  const [view, setView] = useState<'post' | 'find' | 'upload' | 'manage'>('post');
  const [projects, setProjects] = useState<Project[]>([]);
  const [message, setMessage] = useState<string>('');
  const [activeChatProjectId, setActiveChatProjectId] = useState<number | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [confirmAcceptId, setConfirmAcceptId] = useState<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [timeLimit, setTimeLimit] = useState('');
  const [appType, setAppType] = useState('');
  const [type, setType] = useState<'Frontend' | 'Backend & Database' | 'Full Stack' | ''>('');
  const [ideaFile, setIdeaFile] = useState<File | null>(null);

  // Development process states
  const [prototypeLink, setPrototypeLink] = useState('');
  const [finalCodeFile, setFinalCodeFile] = useState<File | null>(null);

  useEffect(() => {
    const loadData = () => {
      const stored = JSON.parse(localStorage.getItem('skillHiveProjects') || '[]');
      setProjects(stored);
    };
    loadData();
    const interval = setInterval(loadData, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChatProjectId, projects]);

  const saveProjects = (updated: Project[]) => {
    setProjects(updated);
    localStorage.setItem('skillHiveProjects', JSON.stringify(updated));
  };

  const handlePostProject = (e: React.FormEvent) => {
    e.preventDefault();
    const offerCoins = COIN_MAP[type] || 0;
    
    // Strict Coin Balance Check
    if (totalCoins < offerCoins) {
      return setMessage(`❌ Insufficient Balance! This project requires ${offerCoins} coins. You currently have ${totalCoins} coins. Please swap more coins to proceed.`);
    }

    // Mandatory File Brief Check
    if (!ideaFile) {
      return setMessage("❌ Please choose a project brief or idea document file to continue.");
    }

    const newProject: Project = {
      id: Date.now(),
      posterName: user?.name || 'User',
      posterEmail: user?.email || '',
      title,
      description,
      timeLimit,
      appType,
      type,
      offerCoins,
      ideaDocument: ideaFile.name,
      status: 'open',
      chatHistory: []
    };

    saveProjects([newProject, ...projects]);
    setMessage(`✅ Project "${title}" posted successfully! Coins will be deducted only when you approve the developer's delivered prototype.`);
    setTitle(''); setDescription(''); setTimeLimit(''); setAppType(''); setType(''); setIdeaFile(null);
    setView('manage');
  };

  const handleAcceptWork = () => {
    if (!confirmAcceptId) return;
    const updated = projects.map(p => {
      if (p.id === confirmAcceptId) {
        return { ...p, status: 'in-progress' as const, builderName: user?.name, builderEmail: user?.email };
      }
      return p;
    });
    saveProjects(updated);
    setConfirmAcceptId(null);
    setView('upload');
  };

  const handleSubmitPrototype = (projectId: number) => {
    if (!prototypeLink) return setMessage("❌ Please provide a prototype link!");
    const updated = projects.map(p => {
      if (p.id === projectId) {
        return { ...p, status: 'prototype-submitted' as const, prototypeUrl: prototypeLink };
      }
      return p;
    });
    saveProjects(updated);
    setMessage("✅ Prototype submitted for review. The poster must approve it before you can upload final code.");
    setPrototypeLink('');
  };

  const handleApprovePrototype = (projectId: number) => {
    const project = projects.find(p => p.id === projectId);
    if (!project) return;

    if (totalCoins < project.offerCoins) {
        return setMessage(`❌ Insufficient coins to approve. You need ${project.offerCoins} coins.`);
    }

    if (spendCoins(project.offerCoins)) {
        const updated = projects.map(p => {
            if (p.id === projectId) {
                return { ...p, status: 'approved' as const };
            }
            return p;
        });
        saveProjects(updated);
        setMessage(`💎 Prototype Approved! ${project.offerCoins} coins are now held. The developer has been notified to deliver the final source code.`);
    }
  };

  const handleSubmitFinalCode = (projectId: number) => {
    if (!finalCodeFile) return setMessage("❌ Please select the source code file!");
    const updated = projects.map(p => {
      if (p.id === projectId) {
        return { ...p, status: 'completed' as const, finalCodeFileName: finalCodeFile.name };
      }
      return p;
    });
    saveProjects(updated);
    
    const project = projects.find(p => p.id === projectId);
    if (project) {
        addCoins(project.offerCoins, 'app');
    }

    setMessage("✅ Source code delivered! Your earnings have been credited to your account.");
    setFinalCodeFile(null);
  };

  const handleDownloadCode = (project: Project) => {
    // Simulated code delivery content
    const content = `SkillHive Builder Board - Code Delivery\nProject: ${project.title}\nDeveloper: ${project.builderName}\n\n[DELIVERED SOURCE CODE METADATA]\nFile Name: ${project.finalCodeFileName}\nProject Reference: SH-${project.id}\nReward Released: ${project.offerCoins} Coins\n\nNote: This is a secure download of the developer's submitted project files.`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SkillHive_${project.title.replace(/\s+/g, '_')}_Code.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSendMessage = (projectId: number) => {
    if (!chatInput.trim() || !user) return;
    const newMessage: ChatMessage = {
      senderEmail: user.email,
      senderName: user.name,
      text: chatInput,
      timestamp: Date.now()
    };
    const updated = projects.map(p => {
      if (p.id === projectId) {
        return { ...p, chatHistory: [...p.chatHistory, newMessage] };
      }
      return p;
    });
    saveProjects(updated);
    setChatInput('');
  };

  const activeBuildingProject = projects.find(p => p.builderEmail === user?.email && p.status !== 'completed' && p.status !== 'disputed');

  return (
    <div className="max-w-5xl mx-auto pb-20 px-4">
      {/* Alert Modal */}
      {message && (
        <div className="fixed inset-0 bg-black/60 z-[60] flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-2xl w-full max-w-sm text-center border-t-4 border-purple-500 animate-in fade-in zoom-in duration-300">
            <p className="font-bold text-gray-800 dark:text-gray-200 mb-6">{message}</p>
            <button onClick={() => setMessage('')} className="w-full py-3 bg-purple-600 text-white font-bold rounded-xl shadow-lg hover:bg-purple-700 transition">Dismiss</button>
          </div>
        </div>
      )}

      {/* Accept Project Warning Modal (Matching User's Request Image) */}
      {confirmAcceptId && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-[#111827] w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-500 border border-gray-700">
            <div className="p-8">
               <div className="flex items-center gap-3 mb-6">
                 <div className="w-10 h-10 bg-yellow-500/20 rounded-full flex items-center justify-center">
                    <i className="fas fa-handshake text-yellow-500 text-xl"></i>
                 </div>
                 <h3 className="text-2xl font-black text-white">Project Commitment</h3>
               </div>
               
               {/* Warning Banners (Design exactly as shown in user's image) */}
               <div className="space-y-4 mb-8">
                  <div className="bg-[#5c3e0e] border-l-4 border-[#b45309] p-5 flex items-start gap-4">
                     <i className="fas fa-exclamation-triangle text-[#fbbf24] mt-1 text-xl"></i>
                     <p className="text-[#fef3c7] font-medium text-lg leading-snug">
                        The project will be marked complete and removed from the board.
                     </p>
                  </div>
                  <div className="bg-[#5c3e0e] border-l-4 border-[#b45309] p-5 flex items-start gap-4">
                     <i className="fas fa-exclamation-triangle text-[#fbbf24] mt-1 text-xl"></i>
                     <p className="text-[#fef3c7] font-medium text-lg leading-snug">
                        If you don't complete this work on time, you must pay double the offered coins back to the user.
                     </p>
                  </div>
               </div>

               <p className="text-gray-400 mb-8 italic text-sm">By accepting, you commit to delivering a high-quality prototype followed by complete source code as per the requirements.</p>

               <div className="flex flex-col sm:flex-row gap-4">
                  <button onClick={handleAcceptWork} className="flex-1 py-4 bg-purple-600 hover:bg-purple-700 text-white font-black rounded-xl transition-all shadow-xl hover:shadow-purple-500/30 text-lg uppercase tracking-wider">
                     I Accept Terms
                  </button>
                  <button onClick={() => setConfirmAcceptId(null)} className="flex-1 py-4 bg-gray-700 hover:bg-gray-600 text-white font-bold rounded-xl transition-all">
                     Back to Board
                  </button>
               </div>
            </div>
          </div>
        </div>
      )}

      <div className="text-center mb-10">
        <h1 className="text-4xl font-black text-gray-800 dark:text-white tracking-tight">Builder Board</h1>
        <p className="text-gray-500 mt-2 font-medium">Verify Quality with Prototypes, Deliver Value with Code</p>
      </div>

      <nav className="flex flex-wrap justify-center gap-2 mb-10 bg-white dark:bg-gray-800 p-2 rounded-2xl shadow-md inline-flex mx-auto border border-gray-100 dark:border-gray-700">
        {[
          { id: 'post', label: 'Post Project', icon: 'fa-plus' },
          { id: 'find', label: 'Find Work', icon: 'fa-search' },
          { id: 'manage', label: 'My Requests', icon: 'fa-briefcase' },
          { id: 'upload', label: 'Working On', icon: 'fa-tools' },
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setView(tab.id as any)}
            className={`px-6 py-2 rounded-xl font-bold transition-all flex items-center gap-2 ${view === tab.id ? 'bg-purple-600 text-white shadow-lg' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
          >
            <i className={`fas ${tab.icon}`}></i> {tab.label}
          </button>
        ))}
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-6">
          {view === 'post' && (
            <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Post New Project</h2>
                <div className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-lg font-bold text-sm">
                   Balance: {totalCoins} 💰
                </div>
              </div>
              <form onSubmit={handlePostProject} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold mb-2">Project Title</label>
                  <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full p-4 bg-gray-50 dark:bg-gray-700 rounded-xl border-none ring-1 ring-gray-200 focus:ring-2 focus:ring-purple-500 outline-none" required placeholder="e.g. Real-time Crypto Dashboard" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold mb-2">Full Requirements Description</label>
                  <textarea value={description} onChange={e => setDescription(e.target.value)} className="w-full p-4 bg-gray-50 dark:bg-gray-700 rounded-xl border-none ring-1 ring-gray-200 focus:ring-2 focus:ring-purple-500 outline-none h-32" required placeholder="Outline exactly what you need built..."></textarea>
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2">Platform Type</label>
                  <select value={appType} onChange={e => setAppType(e.target.value)} className="w-full p-4 bg-gray-50 dark:bg-gray-700 rounded-xl outline-none" required>
                    <option value="">Select Category</option>
                    <option value="Web App">Web App</option>
                    <option value="Mobile App">Mobile App</option>
                    <option value="Browser Extension">Browser Extension</option>
                    <option value="UI Prototype">UI/UX Prototype</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-bold mb-2">Scope & Reward</label>
                  <select value={type} onChange={e => setType(e.target.value as any)} className="w-full p-4 bg-gray-50 dark:bg-gray-700 rounded-xl outline-none" required>
                    <option value="">Select Scope</option>
                    <option value="Frontend">Frontend Only (100 Coins)</option>
                    <option value="Backend & Database">Backend Logic (170 Coins)</option>
                    <option value="Full Stack">Full Stack Delivery (200 Coins)</option>
                  </select>
                </div>
                
                <div className="md:col-span-2">
                  <label className="block text-sm font-bold mb-2">Project Brief / Idea Document (Required)</label>
                  <div className="flex items-center justify-center w-full">
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-xl cursor-pointer bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-600 transition-all">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <i className="fas fa-upload text-gray-400 text-2xl mb-2"></i>
                            <p className="mb-1 text-sm text-gray-500 font-semibold">{ideaFile ? ideaFile.name : 'Choose File (PDF, ZIP, DOCX)'}</p>
                            <p className="text-xs text-gray-400">Max size 10MB</p>
                        </div>
                        <input type="file" className="hidden" onChange={e => setIdeaFile(e.target.files ? e.target.files[0] : null)} />
                    </label>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={totalCoins < (COIN_MAP[type] || 0)}
                  className={`md:col-span-2 py-4 text-white font-black rounded-xl shadow-xl transition-all ${totalCoins >= (COIN_MAP[type] || 0) ? 'bg-purple-600 hover:bg-purple-700' : 'bg-gray-400 cursor-not-allowed opacity-50'}`}
                >
                  {type ? `Post Project (${COIN_MAP[type]} Coins Reward)` : 'Select Scope to See Reward'}
                </button>
              </form>
            </div>
          )}

          {view === 'find' && (
            <div className="space-y-4">
              {projects.filter(p => p.status === 'open' && p.posterEmail !== user?.email).length > 0 ? (
                projects.filter(p => p.status === 'open' && p.posterEmail !== user?.email).map(p => (
                  <div key={p.id} className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row justify-between items-center group transition hover:shadow-md">
                    <div className="flex-1 w-full sm:w-auto">
                      <div className="flex gap-2 mb-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-blue-600 rounded-full uppercase">{p.appType}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 bg-purple-100 text-purple-600 rounded-full uppercase">{p.type}</span>
                      </div>
                      <h3 className="text-xl font-bold">{p.title}</h3>
                      <p className="text-sm text-gray-400 mt-1 line-clamp-1">{p.description}</p>
                      <div className="flex items-center gap-3 mt-3">
                         <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-[10px] font-bold">{p.posterName.charAt(0)}</div>
                         <p className="text-[10px] text-gray-500">By {p.posterName}</p>
                      </div>
                    </div>
                    <div className="text-right mt-4 sm:mt-0 sm:ml-4 flex items-center sm:block gap-4">
                      <p className="text-2xl font-black text-green-600 mb-0 sm:mb-2">{p.offerCoins}💰</p>
                      <button onClick={() => setConfirmAcceptId(p.id)} className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 shadow-lg transition transform hover:-translate-y-0.5">Accept</button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-3xl border border-gray-100">
                   <p className="text-gray-400">No open projects found. Check back later!</p>
                </div>
              )}
            </div>
          )}

          {view === 'manage' && (
            <div className="space-y-6">
              {projects.filter(p => p.posterEmail === user?.email).length > 0 ? (
                projects.filter(p => p.posterEmail === user?.email).map(p => (
                  <div key={p.id} className="bg-white dark:bg-gray-800 p-6 rounded-3xl shadow-md border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold">{p.title}</h3>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase mt-1 inline-block ${p.status === 'open' ? 'bg-gray-100 text-gray-500' : p.status === 'approved' ? 'bg-indigo-100 text-indigo-600' : p.status === 'completed' ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>{p.status.replace('-', ' ')}</span>
                      </div>
                      <button onClick={() => setActiveChatProjectId(p.id)} className="text-purple-600 font-bold text-sm bg-purple-50 px-3 py-1.5 rounded-lg hover:bg-purple-100"><i className="fas fa-comments mr-1"></i> Chat</button>
                    </div>
                    
                    {p.status === 'prototype-submitted' && (
                      <div className="bg-yellow-50 dark:bg-yellow-900/20 p-5 rounded-2xl border border-yellow-100 dark:border-yellow-800 mb-4 animate-pulse-slow">
                        <p className="font-bold text-yellow-800 dark:text-yellow-400 mb-2">Prototype Ready for Review:</p>
                        <a href={p.prototypeUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline text-sm break-all font-medium"><i className="fas fa-external-link-alt mr-2"></i>{p.prototypeUrl}</a>
                        <div className="flex flex-wrap gap-2 mt-4">
                          <button onClick={() => handleApprovePrototype(p.id)} className="bg-green-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg hover:bg-green-700">Approve & Pay Coins</button>
                          <button onClick={() => setMessage("Development Flagged: Support will review the project brief.")} className="bg-red-500 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg hover:bg-red-600">Reject Quality</button>
                        </div>
                      </div>
                    )}

                    {p.status === 'completed' && (
                      <div className="bg-green-50 dark:bg-green-900/20 p-5 rounded-2xl border border-green-100 dark:border-green-800">
                        <p className="font-bold text-green-800 dark:text-green-400 mb-3 flex items-center gap-2">
                           <i className="fas fa-check-circle"></i> Project Successfully Completed
                        </p>
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                             <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
                               <i className="fas fa-file-code"></i>
                             </div>
                             <div>
                               <p className="text-xs font-bold text-gray-500 uppercase">Delivered Asset</p>
                               <p className="text-sm font-medium italic truncate max-w-[200px]">{p.finalCodeFileName}</p>
                             </div>
                          </div>
                          <button 
                             onClick={() => handleDownloadCode(p)}
                             className="w-full sm:w-auto bg-blue-600 text-white px-6 py-3 rounded-xl text-sm font-black hover:bg-blue-700 transition shadow-lg flex items-center justify-center gap-2"
                          >
                             <i className="fas fa-download"></i> Download Source Code
                          </button>
                        </div>
                      </div>
                    )}

                    {!p.builderName && p.status === 'open' && <p className="text-sm text-gray-400 italic bg-gray-50 p-3 rounded-xl border border-dashed border-gray-200 mt-2">No developers have accepted this request yet.</p>}
                    {p.builderName && <p className="text-sm text-gray-500 mt-3 flex items-center gap-2"><i className="fas fa-user-circle text-gray-400"></i> Developer: <span className="font-bold text-gray-700 dark:text-gray-200">{p.builderName}</span></p>}
                  </div>
                ))
              ) : (
                <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-3xl">
                   <p className="text-gray-400">You haven't posted any project requests yet.</p>
                </div>
              )}
            </div>
          )}

          {view === 'upload' && (
            <div className="max-w-xl mx-auto">
              {activeBuildingProject ? (
                <div className="bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl border border-gray-100 dark:border-gray-700">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h2 className="text-2xl font-bold">{activeBuildingProject.title}</h2>
                      <p className="text-sm text-gray-500">Poster: {activeBuildingProject.posterName}</p>
                    </div>
                    <div className="px-3 py-1 bg-green-100 text-green-800 rounded-lg font-bold text-sm">
                      Reward: {activeBuildingProject.offerCoins} 💰
                    </div>
                  </div>
                  
                  <div className="space-y-8">
                    {activeBuildingProject.status === 'in-progress' && (
                      <div className="p-6 bg-purple-50 dark:bg-gray-900 rounded-2xl border border-purple-100 dark:border-gray-700">
                        <h3 className="font-bold mb-4 flex items-center gap-2"><span className="w-6 h-6 bg-purple-600 text-white rounded-full flex items-center justify-center text-[10px]">1</span> Submit Prototype Link</h3>
                        <p className="text-xs text-gray-500 mb-4">Host your initial implementation on Vercel, GitHub, or Share a Google Drive video link. Quality check required for coin release.</p>
                        <input type="text" value={prototypeLink} onChange={e => setPrototypeLink(e.target.value)} placeholder="https://your-preview-link.com" className="w-full p-4 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-purple-500 mb-4 bg-white dark:bg-gray-800 shadow-inner" />
                        <button onClick={() => handleSubmitPrototype(activeBuildingProject.id)} className="w-full py-4 bg-purple-600 text-white font-bold rounded-xl shadow-lg hover:bg-purple-700 transition">Submit Prototype for Review</button>
                      </div>
                    )}

                    {activeBuildingProject.status === 'prototype-submitted' && (
                      <div className="p-8 bg-yellow-50 dark:bg-gray-900 rounded-2xl text-center border border-yellow-200 shadow-inner">
                        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                          <i className="fas fa-hourglass-half text-yellow-500 text-2xl animate-spin-slow"></i>
                        </div>
                        <p className="font-bold text-yellow-800 text-lg">Poster Reviewing Work</p>
                        <p className="text-sm text-yellow-700 mt-2">Great job on the prototype! Once the poster approves the quality, coins will be secured and you can deliver the final code.</p>
                      </div>
                    )}

                    {activeBuildingProject.status === 'approved' && (
                      <div className="p-6 bg-green-50 dark:bg-gray-900 rounded-2xl border border-green-100">
                        <h3 className="font-bold text-green-800 mb-4 flex items-center gap-2"><span className="w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-[10px]">2</span> Deliver Final Source Code</h3>
                        <p className="text-xs text-green-700 mb-4 font-medium">Prototype approved! Coins are now held in escrow. Upload the full ZIP/RAR package to complete the job and get paid.</p>
                        <input type="file" onChange={e => setFinalCodeFile(e.target.files ? e.target.files[0] : null)} className="w-full mb-6 p-4 bg-white rounded-xl border border-green-200" accept=".zip,.rar,.7z" />
                        <button onClick={() => handleSubmitFinalCode(activeBuildingProject.id)} className="w-full py-4 bg-green-600 text-white font-black rounded-xl shadow-lg hover:bg-green-700 transition uppercase tracking-wide">Finalize & Deliver Code</button>
                      </div>
                    )}

                    <button onClick={() => setActiveChatProjectId(activeBuildingProject.id)} className="w-full py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 font-bold rounded-xl hover:bg-gray-200">
                      <i className="fas fa-comments mr-2"></i> Discuss Project
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-24 bg-white dark:bg-gray-800 rounded-3xl border-2 border-dashed border-gray-100">
                  <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <i className="fas fa-code text-3xl text-gray-200"></i>
                  </div>
                  <p className="text-gray-400 font-medium">You aren't currently developing any projects.</p>
                  <button onClick={() => setView('find')} className="mt-4 text-purple-600 font-bold hover:underline">Find Work Opportunities</button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl h-[640px] flex flex-col overflow-hidden border border-gray-100 dark:border-gray-700 sticky top-4">
            {activeChatProjectId ? (
              <>
                <div className="p-4 bg-purple-600 text-white flex justify-between items-center shadow-md">
                  <div className="flex items-center gap-3">
                     <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center font-bold">P</div>
                     <h3 className="font-bold truncate max-w-[140px]">{projects.find(p => p.id === activeChatProjectId)?.title}</h3>
                  </div>
                  <button onClick={() => setActiveChatProjectId(null)} className="text-white/80 hover:text-white"><i className="fas fa-times"></i></button>
                </div>
                <div className="flex-grow p-5 space-y-4 overflow-y-auto bg-gray-50 dark:bg-gray-900/50 scrollbar-hide">
                  {projects.find(p => p.id === activeChatProjectId)?.chatHistory.map((chat, i) => (
                    <div key={i} className={`flex flex-col ${chat.senderEmail === user?.email ? 'items-end' : 'items-start'}`}>
                      <span className="text-[10px] text-gray-400 mb-1 font-bold">{chat.senderName}</span>
                      <div className={`px-4 py-2.5 rounded-2xl max-w-[90%] text-sm shadow-sm ${chat.senderEmail === user?.email ? 'bg-purple-600 text-white rounded-tr-none' : 'bg-white dark:bg-gray-700 dark:text-white rounded-tl-none'}`}>
                        {chat.text}
                      </div>
                    </div>
                  ))}
                  <div ref={chatEndRef} />
                </div>
                <div className="p-4 border-t dark:border-gray-700 flex gap-2 bg-white dark:bg-gray-800">
                  <input 
                    type="text" 
                    value={chatInput} 
                    onChange={e => setChatInput(e.target.value)} 
                    onKeyPress={e => e.key === 'Enter' && handleSendMessage(activeChatProjectId)}
                    placeholder="Type message..." 
                    className="flex-grow p-3 bg-gray-100 dark:bg-gray-700 rounded-xl text-sm outline-none focus:ring-1 focus:ring-purple-500" 
                  />
                  <button onClick={() => handleSendMessage(activeChatProjectId)} className="p-3 bg-purple-600 text-white rounded-xl shadow-md hover:bg-purple-700 transition"><i className="fas fa-paper-plane"></i></button>
                </div>
              </>
            ) : (
              <div className="flex-grow flex flex-col items-center justify-center p-8 text-center bg-gray-50/50 dark:bg-gray-900/30">
                <div className="w-24 h-24 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center mb-6 shadow-sm border border-gray-100 dark:border-gray-700">
                  <i className="fas fa-comments text-4xl text-gray-200"></i>
                </div>
                <h4 className="font-bold text-gray-800 dark:text-gray-200 mb-2 text-lg">Direct Messaging</h4>
                <p className="text-sm text-gray-400 max-w-[220px]">Open chat on a project to communicate with the other party.</p>
              </div>
            )}
          </div>
        </div>
      </div>
      <style>{`
         .animate-pulse-slow { animation: pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite; }
         .animate-spin-slow { animation: spin 4s linear infinite; }
         @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.8; } }
         @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
};

export default BuilderBoardPage;