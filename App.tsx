
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { 
  Plus, 
  ClipboardCopy, 
  Calendar as CalendarIcon, 
  CheckCircle, 
  ClipboardList, 
  Database, 
  Settings,
  X,
  Loader2,
  ExternalLink
} from 'lucide-react';
import { Task } from './types';
import { ENCOURAGEMENT_MESSAGES, COPY_SUCCESS_MESSAGE } from './constants';
import { formatTasksForClipboard } from './utils/clipboardFormatter';
import { TaskItem } from './components/TaskItem';
import { Toast } from './components/Toast';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [scriptUrl, setScriptUrl] = useState<string>(localStorage.getItem('gs_script_url') || '');

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem('gs_script_url', scriptUrl);
  }, [scriptUrl]);

  const handleAddTask = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputValue.trim()) return;

    const newTask: Task = {
      id: crypto.randomUUID(),
      text: inputValue.trim(),
      completed: false,
      createdAt: Date.now(),
    };

    setTasks(prev => [...prev, newTask]);
    setInputValue('');
  };

  const handleToggleTask = useCallback((id: string) => {
    setTasks(prev => {
      const taskIndex = prev.findIndex(t => t.id === id);
      if (taskIndex === -1) return prev;

      const newTasks = [...prev];
      const wasCompleted = newTasks[taskIndex].completed;
      newTasks[taskIndex] = {
        ...newTasks[taskIndex],
        completed: !wasCompleted
      };

      if (!wasCompleted) {
        const randomMsg = ENCOURAGEMENT_MESSAGES[Math.floor(Math.random() * ENCOURAGEMENT_MESSAGES.length)];
        setToastMessage(randomMsg);
      }

      return newTasks;
    });
  }, []);

  const handleDeleteTask = useCallback((id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  }, []);

  const handleCopyClipboard = async () => {
    const formattedText = formatTasksForClipboard(selectedDate, tasks);
    try {
      await navigator.clipboard.writeText(formattedText);
      setToastMessage(COPY_SUCCESS_MESSAGE);
    } catch (err) {
      setToastMessage("클립보드 복사에 실패했습니다.");
    }
  };

  const handleSyncToSheets = async () => {
    if (!scriptUrl) {
      setToastMessage("설정에서 Apps Script URL을 입력해주세요.");
      setShowSettings(true);
      return;
    }

    if (tasks.length === 0) {
      setToastMessage("저장할 할 일이 없습니다.");
      return;
    }

    setIsSyncing(true);
    
    // 블릿(•) 형식 적용
    const completedTasks = tasks.filter(t => t.completed).map(t => `• ${t.text}`);
    const pendingTasks = tasks.filter(t => !t.completed).map(t => `• ${t.text}`);
    
    const completedCount = tasks.filter(t => t.completed).length;
    const progress = Math.round((completedCount / tasks.length) * 100);

    const payload = {
      date: selectedDate,
      progress: progress,
      completedTasks: completedTasks,
      pendingTasks: pendingTasks
    };

    try {
      await fetch(scriptUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      setToastMessage("구글 시트에 블릿 형식으로 저장되었습니다!");
    } catch (err) {
      console.error('Sync error:', err);
      setToastMessage("동기화 중 오류가 발생했습니다.");
    } finally {
      setIsSyncing(false);
    }
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const progress = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center py-8 px-4 sm:px-6">
      <Toast message={toastMessage} onClose={() => setToastMessage(null)} />

      {showSettings && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Settings size={20} className="text-slate-500" />
                동기화 설정
              </h3>
              <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Google Apps Script URL</label>
              <input 
                type="text"
                placeholder="https://script.google.com/macros/s/.../exec"
                value={scriptUrl}
                onChange={(e) => setScriptUrl(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all"
              />
              <div className="mt-4 p-4 bg-indigo-50 rounded-xl text-xs text-indigo-700 leading-relaxed">
                <p className="font-bold mb-1 underline">💡 동기화 방법</p>
                1. 구글 시트의 Apps Script에 제공된 코드를 넣으세요.<br/>
                2. 배포 시 '웹 앱' 및 '모든 사용자' 권한을 선택하세요.<br/>
                3. 생성된 URL을 위에 붙여넣으면 완료됩니다.
              </div>
              <button 
                onClick={() => setShowSettings(false)}
                className="w-full mt-6 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-shadow shadow-lg shadow-indigo-200"
              >
                저장 후 닫기
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="mb-8 text-center max-w-lg w-full relative">
        <button 
          onClick={() => setShowSettings(true)}
          className="absolute right-0 top-0 p-2 text-slate-400 hover:text-indigo-600 hover:bg-white hover:shadow-sm rounded-full transition-all"
        >
          <Settings size={22} />
        </button>
        <div className="inline-flex items-center justify-center p-3 bg-white rounded-full shadow-sm mb-4">
          <CheckCircle className="text-indigo-900 w-8 h-8 mr-2" />
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Daily Task Master</h1>
        </div>
        <p className="text-slate-500 text-sm">기록의 힘을 믿으세요. 당신의 성장을 응원합니다.</p>
      </header>

      <main className="w-full max-w-lg bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100">
        <div className="p-6 bg-slate-900 text-white">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center bg-slate-800 rounded-lg p-1.5 border border-slate-700">
              <CalendarIcon size={16} className="ml-2 text-indigo-300" />
              <input 
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent border-none text-sm font-medium text-white focus:ring-0 px-2 py-0.5"
              />
            </div>
            <div className="text-right">
              <span className="text-xs text-indigo-200 font-medium block uppercase tracking-wider mb-0.5">Progress</span>
              <span className="text-xl font-bold">{progress}%</span>
            </div>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div 
              className="bg-indigo-400 h-full rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        <div className="p-6 border-b border-slate-100 bg-white sticky top-0 z-10">
          <form onSubmit={handleAddTask} className="relative">
            <input
              ref={inputRef}
              type="text"
              placeholder="오늘 어떤 성취를 이루실 건가요?"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="w-full pl-4 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
            <button 
              type="submit"
              disabled={!inputValue.trim()}
              className="absolute right-2 top-2 p-1.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
            >
              <Plus size={20} />
            </button>
          </form>
        </div>

        <div className="p-6 min-h-[300px] max-h-[400px] overflow-y-auto bg-slate-50/30">
          {tasks.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 py-12">
              <ClipboardList size={40} className="text-slate-200 mb-4" />
              <p className="text-sm font-medium">오늘의 첫 번째 목표를 등록해 보세요.</p>
            </div>
          ) : (
            <div className="space-y-1">
              {tasks.map(task => (
                <TaskItem 
                  key={task.id} 
                  task={task} 
                  onToggle={handleToggleTask}
                  onDelete={handleDeleteTask}
                />
              ))}
            </div>
          )}
        </div>

        <div className="p-6 bg-white border-t border-slate-100 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleCopyClipboard}
              className="flex items-center justify-center gap-2 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl transition-all"
            >
              <ClipboardCopy size={18} />
              <span>복사</span>
            </button>
            <button
              onClick={handleSyncToSheets}
              disabled={isSyncing}
              className={`flex items-center justify-center gap-2 py-3 ${isSyncing ? 'bg-emerald-400 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700'} text-white font-semibold rounded-xl transition-all shadow-md`}
            >
              {isSyncing ? <Loader2 size={18} className="animate-spin" /> : <Database size={18} />}
              <span>저장</span>
            </button>
          </div>
          
          <a 
            href="https://docs.google.com/spreadsheets/d/1Rf84YI-6N9qHeE_-suHBkYhZLfU-5Rh74gzFoBEviq8/"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 py-2 text-xs text-slate-400 hover:text-emerald-600 transition-colors"
          >
            <ExternalLink size={12} />
            <span>스프레드시트 열기</span>
          </a>
        </div>
      </main>
      
      <p className="text-center text-[10px] text-slate-400 mt-6 max-w-xs leading-relaxed">
        블릿(•) 기호와 함께 리스트 형식으로 저장됩니다.<br/>
        Apps Script URL이 설정되지 않으면 저장 기능을 사용할 수 없습니다.
      </p>
    </div>
  );
};

export default App;
