import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Clock, 
  BookOpen, 
  FileText, 
  Plus, 
  Trash2, 
  Edit2, 
  ExternalLink, 
  Sparkles, 
  Check, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp, 
  LogOut, 
  ChevronDown, 
  ChevronUp, 
  ChevronRight,
  Search, 
  Link, 
  X,
  Wifi,
  Battery,
  Download,
  Upload,
  Target
} from 'lucide-react';
import { SBI_JA_SYLLABUS } from './syllabusData';
import { ExamUser, DailyProgress, SharedFile, StudyTarget } from './types';

// Initial Mock/Seed Data
const INITIAL_PROGRESS: DailyProgress[] = [
  {
    id: 'p1',
    user: 'Jitul',
    date: '2026-07-01',
    hours: 5.5,
    notes: 'Solved 20 quadratic equations and read 2 articles for English reading comprehension.'
  },
  {
    id: 'p2',
    user: 'Violina',
    date: '2026-07-01',
    hours: 6.2,
    notes: 'Completed Blood Relations prelims practice and studied Syllogism concepts.'
  },
  {
    id: 'p3',
    user: 'Jitul',
    date: '2026-07-02',
    hours: 4.0,
    notes: 'Mains syllabus DI mock test. Scored decently, need to focus on Speed and Accuracy.'
  },
  {
    id: 'p4',
    user: 'Violina',
    date: '2026-07-02',
    hours: 5.0,
    notes: 'Vocabulary builder, practiced Cloze Test exercises from Mains English section.'
  }
];

const INITIAL_FILES: SharedFile[] = [
  {
    id: 'f1',
    user: 'Jitul',
    name: 'SBI Clerk Prelims Mock 1 PDF Drive Link',
    url: 'https://drive.google.com',
    createdAt: '2026-07-01T14:00:00Z'
  },
  {
    id: 'f2',
    user: 'Violina',
    name: 'General Awareness Current Affairs Capsule',
    url: 'https://www.wikipedia.org',
    createdAt: '2026-07-02T11:15:00Z'
  }
];

const INITIAL_TARGETS: StudyTarget[] = [
  {
    id: 't1',
    creator: 'Jitul',
    category: ['prelims'],
    topics: [
      {
        section: 'Reasoning',
        points: ['Blood Relation', 'Syllogism'],
        category: 'prelims'
      }
    ],
    startDate: '2026-07-01',
    endDate: '2026-07-08',
    completed: false,
    createdAt: '2026-07-01T12:00:00Z'
  },
  {
    id: 't2',
    creator: 'Violina',
    category: ['mains'],
    topics: [
      {
        section: 'Quantitative Aptitude',
        points: ['Arithmetic Problems', 'Probability'],
        category: 'mains'
      }
    ],
    startDate: '2026-07-02',
    endDate: '2026-07-10',
    completed: true,
    createdAt: '2026-07-02T09:00:00Z',
    completedAt: '2026-07-03T18:00:00Z'
  }
];

export default function App() {
  // Navigation State: 'dashboard' | 'syllabus' | 'targets' | 'logs' | 'files'
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'syllabus' | 'targets' | 'logs' | 'files'>('dashboard');
  
  // Auth State
  const [currentUser, setCurrentUser] = useState<ExamUser | null>(null);
  
  // App Data State (Loaded from localStorage or initialized with Mock)
  const [progresses, setProgresses] = useState<DailyProgress[]>(() => {
    const saved = localStorage.getItem('prepus_progress');
    return saved ? JSON.parse(saved) : INITIAL_PROGRESS;
  });

  const [files, setFiles] = useState<SharedFile[]>(() => {
    const saved = localStorage.getItem('prepus_files');
    return saved ? JSON.parse(saved) : INITIAL_FILES;
  });

  const [targets, setTargets] = useState<StudyTarget[]>(() => {
    const saved = localStorage.getItem('prepus_targets');
    return saved ? JSON.parse(saved) : INITIAL_TARGETS;
  });

  const [excelUrl, setExcelUrl] = useState<string>(() => {
    return localStorage.getItem('prepus_excel_url') || 'https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqFffdY1MvpV1RBM3g/copy';
  });

  // Target Formulator state
  const [targetCategories, setTargetCategories] = useState<('prelims' | 'mains')[]>(['prelims']);
  const [targetSelectedSubject, setTargetSelectedSubject] = useState<string | null>(null);
  const [selectedTargetPoints, setSelectedTargetPoints] = useState<string[]>([]);
  const [targetStartDate, setTargetStartDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [targetEndDate, setTargetEndDate] = useState<string>(() => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [targetPhase, setTargetPhase] = useState<'selection' | 'dates'>('selection');

  // Save changes to localStorage
  useEffect(() => {
    localStorage.setItem('prepus_progress', JSON.stringify(progresses));
  }, [progresses]);

  useEffect(() => {
    localStorage.setItem('prepus_files', JSON.stringify(files));
  }, [files]);

  useEffect(() => {
    localStorage.setItem('prepus_targets', JSON.stringify(targets));
  }, [targets]);

  useEffect(() => {
    localStorage.setItem('prepus_excel_url', excelUrl);
  }, [excelUrl]);

  // Current Time / Clock
  const [currentTime, setCurrentTime] = useState<string>('');
  useEffect(() => {
    const updateTime = () => {
      const d = new Date();
      setCurrentTime(d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => clearInterval(interval);
  }, []);

  // UI States for Forms / Modals
  const [hoursInput, setHoursInput] = useState<string>('');
  const [notesInput, setNotesInput] = useState<string>('');
  const [editingProgressId, setEditingProgressId] = useState<string | null>(null);

  // Syllabus Viewer State
  const [syllabusSearch, setSyllabusSearch] = useState<string>('');
  const [selectedExam, setSelectedExam] = useState<string | null>(null); // null means click to open
  const [activeSyllabusLevel, setActiveSyllabusLevel] = useState<'prelims' | 'mains'>('prelims');
  const [expandedSyllabusSections, setExpandedSyllabusSections] = useState<Record<string, boolean>>({
    'Reasoning': true,
    'Quantitative Aptitude': true,
    'English Language': true,
    'English': true,
    'Reasoning Ability': true
  });

  // File Creation Modal
  const [isFileModalOpen, setIsFileModalOpen] = useState(false);
  const [fileNameInput, setFileNameInput] = useState('');
  const [fileUrlInput, setFileUrlInput] = useState('');
  const [fileSearch, setFileSearch] = useState('');

  // Toast & Notifications State
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Inline Delete Confirmation State
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Handle Save / Edit Daily Study Tracker
  const handleSaveProgress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const hours = parseFloat(hoursInput);
    if (isNaN(hours) || hours <= 0) {
      showToast("Please enter a valid study hours number.", "error");
      return;
    }

    if (editingProgressId) {
      // Edit mode
      setProgresses(prev => prev.map(p => {
        if (p.id === editingProgressId) {
          return {
            ...p,
            hours,
            notes: notesInput
          };
        }
        return p;
      }));
      setEditingProgressId(null);
      showToast("Study log updated successfully!", "success");
    } else {
      // Add mode
      const newProgress: DailyProgress = {
        id: 'p_' + Date.now(),
        user: currentUser,
        date: new Date().toISOString().split('T')[0],
        hours,
        notes: notesInput
      };
      setProgresses(prev => [newProgress, ...prev]);
      showToast("Study log submitted!", "success");
    }

    setHoursInput('');
    setNotesInput('');
  };

  const handleEditProgressClick = (p: DailyProgress) => {
    if (p.user !== currentUser) {
      showToast(`Only ${p.user} can edit this entry.`, "error");
      return;
    }
    setEditingProgressId(p.id);
    setHoursInput(p.hours.toString());
    setNotesInput(p.notes);
    showToast("Editing study record...", "info");
  };

  const handleDeleteProgressClick = (id: string, user: ExamUser) => {
    if (user !== currentUser) {
      showToast(`Only ${user} can delete this entry.`, "error");
      return;
    }
    
    if (deleteConfirmId === id) {
      setProgresses(prev => prev.filter(p => p.id !== id));
      if (editingProgressId === id) {
        setEditingProgressId(null);
        setHoursInput('');
        setNotesInput('');
      }
      setDeleteConfirmId(null);
      showToast("Record deleted.", "info");
    } else {
      setDeleteConfirmId(id);
      showToast("Click delete again to confirm deletion", "info");
    }
  };

  // Toggle category list in Target Formulation
  // Add Shared File Form
  const handleAddFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!fileNameInput.trim() || !fileUrlInput.trim()) {
      showToast("Please enter both name and link.", "error");
      return;
    }

    // Basic URL parsing to ensure link is clickable
    let processedUrl = fileUrlInput.trim();
    if (!/^https?:\/\//i.test(processedUrl)) {
      processedUrl = 'https://' + processedUrl;
    }

    const newFile: SharedFile = {
      id: 'f_' + Date.now(),
      user: currentUser,
      name: fileNameInput.trim(),
      url: processedUrl,
      createdAt: new Date().toISOString()
    };

    setFiles(prev => [newFile, ...prev]);
    showToast("Resource shared successfully!", "success");
    setFileNameInput('');
    setFileUrlInput('');
    setIsFileModalOpen(false);
  };

  const handleDeleteFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
    showToast("Shared resource deleted.", "info");
  };

  // Target formulation helpers
  const targetAvailableSections = useMemo(() => {
    const sections: { name: string; category: 'prelims' | 'mains'; points: string[] }[] = [];
    if (targetCategories.includes('prelims')) {
      SBI_JA_SYLLABUS.prelims.forEach(sec => {
        sections.push({ name: sec.name, category: 'prelims', points: sec.points });
      });
    }
    if (targetCategories.includes('mains')) {
      SBI_JA_SYLLABUS.mains.forEach(sec => {
        sections.push({ name: sec.name, category: 'mains', points: sec.points });
      });
    }
    return sections;
  }, [targetCategories]);

  const handleToggleTargetCategory = (cat: 'prelims' | 'mains') => {
    setTargetCategories(prev => {
      if (prev.includes(cat)) {
        if (prev.length === 1) return prev; // Keep at least one
        return prev.filter(c => c !== cat);
      }
      return [...prev, cat];
    });
    setTargetSelectedSubject(null);
    setSelectedTargetPoints([]);
  };

  const handleToggleTargetPoint = (point: string) => {
    setSelectedTargetPoints(prev => {
      if (prev.includes(point)) {
        return prev.filter(p => p !== point);
      }
      return [...prev, point];
    });
  };

  const handleTargetSubmission = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (selectedTargetPoints.length === 0) {
      showToast("Please select at least one syllabus topic.", "error");
      return;
    }
    if (!targetStartDate || !targetEndDate) {
      showToast("Please enter a valid date range.", "error");
      return;
    }

    const topicsBySection: Record<string, { section: string; points: string[]; category: 'prelims' | 'mains' }> = {};
    selectedTargetPoints.forEach(pt => {
      const foundSec = targetAvailableSections.find(sec => sec.points.includes(pt));
      if (foundSec) {
        if (!topicsBySection[foundSec.name]) {
          topicsBySection[foundSec.name] = {
            section: foundSec.name,
            category: foundSec.category,
            points: []
          };
        }
        topicsBySection[foundSec.name].points.push(pt);
      }
    });

    const topicsList = Object.values(topicsBySection).map(t => ({
      section: t.section,
      points: t.points,
      category: t.category
    }));

    const newTarget: StudyTarget = {
      id: 't_' + Date.now(),
      creator: currentUser,
      category: [...targetCategories],
      topics: topicsList,
      startDate: targetStartDate,
      endDate: targetEndDate,
      completed: false,
      createdAt: new Date().toISOString()
    };

    setTargets(prev => [newTarget, ...prev]);
    showToast("Study target formulated successfully!", "success");
    
    // Reset Formulator State
    setSelectedTargetPoints([]);
    setTargetSelectedSubject(null);
    setTargetPhase('selection');
  };

  const handleToggleTargetComplete = (id: string) => {
    setTargets(prev => prev.map(t => {
      if (t.id === id) {
        const nextCompleted = !t.completed;
        return {
          ...t,
          completed: nextCompleted,
          completedAt: nextCompleted ? new Date().toISOString() : undefined
        };
      }
      return t;
    }));
    showToast("Target status updated!", "success");
  };

  const handleDeleteTarget = (id: string) => {
    setTargets(prev => prev.filter(t => t.id !== id));
    showToast("Study target deleted.", "info");
  };

  // Switch Active User / Login
  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentTab('dashboard');
  };

  // Export Study Logs to Excel CSV
  const exportToExcelCSV = () => {
    if (progresses.length === 0) {
      showToast("No study logs available to export.", "error");
      return;
    }
    // Excel-friendly BOM & Headers
    let csvContent = "\uFEFF"; 
    csvContent += "User,Date,Study Hours,Notes/Topics Covered\n";
    
    progresses.forEach(p => {
      const escapedNotes = p.notes ? `"${p.notes.replace(/"/g, '""')}"` : '""';
      csvContent += `${p.user},${p.date},${p.hours},${escapedNotes}\n`;
    });
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `PrepUs_Study_Logs_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Exported to Excel CSV successfully!", "success");
  };

  // Import Study Logs from Excel CSV
  const importFromExcelCSV = (fileText: string) => {
    try {
      const lines = fileText.split(/\r?\n/);
      if (lines.length < 2) {
        showToast("Invalid CSV structure or empty file.", "error");
        return;
      }
      
      const newLogs: DailyProgress[] = [];
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line) continue;
        
        // Match columns (handling potential quotes and commas inside)
        const matches = line.match(/(".*?"|[^",]+)(?=\s*,|\s*$)/g) || line.split(',');
        if (matches.length < 3) continue;
        
        let user = matches[0].replace(/^"|"$/g, '').trim();
        let dateStr = matches[1].replace(/^"|"$/g, '').trim();
        let hoursStr = matches[2].replace(/^"|"$/g, '').trim();
        let notes = matches[3] ? matches[3].replace(/^"|"$/g, '').replace(/""/g, '"').trim() : '';
        
        if (user !== 'Jitul' && user !== 'Violina') {
          user = currentUser || 'Jitul';
        }
        
        const hours = parseFloat(hoursStr);
        if (isNaN(hours) || hours <= 0) continue;
        
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
          dateStr = new Date().toISOString().split('T')[0];
        }
        
        newLogs.push({
          id: 'p_excel_' + i + '_' + Date.now(),
          user: user as ExamUser,
          date: dateStr,
          hours: hours,
          notes: notes
        });
      }
      
      if (newLogs.length === 0) {
        showToast("No valid data rows found in Excel CSV.", "error");
        return;
      }
      
      setProgresses(prev => {
        const combined = [...newLogs, ...prev];
        return combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      });
      
      showToast(`Linked and imported ${newLogs.length} logs from Excel!`, "success");
    } catch (err) {
      console.error(err);
      showToast("Could not parse file. Check Excel CSV structure.", "error");
    }
  };

  // Aggregated Statistics for Dashboard
  const stats = useMemo(() => {
    const jitulProgress = progresses.filter(p => p.user === 'Jitul');
    const violinaProgress = progresses.filter(p => p.user === 'Violina');
    
    const jitulTotalHours = jitulProgress.reduce((sum, p) => sum + p.hours, 0);
    const violinaTotalHours = violinaProgress.reduce((sum, p) => sum + p.hours, 0);

    const jitulActiveTargets = targets.filter(t => t.creator === 'Jitul' && !t.completed).length;
    const violinaActiveTargets = targets.filter(t => t.creator === 'Violina' && !t.completed).length;

    return {
      Jitul: {
        totalHours: jitulTotalHours,
        avgHours: jitulProgress.length ? (jitulTotalHours / jitulProgress.length).toFixed(1) : '0',
        progressCount: jitulProgress.length,
        activeTargets: jitulActiveTargets
      },
      Violina: {
        totalHours: violinaTotalHours,
        avgHours: violinaProgress.length ? (violinaTotalHours / violinaProgress.length).toFixed(1) : '0',
        progressCount: violinaProgress.length,
        activeTargets: violinaActiveTargets
      }
    };
  }, [progresses, targets]);

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col items-center justify-start p-0 sm:p-6 font-sans relative overflow-hidden selection:bg-cyan-500 selection:text-slate-950">
      
      {/* Immersive futuristic visual background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-indigo-500/5 blur-[120px] pointer-events-none z-0" />
      
      {/* Subtle tech dot-grid pattern overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-15 pointer-events-none z-0" />
      
      {/* Main smartphone/tablet mockup wrapper - Perfect for Android Vibe */}
      <div 
        id="android-container" 
        className="w-full max-w-lg bg-slate-950 sm:rounded-[44px] sm:border-[10px] sm:border-slate-900 sm:ring-2 sm:ring-slate-800/80 shadow-[0_0_80px_rgba(6,182,212,0.06)] relative min-h-screen sm:min-h-[880px] flex flex-col overflow-hidden z-10 transition-all duration-300"
      >
        
        {/* Android Status Bar */}
        <div className="bg-slate-950/90 backdrop-blur px-6 py-2.5 flex justify-between items-center text-xs font-mono text-slate-400 select-none border-b border-slate-900 shrink-0 relative z-30">
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">Prep.us</span>
            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
          </div>
          {/* Top Notch/Speaker Spacer on Desktop */}
          <div className="hidden sm:block absolute top-1.5 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-900 rounded-full border border-slate-800/40" />
          <div className="flex items-center gap-2">
            <span className="text-[9px] bg-slate-900/80 px-1.5 py-0.5 rounded text-cyan-300 font-extrabold tracking-wider border border-slate-800/60">2026</span>
            <Wifi size={12} className="text-cyan-400/80" />
            <Battery size={12} className="text-cyan-400/80" />
            <span className="font-bold tracking-tighter text-slate-300">{currentTime || '12:00'}</span>
          </div>
        </div>

        {/* Animated Custom Toast Notification Banner */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className="absolute top-12 left-4 right-4 z-40"
            >
              <div className={`p-3.5 rounded-2xl border backdrop-blur-md shadow-lg flex items-center gap-3 ${
                toast.type === 'success' 
                  ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-200'
                  : toast.type === 'error'
                  ? 'bg-rose-950/90 border-rose-500/30 text-rose-200'
                  : 'bg-slate-900/90 border-slate-800 text-slate-200'
              }`}>
                {toast.type === 'success' && <CheckCircle2 className="text-emerald-400 shrink-0" size={18} />}
                {toast.type === 'error' && <AlertCircle className="text-rose-400 shrink-0" size={18} />}
                {toast.type === 'info' && <Sparkles className="text-cyan-400 shrink-0" size={18} />}
                <p className="text-xs font-semibold leading-relaxed flex-1">{toast.message}</p>
                <button 
                  onClick={() => setToast(null)}
                  className="text-slate-400 hover:text-white transition-colors p-1"
                >
                  <X size={14} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Animate Presence for the Login Page vs Main App */}
        <AnimatePresence mode="wait">
          {!currentUser ? (
            <motion.div 
              key="login"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.3 }}
              className="flex-1 flex flex-col justify-center px-6 py-12 relative z-10"
            >
              {/* Center Logo/Branding Block */}
              <div className="absolute top-10 left-1/2 -translate-x-1/2 flex flex-col items-center">
                <div className="w-16 h-16 bg-gradient-to-tr from-cyan-500 to-indigo-600 rounded-3xl flex items-center justify-center shadow-[0_0_40px_rgba(6,182,212,0.15)] relative group border border-cyan-400/20">
                  <div className="absolute inset-0 rounded-3xl bg-cyan-400/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                  <Sparkles size={32} className="text-white animate-pulse relative z-10" />
                </div>
                <h1 className="text-4xl font-black tracking-tight mt-4 text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-cyan-400">
                  Prep<span className="text-cyan-400 font-extrabold text-3xl">.us</span>
                </h1>
                <p className="text-[10px] text-slate-500 font-extrabold tracking-widest mt-1 uppercase">Competitive Prep Hub • SBI JA 2026</p>
              </div>

              {/* Glass container for Login profile selection */}
              <div className="bg-slate-900/45 border border-slate-800/80 rounded-[32px] p-6 mt-16 backdrop-blur-xl shadow-2xl relative overflow-hidden">
                <div className="absolute -top-12 -right-12 w-24 h-24 bg-cyan-500/5 rounded-full blur-2xl" />
                <h2 className="text-sm font-extrabold text-center text-slate-300 uppercase tracking-widest mb-6">Choose Your Profile to Begin</h2>
                
                <div className="grid grid-cols-2 gap-4">
                  {/* JITUL PROFILE */}
                  <button 
                    onClick={() => setCurrentUser('Jitul')}
                    className="group relative bg-slate-950/60 hover:bg-slate-900/90 border border-slate-900 hover:border-cyan-500/40 p-5 rounded-2xl flex flex-col items-center transition-all duration-300 active:scale-[0.98] shadow-lg"
                  >
                    <div className="w-16 h-16 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-slate-950 font-black text-2xl group-hover:scale-105 transition-transform shadow-md shadow-cyan-500/10">
                      J
                    </div>
                    <span className="font-bold text-slate-200 mt-3 block group-hover:text-cyan-400 transition-colors">Jitul</span>
                    <span className="text-[10px] text-slate-500 mt-0.5">Ready to Track</span>
                    <div className="absolute top-2.5 right-2.5 bg-cyan-500/10 text-cyan-400 text-[9px] px-2 py-0.5 rounded-full font-mono font-bold border border-cyan-500/20">Aspirant</div>
                  </button>

                  {/* VIOLINA PROFILE */}
                  <button 
                    onClick={() => setCurrentUser('Violina')}
                    className="group relative bg-slate-950/60 hover:bg-slate-900/90 border border-slate-900 hover:border-pink-500/40 p-5 rounded-2xl flex flex-col items-center transition-all duration-300 active:scale-[0.98] shadow-lg"
                  >
                    <div className="w-16 h-16 bg-gradient-to-tr from-pink-500 to-violet-600 rounded-full flex items-center justify-center text-white font-black text-2xl group-hover:scale-105 transition-transform shadow-md shadow-pink-500/10">
                      V
                    </div>
                    <span className="font-bold text-slate-200 mt-3 block group-hover:text-pink-400 transition-colors">Violina</span>
                    <span className="text-[10px] text-slate-500 mt-0.5">Ready to Track</span>
                    <div className="absolute top-2.5 right-2.5 bg-pink-500/10 text-pink-400 text-[9px] px-2 py-0.5 rounded-full font-mono font-bold border border-pink-500/20">Aspirant</div>
                  </button>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-800/80 text-center">
                  <div className="inline-flex items-center gap-1.5 text-xs text-cyan-300/80 bg-cyan-950/20 px-3.5 py-1.5 rounded-full border border-cyan-900/30 font-semibold shadow-inner">
                    <TrendingUp size={13} className="text-cyan-400" />
                    <span>Compare real-time targets & hours side-by-side</span>
                  </div>
                </div>
              </div>

              {/* Decorative Quote */}
              <div className="mt-12 text-center px-6">
                <p className="text-xs text-slate-500 italic leading-relaxed">
                  "Consistency is the key to cracking SBI Junior Associate 2026. Keep pushing each other!"
                </p>
              </div>
            </motion.div>
          ) : (
            // MAIN APP INTERFACE
            <motion.div 
              key="app"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col justify-between overflow-hidden"
            >
              
              {/* Header Profile / Switch Section */}
              <header className="bg-slate-950/50 backdrop-blur-md px-5 py-3.5 flex items-center justify-between border-b border-slate-900/80 shrink-0 relative z-20">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-lg shadow-lg relative overflow-hidden transition-all duration-300 ${
                    currentUser === 'Jitul' 
                      ? 'bg-gradient-to-tr from-cyan-400 to-blue-500 text-slate-950 shadow-cyan-500/10 border border-cyan-400/20' 
                      : 'bg-gradient-to-tr from-pink-400 to-violet-500 text-white shadow-pink-500/10 border border-pink-400/20'
                  }`}>
                    {currentUser[0]}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-sm font-extrabold text-slate-200">Hello, {currentUser}!</h2>
                      <span className={`w-2 h-2 rounded-full animate-pulse ${
                        currentUser === 'Jitul' ? 'bg-cyan-400' : 'bg-pink-400'
                      }`} />
                    </div>
                    <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Active preparation partner</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={handleLogout}
                    title="Switch user"
                    className="group flex items-center gap-1.5 text-xs bg-slate-900/60 hover:bg-slate-800/80 text-slate-300 hover:text-white px-3 py-1.5 rounded-xl border border-slate-800/60 transition-all duration-200 shadow-md"
                  >
                    <LogOut size={12} className="text-rose-400 transition-transform group-hover:-translate-x-0.5" />
                    <span className="font-semibold text-[11px]">Switch</span>
                  </button>
                </div>
              </header>

              {/* Main Content Area (With scrollable viewport) */}
              <main className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
                
                {/* 1. DASHBOARD TAB */}
                {currentTab === 'dashboard' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    {/* Double User Progress Comparison Card */}
                    <section className="bg-slate-900/30 backdrop-blur-xl border border-slate-800/70 rounded-[28px] p-4.5 shadow-xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />
                      <div className="flex items-center justify-between mb-4 border-b border-slate-900 pb-2.5">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-cyan-400 flex items-center gap-2">
                          <TrendingUp size={13} className="text-cyan-400" />
                          <span>Preparation Dashboard</span>
                        </h3>
                        <span className="text-[9px] bg-slate-900/80 text-cyan-300 font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-cyan-500/20 shadow-sm">Live Status</span>
                      </div>
 
                      {/* Side-by-side stats */}
                      <div className="grid grid-cols-2 gap-4 divide-x divide-slate-900/80">
                        {/* Jitul Status */}
                        <div className="space-y-3 pr-2">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)] shrink-0" />
                            <span className="font-extrabold text-xs text-slate-300 tracking-wide">Jitul's Orbit</span>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-1.5 font-mono">
                            <div className="bg-slate-950/50 p-2 rounded-xl border border-slate-900/60">
                              <p className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold">Avg Hours</p>
                              <p className="text-xs font-black text-cyan-400 mt-0.5">{stats.Jitul.avgHours}h</p>
                            </div>
                            <div className="bg-slate-950/50 p-2 rounded-xl border border-slate-900/60">
                              <p className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold">Active</p>
                              <p className="text-xs font-black text-slate-200 mt-0.5">{stats.Jitul.activeTargets}</p>
                            </div>
                          </div>
 
                          {/* Progress bar */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[10px] text-slate-400">
                              <span className="font-medium">Total study logs</span>
                              <span className="font-mono text-cyan-300 font-bold">{stats.Jitul.totalHours.toFixed(1)}h</span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-900/60">
                              <div 
                                className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full shadow-[0_0_8px_rgba(6,182,212,0.3)]"
                                style={{ width: `${Math.min(100, (stats.Jitul.totalHours / 40) * 100)}%` }}
                              />
                            </div>
                          </div>
                        </div>
 
                        {/* Violina Status */}
                        <div className="space-y-3 pl-3">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-pink-500 shadow-[0_0_8px_rgba(236,72,153,0.6)] shrink-0 animate-pulse" />
                            <span className="font-extrabold text-xs text-slate-300 tracking-wide">Violina's Orbit</span>
                          </div>
 
                          <div className="grid grid-cols-2 gap-1.5 font-mono">
                            <div className="bg-slate-950/50 p-2 rounded-xl border border-slate-900/60">
                              <p className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold">Avg Hours</p>
                              <p className="text-xs font-black text-pink-400 mt-0.5">{stats.Violina.avgHours}h</p>
                            </div>
                            <div className="bg-slate-950/50 p-2 rounded-xl border border-slate-900/60">
                              <p className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold">Active</p>
                              <p className="text-xs font-black text-slate-200 mt-0.5">{stats.Violina.activeTargets}</p>
                            </div>
                          </div>
 
                          {/* Progress bar */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-[10px] text-slate-400">
                              <span className="font-medium">Total study logs</span>
                              <span className="font-mono text-pink-300 font-bold">{stats.Violina.totalHours.toFixed(1)}h</span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-slate-900/60">
                              <div 
                                className="h-full bg-gradient-to-r from-pink-500 to-violet-500 rounded-full shadow-[0_0_8px_rgba(236,72,153,0.3)]"
                                style={{ width: `${Math.min(100, (stats.Violina.totalHours / 40) * 100)}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* Daily Tracker Log Submission Form */}
                    <section className="bg-slate-900/30 backdrop-blur-xl border border-slate-800/70 rounded-[28px] p-4.5 shadow-xl relative overflow-hidden">
                      <div className="flex items-center justify-between mb-3.5">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-300 flex items-center gap-2">
                          <Clock size={13} className={currentUser === 'Jitul' ? 'text-cyan-400' : 'text-pink-400'} />
                          <span>{editingProgressId ? 'Edit Study Record' : 'Log Today\'s Study Hours'}</span>
                        </h3>
                        {editingProgressId && (
                          <button 
                            onClick={() => {
                              setEditingProgressId(null);
                              setHoursInput('');
                              setNotesInput('');
                            }}
                            className="text-[10px] uppercase font-bold tracking-widest text-rose-400 hover:text-rose-300 transition-colors bg-rose-500/10 px-2 py-1 rounded-full border border-rose-500/20"
                          >
                            Cancel Edit
                          </button>
                        )}
                      </div>

                      <form onSubmit={handleSaveProgress} className="space-y-4">
                        <div className="grid grid-cols-3 gap-3">
                          <div className="col-span-1">
                            <label className="block text-[9px] text-slate-500 uppercase tracking-widest mb-1 font-bold">Hours</label>
                            <input 
                              type="number" 
                              step="0.1"
                              min="0.1"
                              max="24"
                              placeholder="e.g. 5.5"
                              value={hoursInput}
                              onChange={(e) => setHoursInput(e.target.value)}
                              required
                              className={`w-full bg-slate-950/70 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none font-mono focus:ring-1 ${
                                currentUser === 'Jitul' ? 'focus:border-cyan-500/50 focus:ring-cyan-500/20' : 'focus:border-pink-500/50 focus:ring-pink-500/20'
                              }`}
                            />
                          </div>
                          <div className="col-span-2">
                            <label className="block text-[9px] text-slate-500 uppercase tracking-widest mb-1 font-bold">What did you study?</label>
                            <input 
                              type="text" 
                              placeholder="e.g. Syllogisms, DI practice"
                              value={notesInput}
                              onChange={(e) => setNotesInput(e.target.value)}
                              required
                              className={`w-full bg-slate-950/70 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:ring-1 ${
                                currentUser === 'Jitul' ? 'focus:border-cyan-500/50 focus:ring-cyan-500/20' : 'focus:border-pink-500/50 focus:ring-pink-500/20'
                              }`}
                            />
                          </div>
                        </div>

                        <button 
                          type="submit"
                          className={`w-full font-extrabold text-xs py-2.5 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-lg ${
                            currentUser === 'Jitul' 
                              ? 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 shadow-cyan-500/10' 
                              : 'bg-gradient-to-r from-pink-500 to-violet-600 hover:from-pink-400 hover:to-violet-500 text-white shadow-pink-500/10'
                          }`}
                        >
                          {editingProgressId ? <Check size={14} /> : <Plus size={14} />}
                          <span className="uppercase tracking-wider">{editingProgressId ? 'Save Changes' : 'Submit Study Log'}</span>
                        </button>
                      </form>
                    </section>

                    {/* Active Partner Targets Checklist on Dashboard */}
                    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4.5 space-y-3 shadow-xl">
                      <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                          <Target size={14} className="text-cyan-450" />
                          <span>Active Study Targets</span>
                        </h3>
                        <span className="text-[10px] bg-cyan-950/40 text-cyan-400 font-bold px-2 py-0.5 rounded-full border border-cyan-500/10">
                          {targets.filter(t => !t.completed).length} pending
                        </span>
                      </div>

                      <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                        {targets.filter(t => !t.completed).length === 0 ? (
                          <div className="text-center py-6">
                            <p className="text-xs text-slate-500 font-medium">No active targets at the moment.</p>
                            <button 
                              onClick={() => setCurrentTab('targets')}
                              className="text-[10px] text-indigo-400 hover:text-indigo-300 font-extrabold uppercase tracking-wider mt-2 bg-indigo-950/40 px-3 py-1 rounded-full border border-indigo-500/20"
                            >
                              + Formulate New Target
                            </button>
                          </div>
                        ) : (
                          targets.filter(t => !t.completed).map((target) => {
                            const isOwner = target.creator === currentUser;
                            return (
                              <div key={target.id} className="p-3 bg-slate-950 rounded-xl border border-slate-900 space-y-2 hover:border-slate-850 transition-colors">
                                <div className="flex justify-between items-start">
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-1.5">
                                      <span className={`w-2 h-2 rounded-full ${target.creator === 'Jitul' ? 'bg-cyan-400' : 'bg-pink-400'}`} />
                                      <span className="font-extrabold text-[11px] text-slate-300">{target.creator}'s Target</span>
                                      <span className="text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded font-extrabold font-mono bg-indigo-950/40 text-indigo-400 border border-indigo-900/30">
                                        {target.category.join(' & ')}
                                      </span>
                                    </div>
                                    <p className="text-[9px] font-mono text-slate-500">
                                      Range: {target.startDate} to {target.endDate}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    {/* Complete Checkbox */}
                                    <button
                                      onClick={() => handleToggleTargetComplete(target.id)}
                                      className={`p-1 rounded-lg border transition-all ${
                                        target.completed 
                                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                                          : 'bg-slate-950 hover:bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                                      }`}
                                      title={target.completed ? "Mark as Incomplete" : "Mark as Completed"}
                                    >
                                      <CheckCircle2 size={12} />
                                    </button>

                                    {/* Delete Button */}
                                    <button 
                                      onClick={() => handleDeleteTarget(target.id)}
                                      className="p-1 bg-slate-950 hover:bg-red-950/40 border border-slate-800 hover:border-red-900/40 text-slate-500 hover:text-red-450 rounded-lg transition-colors"
                                      title="Delete Target"
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  </div>
                                </div>

                                <div className="space-y-1.5 bg-slate-950/40 p-2.5 rounded-xl border border-slate-900/60">
                                  {target.topics.map((topic, tIdx) => (
                                    <div key={tIdx} className="space-y-1">
                                      <span className="text-[9px] uppercase font-bold text-indigo-400 tracking-wider font-mono">
                                        {topic.section} ({topic.category})
                                      </span>
                                      <div className="flex flex-wrap gap-1">
                                        {topic.points.map((pt, pIdx) => (
                                          <span 
                                            key={pIdx} 
                                            className="text-[9.5px] bg-slate-900 text-slate-300 px-2 py-0.5 rounded-md border border-slate-850/60 font-medium"
                                          >
                                            {pt}
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </section>

                    {/* Progress History Log list */}
                    <section className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                          <BookOpen size={13} className="text-indigo-400" />
                          <span>Progress Log History</span>
                        </h3>
                        <span className="text-[10px] font-mono text-slate-500">All submissions</span>
                      </div>

                      <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
                        {progresses.length === 0 ? (
                          <p className="text-xs text-slate-500 text-center py-4">No daily logs yet.</p>
                        ) : (
                          progresses.map((p) => {
                            const isOwner = p.user === currentUser;
                            return (
                              <div key={p.id} className="p-3 bg-slate-950 rounded-xl border border-slate-900 space-y-1.5 hover:border-slate-800 transition-colors">
                                <div className="flex justify-between items-center text-xs">
                                  <div className="flex items-center gap-1.5">
                                    <span className={`w-2 h-2 rounded-full ${p.user === 'Jitul' ? 'bg-blue-500' : 'bg-pink-500'}`} />
                                    <span className="font-bold text-slate-300">{p.user}</span>
                                    <span className="text-slate-500 font-mono text-[10px]">• {p.date}</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <span className="font-mono font-bold text-indigo-400 bg-indigo-950/40 border border-indigo-900/30 px-2 py-0.5 rounded text-[11px]">
                                      {p.hours} hours
                                    </span>
                                    
                                    {/* Edit / Delete option if user is owner */}
                                    {isOwner && (
                                      <div className="flex items-center gap-1 border-l border-slate-800 pl-1.5">
                                        <button 
                                          onClick={() => handleEditProgressClick(p)}
                                          className="p-1 text-slate-400 hover:text-indigo-400 transition-colors"
                                          title="Edit study hours"
                                        >
                                          <Edit2 size={11} />
                                        </button>
                                        <button 
                                          onClick={() => handleDeleteProgressClick(p.id, p.user)}
                                          className="p-1 text-slate-400 hover:text-red-400 transition-colors"
                                          title="Delete entry"
                                        >
                                          <Trash2 size={11} />
                                        </button>
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <p className="text-xs text-slate-400 leading-relaxed pl-3.5 border-l border-slate-800">{p.notes}</p>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </section>
                  </motion.div>
                )}

                {/* 2. SYLLABUS TAB */}
                {currentTab === 'syllabus' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    {/* Header Details */}
                    <div className="bg-gradient-to-r from-slate-900 to-indigo-950/20 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
                      <div className="space-y-1">
                        <h3 className="text-lg font-bold text-white flex items-center gap-1.5">
                          <BookOpen size={18} className="text-indigo-400" />
                          <span>SBI Junior Associate</span>
                        </h3>
                        <p className="text-xs text-slate-400">Prelims & Mains Complete Syllabus 2026</p>
                      </div>
                      <div className="bg-indigo-600/10 text-indigo-400 border border-indigo-500/30 text-xs px-2.5 py-1 rounded-xl font-mono font-bold">
                        SBI JA
                      </div>
                    </div>

                    {/* Filter and Search Bar */}
                    <div className="space-y-2">
                      <div className="relative">
                        <Search className="absolute left-3 top-2.5 text-slate-500" size={14} />
                        <input 
                          type="text"
                          placeholder="Search syllabus topics (e.g., Puzzles, Series)..."
                          value={syllabusSearch}
                          onChange={(e) => setSyllabusSearch(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                        />
                        {syllabusSearch && (
                          <button 
                            onClick={() => setSyllabusSearch('')}
                            className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                          >
                            <X size={14} />
                          </button>
                        )}
                      </div>

                      {/* Level selector */}
                      <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-900">
                        <button
                          onClick={() => setActiveSyllabusLevel('prelims')}
                          className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
                            activeSyllabusLevel === 'prelims' 
                              ? 'bg-indigo-600 text-white shadow-sm' 
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          Prelims Examination
                        </button>
                        <button
                          onClick={() => setActiveSyllabusLevel('mains')}
                          className={`py-1.5 rounded-lg text-xs font-semibold transition-all ${
                            activeSyllabusLevel === 'mains' 
                              ? 'bg-indigo-600 text-white shadow-sm' 
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          Mains Examination (Extra Leveling)
                        </button>
                      </div>
                    </div>

                    {/* Syllabus Sections display */}
                    <div className="space-y-3">
                      {(activeSyllabusLevel === 'prelims' ? SBI_JA_SYLLABUS.prelims : SBI_JA_SYLLABUS.mains)
                        .filter(section => {
                          if (!syllabusSearch) return true;
                          const term = syllabusSearch.toLowerCase();
                          const matchesSecName = section.name.toLowerCase().includes(term);
                          const matchesPoints = section.points.some(p => p.toLowerCase().includes(term));
                          return matchesSecName || matchesPoints;
                        })
                        .map((section, idx) => {
                          const isExpanded = expandedSyllabusSections[section.name] !== false;
                          const filteredPoints = section.points.filter(p => 
                            !syllabusSearch || p.toLowerCase().includes(syllabusSearch.toLowerCase())
                          );

                          return (
                            <div key={idx} className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
                              {/* Header trigger */}
                              <button
                                onClick={() => setExpandedSyllabusSections(prev => ({
                                  ...prev,
                                  [section.name]: !isExpanded
                                }))}
                                className="w-full px-4 py-3 flex items-center justify-between hover:bg-slate-850/50 transition-colors text-left"
                              >
                                <div>
                                  <h4 className="font-bold text-xs text-indigo-300 uppercase tracking-wider">{section.name}</h4>
                                  <p className="text-[10px] text-slate-500 mt-0.5 font-mono">
                                    {section.points.length} standard exam topics
                                  </p>
                                </div>
                                <div className="text-slate-400">
                                  {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                </div>
                              </button>

                              {/* Points list */}
                              <AnimatePresence initial={false}>
                                {isExpanded && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="border-t border-slate-950 bg-slate-950/40 overflow-hidden"
                                  >
                                    <div className="p-4 space-y-3">
                                      <p className="text-[11px] text-slate-400 leading-relaxed bg-slate-900/60 p-2.5 rounded-xl border border-slate-850">
                                        {section.description}
                                      </p>
                                      
                                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1.5">
                                        {filteredPoints.map((point, pIdx) => (
                                          <div 
                                            key={pIdx}
                                            className="flex items-center gap-2 p-2 bg-slate-900/30 rounded-xl border border-slate-900"
                                          >
                                            <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full shrink-0" />
                                            <span className="text-xs text-slate-300 font-medium">{point}</span>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          );
                        })}
                    </div>
                  </motion.div>
                )}

                {/* 3. SET TARGETS TAB */}
                {currentTab === 'targets' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    {/* Header block */}
                    <div className="bg-gradient-to-r from-indigo-950/60 to-slate-900 border border-indigo-900/40 rounded-2xl p-4">
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <Target size={18} className="text-indigo-400" />
                        <span>Syllabus Target Formulator</span>
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Select multiple Prelims/Mains sections, customize checkpoint points, set a completion schedule range, and synchronize.
                      </p>
                    </div>

                    {/* Step Phase Indicator */}
                    <div className="flex justify-between items-center bg-slate-950 px-4 py-2 rounded-xl border border-slate-900 text-xs font-mono">
                      <button 
                        onClick={() => setTargetPhase('selection')}
                        className={targetPhase === 'selection' ? 'text-indigo-400 font-bold border-b border-indigo-500/40 pb-0.5' : 'text-slate-500'}
                      >
                        1. Choose Checklist Points ({selectedTargetPoints.length} selected)
                      </button>
                      <span className="text-slate-700">➔</span>
                      <button 
                        onClick={() => {
                          if (selectedTargetPoints.length === 0) {
                            showToast("Select at least one topic first.", "error");
                            return;
                          }
                          setTargetPhase('dates');
                        }}
                        className={targetPhase === 'dates' ? 'text-indigo-400 font-bold border-b border-indigo-500/40 pb-0.5' : 'text-slate-500'}
                      >
                        2. Set Completion Date Range
                      </button>
                    </div>

                    {/* PHASE 1: SELECTION */}
                    {targetPhase === 'selection' && (
                      <div className="space-y-4">
                        {/* Exam Level Filter Buttons */}
                        <div className="space-y-2 bg-slate-900/50 p-3 rounded-xl border border-slate-800/40">
                          <label className="block text-[9px] text-indigo-300 uppercase font-bold tracking-wider">
                            Choose Exam Level
                          </label>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleTargetCategory('prelims')}
                              className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                                targetCategories.includes('prelims')
                                  ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 shadow-inner'
                                  : 'bg-slate-950 border-slate-900 text-slate-500 hover:text-slate-300'
                              }`}
                            >
                              {targetCategories.includes('prelims') ? '✓ Prelims' : 'Prelims'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleTargetCategory('mains')}
                              className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                                targetCategories.includes('mains')
                                  ? 'bg-indigo-600/20 border-indigo-500 text-indigo-300 shadow-inner'
                                  : 'bg-slate-950 border-slate-900 text-slate-500 hover:text-slate-300'
                              }`}
                            >
                              {targetCategories.includes('mains') ? '✓ Mains' : 'Mains'}
                            </button>
                          </div>
                        </div>

                        {/* Subject Selection */}
                        <div className="space-y-2">
                          <label className="block text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                            Select Section/Subject
                          </label>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {targetAvailableSections.map((sec, idx) => {
                              const isSelected = targetSelectedSubject === sec.name;
                              const selectedCount = sec.points.filter(p => selectedTargetPoints.includes(p)).length;
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => setTargetSelectedSubject(sec.name)}
                                  className={`p-2.5 rounded-xl border text-left transition-all relative overflow-hidden ${
                                    isSelected
                                      ? 'bg-slate-900 border-indigo-500/50 text-indigo-300'
                                      : 'bg-slate-900/40 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                                  }`}
                                >
                                  <div className="text-xs font-bold truncate pr-3">{sec.name}</div>
                                  <div className="text-[9px] text-slate-500 uppercase mt-0.5 font-mono">{sec.category}</div>
                                  {selectedCount > 0 && (
                                    <span className="absolute top-1.5 right-1.5 bg-indigo-500 text-white text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center font-mono">
                                      {selectedCount}
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Topic Checklist points display */}
                        {targetSelectedSubject && (
                          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3">
                            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide">
                                Topics for {targetSelectedSubject}
                              </h4>
                              <span className="text-[9px] font-mono text-slate-500">
                                Check to add to targets
                              </span>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[240px] overflow-y-auto pr-1">
                              {targetAvailableSections
                                .find(sec => sec.name === targetSelectedSubject)
                                ?.points.map((pt, idx) => {
                                  const isChecked = selectedTargetPoints.includes(pt);
                                  return (
                                    <button
                                      key={idx}
                                      type="button"
                                      onClick={() => handleToggleTargetPoint(pt)}
                                      className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all ${
                                        isChecked
                                          ? 'bg-indigo-950/30 border-indigo-500/40 text-indigo-300 shadow-inner'
                                          : 'bg-slate-950 border-slate-900 text-slate-400 hover:border-slate-800 hover:text-slate-200'
                                      }`}
                                    >
                                      <div className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                                        isChecked ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-800 bg-slate-950'
                                      }`}>
                                        {isChecked && <Check size={11} className="stroke-[3]" />}
                                      </div>
                                      <span className="text-xs font-medium truncate">{pt}</span>
                                    </button>
                                  );
                                })}
                            </div>

                            <div className="pt-2 border-t border-slate-800 flex justify-end">
                              <button
                                type="button"
                                onClick={() => setTargetPhase('dates')}
                                disabled={selectedTargetPoints.length === 0}
                                className={`px-4 py-2 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 transition-all ${
                                  selectedTargetPoints.length > 0
                                    ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg'
                                    : 'bg-slate-950 border border-slate-900 text-slate-600 cursor-not-allowed'
                                }`}
                              >
                                <span>Next: Set Range</span>
                                <ChevronRight size={13} />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* PHASE 2: DATES */}
                    {targetPhase === 'dates' && (
                      <form onSubmit={handleTargetSubmission} className="bg-slate-900 border border-slate-800 rounded-2xl p-4.5 space-y-4">
                        <div className="flex items-center gap-2 pb-2 border-b border-slate-800">
                          <button 
                            type="button" 
                            onClick={() => setTargetPhase('selection')}
                            className="text-slate-400 hover:text-white transition-colors p-1"
                          >
                            <X size={14} />
                          </button>
                          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">Set completion schedule range</span>
                        </div>

                        <div className="grid grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-[9px] text-slate-500 uppercase tracking-widest mb-1.5 font-bold">Start Date</label>
                            <input 
                              type="date"
                              value={targetStartDate}
                              onChange={(e) => setTargetStartDate(e.target.value)}
                              required
                              className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500/50 font-mono"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] text-slate-500 uppercase tracking-widest mb-1.5 font-bold">End Date (Goal)</label>
                            <input 
                              type="date"
                              value={targetEndDate}
                              onChange={(e) => setTargetEndDate(e.target.value)}
                              required
                              className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-indigo-500/50 font-mono"
                            />
                          </div>
                        </div>

                        {/* Selected summary review */}
                        <div className="bg-slate-950/60 p-3 rounded-xl border border-slate-900 space-y-2">
                          <span className="text-[10px] text-indigo-400 uppercase font-extrabold tracking-wider">Topics to Formulate ({selectedTargetPoints.length}):</span>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedTargetPoints.map((pt, idx) => (
                              <span key={idx} className="text-[10px] bg-slate-900 text-slate-300 px-2 py-0.5 rounded-lg border border-slate-850">
                                {pt}
                              </span>
                            ))}
                          </div>
                        </div>

                        <button 
                          type="submit"
                          className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-extrabold text-xs py-2.5 rounded-xl transition-all duration-300 shadow-md uppercase tracking-wider flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle2 size={13} />
                          <span>Formulate Study Target</span>
                        </button>
                      </form>
                    )}

                    {/* Active Targets checklist list under the targets tab */}
                    <div className="space-y-3.5">
                      <div className="flex justify-between items-center">
                        <h4 className="text-xs font-extrabold text-slate-300 uppercase tracking-widest">
                          Active Targets Progress
                        </h4>
                        <span className="text-[9.5px] font-mono text-slate-500">
                          {targets.filter(t => !t.completed).length} items active
                        </span>
                      </div>

                      <div className="space-y-3">
                        {targets.filter(t => !t.completed).length === 0 ? (
                          <div className="bg-slate-900/40 border border-dashed border-slate-800 rounded-2xl p-6 text-center text-slate-500 text-xs">
                            No active study targets formulated. Add some using the checklist above!
                          </div>
                        ) : (
                          targets.filter(t => !t.completed).map((target) => {
                            const isOwner = target.creator === currentUser;
                            return (
                              <div key={target.id} className="p-3 bg-slate-900 border border-slate-850 rounded-2xl space-y-3 hover:border-slate-800 transition-colors">
                                <div className="flex justify-between items-start">
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-1.5">
                                      <span className={`w-2 h-2 rounded-full ${target.creator === 'Jitul' ? 'bg-cyan-400' : 'bg-pink-400'}`} />
                                      <span className="font-extrabold text-xs text-slate-300">{target.creator}'s Target</span>
                                      <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded font-bold font-mono bg-indigo-950/40 text-indigo-400 border border-indigo-900/30">
                                        {target.category.join(' & ')}
                                      </span>
                                    </div>
                                    <p className="text-[10px] font-mono text-slate-500">
                                      Timeline: {target.startDate} ➔ {target.endDate}
                                    </p>
                                  </div>

                                  <div className="flex items-center gap-1.5">
                                    <button
                                      onClick={() => handleToggleTargetComplete(target.id)}
                                      className={`p-1.5 rounded-lg border transition-all ${
                                        target.completed 
                                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                                          : 'bg-slate-950 hover:bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300'
                                      }`}
                                      title="Mark as Completed"
                                    >
                                      <CheckCircle2 size={13} />
                                    </button>

                                    <button 
                                      onClick={() => handleDeleteTarget(target.id)}
                                      className="p-1.5 bg-slate-950 hover:bg-red-950/40 border border-slate-800 hover:border-red-900/40 text-slate-500 hover:text-red-400 rounded-lg transition-colors"
                                      title="Delete Target"
                                    >
                                      <Trash2 size={13} />
                                    </button>
                                  </div>
                                </div>

                                <div className="space-y-2 bg-slate-950/40 p-3 rounded-xl border border-slate-900">
                                  {target.topics.map((topic, tIdx) => (
                                    <div key={tIdx} className="space-y-1">
                                      <span className="text-[9.5px] uppercase font-bold text-indigo-400 tracking-wider font-mono">
                                        {topic.section} ({topic.category})
                                      </span>
                                      <div className="flex flex-wrap gap-1">
                                        {topic.points.map((pt, pIdx) => (
                                          <span 
                                            key={pIdx} 
                                            className="text-[10px] bg-slate-900 text-slate-300 px-2 py-0.5 rounded-md border border-slate-850/60 font-medium"
                                          >
                                            {pt}
                                          </span>
                                        ))}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* 4. LOGS TAB */}
                {currentTab === 'logs' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    <div className="bg-gradient-to-r from-emerald-950/40 to-slate-900 border border-emerald-900/30 rounded-2xl p-4">
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        <CheckCircle2 size={18} className="text-emerald-400" />
                        <span>Completed Target Logs</span>
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Archived study checkpoint completions tracked side-by-side between partners.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {targets.filter(t => t.completed).length === 0 ? (
                        <div className="bg-slate-900/40 border border-dashed border-slate-800 rounded-2xl p-8 text-center text-slate-500 text-xs">
                          No targets completed yet. Put in the hours and check them off to archive here!
                        </div>
                      ) : (
                        targets.filter(t => t.completed).map((target) => {
                          return (
                            <div key={target.id} className="p-3.5 bg-slate-900/80 border border-emerald-500/10 rounded-2xl space-y-2.5 relative overflow-hidden">
                              <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-full blur-xl pointer-events-none" />
                              
                              <div className="flex justify-between items-start">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-1.5">
                                    <span className={`w-2 h-2 rounded-full bg-emerald-400`} />
                                    <span className="font-extrabold text-xs text-slate-300">{target.creator}'s Milestone</span>
                                    <span className="text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded font-extrabold font-mono bg-emerald-950/40 text-emerald-400 border border-emerald-500/20">
                                      Completed
                                    </span>
                                  </div>
                                  <p className="text-[10px] font-mono text-slate-500">
                                    Achieved: {target.completedAt ? new Date(target.completedAt).toLocaleDateString() : target.endDate}
                                  </p>
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <button
                                    onClick={() => handleToggleTargetComplete(target.id)}
                                    className="p-1.5 bg-emerald-950/30 hover:bg-slate-950 border border-emerald-500/20 hover:border-slate-800 text-emerald-400 hover:text-slate-500 rounded-lg transition-colors"
                                    title="Mark as Incomplete"
                                  >
                                    <Check size={12} className="stroke-[3]" />
                                  </button>

                                  <button 
                                    onClick={() => handleDeleteTarget(target.id)}
                                    className="p-1.5 bg-slate-950 hover:bg-red-950/40 border border-slate-800 hover:border-red-900/40 text-slate-500 hover:text-red-400 rounded-lg transition-colors"
                                    title="Delete Target"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              </div>

                              <div className="space-y-2 bg-slate-950/50 p-2.5 rounded-xl border border-slate-900">
                                {target.topics.map((topic, tIdx) => (
                                  <div key={tIdx} className="space-y-1">
                                    <span className="text-[9.5px] uppercase font-bold text-slate-400 tracking-wider font-mono">
                                      {topic.section} ({topic.category})
                                    </span>
                                    <div className="flex flex-wrap gap-1">
                                      {topic.points.map((pt, pIdx) => (
                                        <span 
                                          key={pIdx} 
                                          className="text-[9.5px] bg-slate-900 text-emerald-400 px-2 py-0.5 rounded-md border border-emerald-950 font-medium"
                                        >
                                          {pt}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </motion.div>
                )}

                {/* 5. FILES TAB */}
                {currentTab === 'files' && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-4"
                  >
                    {/* Header Hub */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-center justify-between">
                      <div className="space-y-1">
                        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                          <Link size={14} className="text-indigo-400" />
                          <span>Shared Resources & Links</span>
                        </h3>
                        <p className="text-xs text-slate-400">Post and share study guides, mocks, or tools</p>
                      </div>

                      <button 
                        onClick={() => setIsFileModalOpen(true)}
                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 shadow-md"
                      >
                        <Plus size={12} />
                        <span>Add Link</span>
                      </button>
                    </div>

                    {/* File Search */}
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 text-slate-500" size={14} />
                      <input 
                        type="text"
                        placeholder="Search shared resources by title..."
                        value={fileSearch}
                        onChange={(e) => setFileSearch(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    {/* Add Resource Modal / Drawer Overlay */}
                    <AnimatePresence>
                      {isFileModalOpen && (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3 shadow-xl"
                        >
                          <div className="flex justify-between items-center pb-1.5 border-b border-slate-800">
                            <h4 className="text-xs font-bold text-indigo-300 uppercase">Submit Study Link</h4>
                            <button 
                              onClick={() => setIsFileModalOpen(false)}
                              className="text-slate-400 hover:text-white"
                            >
                              <X size={14} />
                            </button>
                          </div>

                          <form onSubmit={handleAddFile} className="space-y-3">
                            <div>
                              <label className="block text-[10px] text-slate-400 uppercase tracking-wide mb-1 font-semibold">Resource Title</label>
                              <input 
                                type="text"
                                placeholder="e.g., Quantitative Aptitude Tricks PDF Drive"
                                value={fileNameInput}
                                onChange={(e) => setFileNameInput(e.target.value)}
                                required
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                              />
                            </div>

                            <div>
                              <label className="block text-[10px] text-slate-400 uppercase tracking-wide mb-1 font-semibold">Web Link / URL</label>
                              <input 
                                type="text"
                                placeholder="e.g., drive.google.com/folder-xyz"
                                value={fileUrlInput}
                                onChange={(e) => setFileUrlInput(e.target.value)}
                                required
                                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                              />
                            </div>

                            <button 
                              type="submit"
                              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2 rounded-xl transition-all"
                            >
                              Submit Resource
                            </button>
                          </form>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Resources List */}
                    <div className="space-y-2">
                      {files
                        .filter(f => !fileSearch || f.name.toLowerCase().includes(fileSearch.toLowerCase()))
                        .length === 0 ? (
                          <div className="bg-slate-900/40 border border-dashed border-slate-800 rounded-2xl p-6 text-center text-slate-500 text-xs">
                            No shared links found.
                          </div>
                        ) : (
                          files
                            .filter(f => !fileSearch || f.name.toLowerCase().includes(fileSearch.toLowerCase()))
                            .map((file) => {
                              return (
                                <div 
                                  key={file.id}
                                  className="p-3 bg-slate-900 border border-slate-850 rounded-xl flex items-center justify-between hover:border-slate-800 transition-colors"
                                >
                                  <div className="space-y-1 pr-4">
                                    <h4 className="text-xs font-semibold text-slate-200 line-clamp-1">{file.name}</h4>
                                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono">
                                      <span>Shared by:</span>
                                      <span className={file.user === 'Jitul' ? 'text-blue-400' : 'text-pink-400'}>{file.user}</span>
                                      <span>•</span>
                                      <span className="line-clamp-1 max-w-[120px] text-[9px] text-slate-600">{file.url}</span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2 shrink-0">
                                    <a 
                                      href={file.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="bg-slate-950 hover:bg-indigo-950/40 border border-slate-800 hover:border-indigo-500/40 text-indigo-400 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 hover:text-indigo-300 transition-colors shrink-0"
                                    >
                                      <span>Click</span>
                                      <ExternalLink size={11} />
                                    </a>
                                    <button 
                                      onClick={() => handleDeleteFile(file.id)}
                                      className="p-2 bg-slate-950 hover:bg-red-950/30 text-slate-500 hover:text-red-400 border border-slate-850 hover:border-red-900/30 rounded-lg transition-colors shrink-0"
                                      title="Delete file link"
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  </div>
                                </div>
                              );
                            })
                        )}
                    </div>
                  </motion.div>
                )}

              </main>

              {/* Bottom Sticky Navigation */}
              <footer className="bg-slate-950/70 backdrop-blur-md border-t border-slate-900/80 py-2 px-2 flex justify-between items-center shrink-0 relative z-20 gap-1 sm:gap-2">
                <button 
                  onClick={() => setCurrentTab('dashboard')}
                  className={`flex flex-col items-center gap-1 flex-1 py-1 transition-all duration-200 relative ${
                    currentTab === 'dashboard' 
                      ? `${currentUser === 'Jitul' ? 'text-cyan-400' : 'text-pink-400'} scale-105 font-bold` 
                      : 'text-slate-500 hover:text-slate-300 font-medium'
                  }`}
                >
                  <TrendingUp size={14} />
                  <span className="text-[9px] tracking-wide">Dashboard</span>
                  {currentTab === 'dashboard' && (
                    <span className={`absolute bottom-0 w-1 h-1 rounded-full ${
                      currentUser === 'Jitul' ? 'bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.6)]' : 'bg-pink-400 shadow-[0_0_8px_rgba(236,72,153,0.6)]'
                    }`} />
                  )}
                </button>

                <button 
                  onClick={() => setCurrentTab('syllabus')}
                  className={`flex flex-col items-center gap-1 flex-1 py-1 transition-all duration-200 relative ${
                    currentTab === 'syllabus' 
                      ? `${currentUser === 'Jitul' ? 'text-cyan-400' : 'text-pink-400'} scale-105 font-bold` 
                      : 'text-slate-500 hover:text-slate-300 font-medium'
                  }`}
                >
                  <BookOpen size={14} />
                  <span className="text-[9px] tracking-wide">Syllabus</span>
                  {currentTab === 'syllabus' && (
                    <span className={`absolute bottom-0 w-1 h-1 rounded-full ${
                      currentUser === 'Jitul' ? 'bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.6)]' : 'bg-pink-400 shadow-[0_0_8px_rgba(236,72,153,0.6)]'
                    }`} />
                  )}
                </button>

                <button 
                  onClick={() => setCurrentTab('targets')}
                  className={`flex flex-col items-center gap-1 flex-1 py-1 transition-all duration-200 relative ${
                    currentTab === 'targets' 
                      ? `${currentUser === 'Jitul' ? 'text-cyan-400' : 'text-pink-400'} scale-105 font-bold` 
                      : 'text-slate-500 hover:text-slate-300 font-medium'
                  }`}
                >
                  <Target size={14} />
                  <span className="text-[9px] tracking-wide">Targets</span>
                  {currentTab === 'targets' && (
                    <span className={`absolute bottom-0 w-1.5 h-1.5 rounded-full ${
                      currentUser === 'Jitul' ? 'bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.6)]' : 'bg-pink-400 shadow-[0_0_8px_rgba(236,72,153,0.6)]'
                    }`} />
                  )}
                </button>

                <button 
                  onClick={() => setCurrentTab('logs')}
                  className={`flex flex-col items-center gap-1 flex-1 py-1 transition-all duration-200 relative ${
                    currentTab === 'logs' 
                      ? `${currentUser === 'Jitul' ? 'text-cyan-400' : 'text-pink-400'} scale-105 font-bold` 
                      : 'text-slate-500 hover:text-slate-300 font-medium'
                  }`}
                >
                  <CheckCircle2 size={14} />
                  <span className="text-[9px] tracking-wide">Logs</span>
                  {currentTab === 'logs' && (
                    <span className={`absolute bottom-0 w-1 h-1 rounded-full ${
                      currentUser === 'Jitul' ? 'bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.6)]' : 'bg-pink-400 shadow-[0_0_8px_rgba(236,72,153,0.6)]'
                    }`} />
                  )}
                </button>

                <button 
                  onClick={() => setCurrentTab('files')}
                  className={`flex flex-col items-center gap-1 flex-1 py-1 transition-all duration-200 relative ${
                    currentTab === 'files' 
                      ? `${currentUser === 'Jitul' ? 'text-cyan-400' : 'text-pink-400'} scale-105 font-bold` 
                      : 'text-slate-500 hover:text-slate-300 font-medium'
                  }`}
                >
                  <Link size={14} />
                  <span className="text-[9px] tracking-wide">Files</span>
                  {currentTab === 'files' && (
                    <span className={`absolute bottom-0 w-1 h-1 rounded-full ${
                      currentUser === 'Jitul' ? 'bg-cyan-400 shadow-[0_0_8px_rgba(6,182,212,0.6)]' : 'bg-pink-400 shadow-[0_0_8px_rgba(236,72,153,0.6)]'
                    }`} />
                  )}
                </button>
              </footer>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
