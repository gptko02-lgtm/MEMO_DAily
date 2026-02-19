import React from 'react';
import { Check, Trash2 } from 'lucide-react';
import { Task } from '../types';

interface QuestItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export const QuestItem: React.FC<QuestItemProps> = ({ task, onToggle, onDelete }) => {
  return (
    <div 
      className={`group flex items-center p-3 mb-3 bg-white border rounded-xl transition-all duration-200 ${
        task.completed 
          ? 'border-indigo-100 bg-indigo-50/30' 
          : 'border-slate-200 hover:border-indigo-300 hover:shadow-sm'
      }`}
    >
      <button
        onClick={() => onToggle(task.id)}
        className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors duration-200 mr-3 ${
          task.completed
            ? 'bg-indigo-600 border-indigo-600'
            : 'border-slate-300 hover:border-indigo-500'
        }`}
        aria-label={task.completed ? "Mark as incomplete" : "Mark as complete"}
      >
        {task.completed && <Check size={14} className="text-white" />}
      </button>

      <span 
        className={`flex-grow text-sm font-medium transition-all duration-200 ${
          task.completed 
            ? 'text-slate-400 line-through decoration-slate-400' 
            : 'text-slate-700'
        }`}
      >
        {task.text}
      </span>

      <button
        onClick={() => onDelete(task.id)}
        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 transition-all duration-200 p-1"
        aria-label="Delete task"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
};
