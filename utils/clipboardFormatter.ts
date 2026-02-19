
import { Task } from '../types';

export const formatTasksForClipboard = (date: string, tasks: Task[]): string => {
  const dateObj = new Date(date);
  const formattedDate = new Intl.DateTimeFormat('ko-KR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(dateObj);

  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  let content = `📝 [Daily Task Master] ${formattedDate}\n`;
  content += `📊 진행률: ${progress}% (${completedCount}/${totalCount})\n\n`;

  if (tasks.length === 0) {
    content += "기록된 할 일이 없습니다.\n";
    return content;
  }

  const completedTasks = tasks.filter(t => t.completed);
  const pendingTasks = tasks.filter(t => !t.completed);

  if (completedTasks.length > 0) {
    content += "[완료된 할 일] 🎉\n";
    completedTasks.forEach(task => {
      content += `• ${task.text}\n`;
    });
    content += "\n";
  }

  if (pendingTasks.length > 0) {
    content += "[진행 중인 할 일] 🔥\n";
    pendingTasks.forEach(task => {
      content += `• ${task.text}\n`;
    });
  }

  return content;
};
