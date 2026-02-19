export interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export interface ToastMessage {
  id: number;
  text: string;
  type: 'success' | 'info';
}
