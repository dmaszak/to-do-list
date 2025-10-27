"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash, Pencil, Check, Sun, Moon, Plus, Search, Calendar, Star, Clock, AlertCircle, ListTodo } from "lucide-react";

interface Task {
  id: number;
  text: string;
  completed: boolean;
  createdAt: string;
  dueDate?: string;
  priority: "low" | "medium" | "high";
  isStarred: boolean;
  timeRequired?: number; // dalam menit
}

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  life: number;
}

export default function TodoApp() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState("");
  const [filter, setFilter] = useState<"all" | "today" | "starred" | "overdue">("all");
  const [dark, setDark] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [timeRequired, setTimeRequired] = useState<number>(30);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [showFireworks, setShowFireworks] = useState(false);
  const [particles, setParticles] = useState<Particle[]>([]);

  // 🔄 Load dari localStorage
  useEffect(() => {
    const savedTasks = localStorage.getItem("tasks");
    if (savedTasks) {
      try {
        setTasks(JSON.parse(savedTasks));
      } catch (error) {
        console.error("Error loading tasks:", error);
      }
    }
  }, []);

  // 💾 Simpan ke localStorage
  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  // 🌓 Dark mode toggle
  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [dark]);

  // 🎆 Fireworks effect
  useEffect(() => {
    if (showFireworks) {
      createFireworks();
      const timer = setTimeout(() => {
        setShowFireworks(false);
        setParticles([]);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [showFireworks]);

  const createFireworks = useCallback(() => {
    const newParticles: Particle[] = [];
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
    
    for (let i = 0; i < 150; i++) {
      newParticles.push({
        id: i,
        x: 50 + (Math.random() - 0.5) * 100,
        y: 50 + (Math.random() - 0.5) * 100,
        vx: (Math.random() - 0.5) * 10,
        vy: (Math.random() - 0.5) * 10,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 3 + 1,
        life: 1
      });
    }
    
    setParticles(newParticles);
  }, []);

  const updateParticles = useCallback(() => {
    setParticles(prev => 
      prev.map(p => ({
        ...p,
        x: p.x + p.vx * 0.1,
        y: p.y + p.vy * 0.1,
        vy: p.vy + 0.1, // gravity
        life: p.life - 0.02
      })).filter(p => p.life > 0)
    );
  }, []);

  useEffect(() => {
    if (particles.length > 0) {
      const interval = setInterval(updateParticles, 16);
      return () => clearInterval(interval);
    }
  }, [particles, updateParticles]);

  const addTask = () => {
    if (!newTask.trim()) {
      alert("Silakan masukkan tugas!");
      return;
    }

    const task: Task = {
      id: Date.now(),
      text: newTask.trim(),
      completed: false,
      createdAt: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      }),
      dueDate: dueDate || undefined,
      priority,
      isStarred: false,
      timeRequired: timeRequired || 30,
    };

    setTasks([task, ...tasks]);
    setNewTask("");
    setDueDate("");
    setPriority("medium");
    setTimeRequired(30);
    setShowQuickActions(false);
  };

  const addQuickTask = (text: string, time: number = 15) => {
    const task: Task = {
      id: Date.now(),
      text: text,
      completed: false,
      createdAt: new Date().toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      }),
      priority: "medium",
      isStarred: false,
      timeRequired: time,
    };

    setTasks([task, ...tasks]);
  };

  const deleteTask = (id: number) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus tugas ini?")) {
      setTasks(tasks.filter((task) => task.id !== id));
    }
  };

  const toggleTask = (id: number) => {
    const newTasks = tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    
    setTasks(newTasks);

    // Cek apakah semua tugas sudah selesai
    const allCompleted = newTasks.length > 0 && newTasks.every(task => task.completed);
    if (allCompleted && !tasks.every(task => task.completed)) {
      setShowFireworks(true);
    }
  };

  const startEditing = (id: number, text: string) => {
    setEditingId(id);
    setEditText(text);
  };

  const saveEdit = (id: number) => {
    if (!editText.trim()) {
      setEditingId(null);
      return;
    }

    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, text: editText.trim() } : task
      )
    );
    setEditingId(null);
  };

  const toggleStar = (id: number) => {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, isStarred: !task.isStarred } : task
      )
    );
  };

  const clearCompleted = () => {
    const incompleteTasks = tasks.filter(task => !task.completed);
    setTasks(incompleteTasks);
  };

  const markAllAsDone = () => {
    if (tasks.length > 0) {
      setShowFireworks(true);
    }
    setTasks(tasks.map(task => ({ ...task, completed: true })));
  };

  // Filter tasks berdasarkan fitur yang lebih berguna
  const filteredTasks = tasks
    .filter(task => {
      const matchesSearch = task.text.toLowerCase().includes(searchQuery.toLowerCase());
      
      switch (filter) {
        case "today":
          const today = new Date().toDateString();
          const taskDate = task.dueDate ? new Date(task.dueDate).toDateString() : null;
          return matchesSearch && taskDate === today;
        
        case "starred":
          return matchesSearch && task.isStarred;
        
        case "overdue":
          const now = new Date();
          const due = task.dueDate ? new Date(task.dueDate) : null;
          return matchesSearch && due && due < now && !task.completed;
        
        default: // "all"
          return matchesSearch;
      }
    })
    .sort((a, b) => {
      // Prioritaskan task yang starred dan overdue
      if (a.isStarred !== b.isStarred) return b.isStarred ? 1 : -1;
      
      const aDue = a.dueDate ? new Date(a.dueDate) : null;
      const bDue = b.dueDate ? new Date(b.dueDate) : null;
      const now = new Date();
      
      // Prioritaskan task yang hampir deadline
      if (aDue && bDue) {
        const aTimeLeft = aDue.getTime() - now.getTime();
        const bTimeLeft = bDue.getTime() - now.getTime();
        return aTimeLeft - bTimeLeft;
      }
      if (aDue) return -1;
      if (bDue) return 1;
      
      return b.id - a.id; // Terbaru dulu
    });

  // Statistics yang lebih meaningful
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const remaining = total - completed;
  const progress = total === 0 ? 0 : (completed / total) * 100;
  const starredTasks = tasks.filter(t => t.isStarred).length;
  const allTasksCompleted = total > 0 && completed === total;
  
  const todayTasks = tasks.filter(task => {
    const today = new Date().toDateString();
    const taskDate = task.dueDate ? new Date(task.dueDate).toDateString() : null;
    return taskDate === today;
  }).length;

  const overdueTasks = tasks.filter(task => {
    const now = new Date();
    const due = task.dueDate ? new Date(task.dueDate) : null;
    return due && due < now && !task.completed;
  }).length;

  const totalTimeRequired = tasks
    .filter(task => !task.completed)
    .reduce((total, task) => total + (task.timeRequired || 0), 0);

  // Helper functions untuk styling
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "border-red-500 bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200";
      case "medium": return "border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200";
      case "low": return "border-green-500 bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200";
      default: return "border-gray-500 bg-gray-50 dark:bg-gray-900/20 text-gray-800 dark:text-gray-200";
    }
  };

  const isOverdue = (dueDate?: string) => {
    if (!dueDate) return false;
    return new Date(dueDate) < new Date();
  };

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}j ${mins}m` : `${hours}j`;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white transition-all duration-300 p-4 relative overflow-hidden">
      {/* Fireworks Overlay */}
      <AnimatePresence>
        {showFireworks && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 pointer-events-none"
          >
            {/* Particles */}
            {particles.map((particle) => (
              <motion.div
                key={particle.id}
                className="absolute rounded-full"
                style={{
                  left: `${particle.x}%`,
                  top: `${particle.y}%`,
                  width: `${particle.size}px`,
                  height: `${particle.size}px`,
                  backgroundColor: particle.color,
                  opacity: particle.life,
                }}
              />
            ))}
            
            {/* Celebration Message */}
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5, type: "spring" }}
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center"
            >
              <motion.div
                animate={{ 
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{ 
                  duration: 2,
                  repeat: Infinity,
                  repeatType: "reverse"
                }}
                className="text-6xl mb-4"
              >
                🎉
              </motion.div>
              <motion.h2
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.7 }}
                className="text-4xl font-bold text white bg gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent"
              >
                Selamat!
              </motion.h2>
              <motion.p
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.9 }}
                className="text-xl text-white mt-2"
              >
                Semua tugas telah selesai!
              </motion.p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confetti Celebration when all tasks completed */}
      <AnimatePresence>
        {allTasksCompleted && !showFireworks && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed top-4 right-4 z-40"
          >
            <motion.div
              animate={{ 
                scale: [1, 1.2, 1],
                rotate: [0, 10, -10, 0]
              }}
              transition={{ 
                duration: 2,
                repeat: Infinity,
                repeatType: "reverse"
              }}
              className="bg gradient-to-r from-green-500 to-emerald-500 text-green-500 px-4 py-2 rounded-full shadow-lg flex items-center gap-2"
            >
              <span className="text-lg">🎉</span>
              <span className="font-semibold">Semua selesai!</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <motion.h1 
              className="text-3xl font-bold flex items-center gap-2"
              animate={allTasksCompleted ? { 
                scale: [1, 1.05, 1],
                color: ["#1f2937", "#10b981", "#1f2937"]
              } : {}}
              transition={{ duration: 2, repeat: allTasksCompleted ? Infinity : 0 }}
            >
              <ListTodo className="text-blue-500" />
              Daftar Tugas
              {allTasksCompleted && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="ml-2 text-2xl"
                >
                  ✅
                </motion.span>
              )}
            </motion.h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Menunda hanya akan membuat bebanmu semakin berat
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Clock size={16} />
              <span>{formatTime(totalTimeRequired)}</span>
            </div>
            <button
              onClick={() => setDark(!dark)}
              className="p-2 rounded-lg bg-white dark:bg-gray-800 shadow border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all"
              aria-label="Toggle dark mode"
            >
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>

        {/* Quick Stats */}
        <motion.div 
          className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6"
          animate={allTasksCompleted ? { 
            y: [0, -5, 0],
          } : {}}
          transition={{ duration: 2, repeat: allTasksCompleted ? Infinity : 0 }}
        >
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 text-center border border-gray-200 dark:border-gray-700">
            <div className="text-2xl font-bold text-blue-600">{remaining}</div>
            <div className="text-xs text-gray-500 mt-1">MENUNGGU</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 text-center border border-gray-200 dark:border-gray-700">
            <div className="text-2xl font-bold text-green-600">{todayTasks}</div>
            <div className="text-xs text-gray-500 mt-1">HARI INI</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 text-center border border-gray-200 dark:border-gray-700">
            <div className="text-2xl font-bold text-red-600">{overdueTasks}</div>
            <div className="text-xs text-gray-500 mt-1">TERLAMBAT</div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-xl p-4 text-center border border-gray-200 dark:border-gray-700">
            <div className="text-2xl font-bold text-yellow-600">{starredTasks}</div>
            <div className="text-xs text-gray-500 mt-1">PENTING</div>
          </div>
        </motion.div>

        {/* Progress Section */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Circular Progress */}
            <div className="relative">
              <div className="w-32 h-32 rounded-full flex items-center justify-center relative">
                {/* Background circle */}
                <div className="absolute inset-0 rounded-full bg-gray-200 dark:bg-gray-700"></div>
                
                {/* Progress circle */}
                <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    className="text-gray-300 dark:text-gray-600"
                  />
                  <motion.circle
                    cx="50"
                    cy="50"
                    r="40"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    strokeLinecap="round"
                    className="text-blue-500"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: progress / 100 }}
                    transition={{ 
                      type: "spring",
                      stiffness: 50,
                      damping: 15,
                      duration: 1
                    }}
                    strokeDasharray="100"
                    strokeDashoffset="100"
                  />
                </svg>
                
                {/* Percentage text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <motion.span 
                    className="text-2xl font-bold text-gray-800 dark:text-white"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3, type: "spring" }}
                    key={`percentage-${progress}`}
                  >
                    {Math.round(progress)}%
                  </motion.span>
                  <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Selesai
                  </span>
                </div>

                {/* Celebration icon when 100% */}
                <AnimatePresence>
                  {allTasksCompleted && (
                    <motion.div
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      className="absolute -top-2 -right-2"
                    >
                      <motion.div
                        animate={{
                          rotate: [0, 360],
                          scale: [1, 1.2, 1]
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          repeatType: "loop"
                        }}
                        className="text-2xl"
                      >
                        ⭐
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Progress Info */}
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                Progress Harian
              </h3>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Tugas Selesai</span>
                  <span className="font-medium text-green-600">{completed}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Tugas Tertunda</span>
                  <span className="font-medium text-blue-600">{remaining}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Total Tugas</span>
                  <span className="font-medium text-gray-800 dark:text-white">{total}</span>
                </div>
                
                {/* Progress bar kecil */}
                <div className="pt-2">
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                    <span>Progress</span>
                    <span>{completed}/{total}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <motion.div
                      className="h-2 rounded-full bg gradient-to-r from-blue-500 to-green-500"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      key={`mini-progress-${completed}`}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2 w-full md:w-auto">
              <motion.button
                onClick={markAllAsDone}
                className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors text-sm whitespace-nowrap"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                Tandai Semua Selesai
              </motion.button>
              <button
                onClick={clearCompleted}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors text-sm whitespace-nowrap"
              >
                Hapus yang Selesai
              </button>
            </div>
          </div>
        </div>

        {/* Search and Quick Actions */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-4 mb-6">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari tugas..."
              className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Quick Actions */}
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setShowQuickActions(!showQuickActions)}
              className="px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Tugas Cepat
            </button>
            <button
              onClick={() => {
                setDueDate(new Date().toISOString().split('T')[0]);
                setShowQuickActions(false);
              }}
              className="px-3 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Setel Hari Ini
            </button>
          </div>

          <AnimatePresence>
            {showQuickActions && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="grid grid-cols-2 gap-2 mb-4"
              >
                {[
                  { text: "Basis Data", time: 15 },
                  { text: "PrakWeb", time: 30 },
                  { text: "Aljabar Linier", time: 10 },
                  { text: "Sistem Operasi", time: 45 }
                ].map((quickTask, index) => (
                  <button
                    key={index}
                    onClick={() => addQuickTask(quickTask.text, quickTask.time)}
                    className="p-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded text-sm text-left transition-colors"
                  >
                    <div className="font-medium">{quickTask.text}</div>
                    <div className="text-xs text-gray-500">{formatTime(quickTask.time)}</div>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Add Task Form */}
          <div className="space-y-3">
            <input
              type="text"
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTask()}
              placeholder="Apa yang perlu dilakukan? (Tekan Enter untuk menambah)"
              className="w-full p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Tanggal Jatuh Tempo</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full p-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
                />
              </div>
              
              <div>
                <label className="block text-xs text-gray-500 mb-1">Waktu Dibutuhkan</label>
                <select
                  value={timeRequired}
                  onChange={(e) => setTimeRequired(Number(e.target.value))}
                  className="w-full p-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
                >
                  <option value={15}>15 menit</option>
                  <option value={30}>30 menit</option>
                  <option value={45}>45 menit</option>
                  <option value={60}>1 jam</option>
                  <option value={90}>1.5 jam</option>
                  <option value={120}>2 jam</option>
                </select>
              </div>
              
              <div>
                <label className="block text-xs text-gray-500 mb-1">Prioritas</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="w-full p-2 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm"
                >
                  <option value="low">Rendah</option>
                  <option value="medium">Sedang</option>
                  <option value="high">Tinggi</option>
                </select>
              </div>
            </div>
            
            <button
              onClick={addTask}
              className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
            >
              <Plus size={20} />
              Tambah Tugas
            </button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
          {[
            { key: "all", label: "Semua Tugas", icon: <ListTodo size={16} /> },
            { key: "today", label: "Hari Ini", icon: <Calendar size={16} /> },
            { key: "starred", label: "Penting", icon: <Star size={16} /> },
            { key: "overdue", label: "Terlambat", icon: <AlertCircle size={16} /> },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                filter === tab.key
                  ? "bg-blue-500 text-white"
                  : "bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Task List */}
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {filteredTasks.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: "spring", stiffness: 500, damping: 30 }}
                className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border-l-4 ${
                  task.priority === 'high' ? 'border-red-500' :
                  task.priority === 'medium' ? 'border-yellow-500' : 'border-green-500'
                } border-gray-200 dark:border-gray-700 p-4 transition-all ${
                  task.completed ? 'opacity-60' : ''
                } ${isOverdue(task.dueDate) && !task.completed ? 'ring-2 ring-red-200 dark:ring-red-800' : ''}`}
              >
                <div className="flex items-start gap-4">
                  {/* Checkbox */}
                  <motion.button
                    onClick={() => toggleTask(task.id)}
                    className={`mt-1 flex shrink-0 w-5 h-5 rounded border-2 items-center justify-center transition-all ${
                      task.completed
                        ? "bg-green-500 border-green-500 text-white"
                        : "border-gray-300 dark:border-gray-600 hover:border-green-500"
                    }`}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    {task.completed && <Check size={12} />}
                  </motion.button>

                  {/* Task Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start gap-2 mb-2">
                      {editingId === task.id ? (
                        <input
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          onBlur={() => saveEdit(task.id)}
                          onKeyDown={(e) => e.key === "Enter" && saveEdit(task.id)}
                          className="flex-1 bg-transparent border-b-2 border-blue-500 focus:outline-none text-lg font-medium"
                          autoFocus
                        />
                      ) : (
                        <span
                          className={`text-lg font-medium break words ${
                            task.completed ? "line-through text-gray-500" : ""
                          }`}
                        >
                          {task.text}
                        </span>
                      )}
                    </div>

                    {/* Task Meta */}
                    <div className="flex flex-wrap gap-2 items-center">
                      {/* Time Required */}
                      <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                        <Clock size={14} />
                        <span>{formatTime(task.timeRequired || 30)}</span>
                      </div>

                      {/* Due Date dengan warning jika overdue */}
                      {task.dueDate && (
                        <div className={`flex items-center gap-1 text-sm ${
                          isOverdue(task.dueDate) && !task.completed 
                            ? 'text-red-500 font-medium' 
                            : 'text-gray-500 dark:text-gray-400'
                        }`}>
                          <Calendar size={14} />
                          <span>
                            {new Date(task.dueDate).toLocaleDateString('id-ID')}
                            {isOverdue(task.dueDate) && !task.completed && ' (Terlambat)'}
                          </span>
                        </div>
                      )}

                      {/* Created Date */}
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {task.createdAt}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="items-center gap-1 flex shrink-0">
                    <button
                      onClick={() => toggleStar(task.id)}
                      className={`p-2 rounded-lg transition-colors ${
                        task.isStarred 
                          ? "text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20" 
                          : "text-gray-400 hover:text-yellow-500 hover:bg-gray-50 dark:hover:bg-gray-700"
                      }`}
                    >
                      <Star size={18} className={task.isStarred ? "fill-current" : ""} />
                    </button>
                    
                    <button
                      onClick={() => startEditing(task.id, task.text)}
                      className="p-2 rounded-lg text-gray-400 hover:text-blue-500 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      <Pencil size={18} />
                    </button>
                    
                    <button
                      onClick={() => deleteTask(task.id)}
                      className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      <Trash size={18} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {filteredTasks.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12 text-gray-500 dark:text-gray-400"
            >
              <div className="text-4xl mb-4">
                {filter === "today" ? "📅" : 
                 filter === "starred" ? "⭐" : 
                 filter === "overdue" ? "⚠️" : "📝"}
              </div>
              <h3 className="text-xl font-medium mb-2">
                {filter === "today" ? "Tidak ada tugas untuk hari ini" : 
                 filter === "starred" ? "Tidak ada tugas penting" : 
                 filter === "overdue" ? "Tidak ada tugas terlambat" : "Belum ada tugas"}
              </h3>
              <p>
                {filter === "today" ? "Nikmati harimu! 🎉" : 
                 filter === "overdue" ? "Hebat! Semua tugas tepat waktu! ✅" : 
                 "Tambahkan tugas pertama Anda untuk memulai!"}
              </p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}