// src/context/TaskContext.tsx
import { createContext, useContext, ReactNode, useEffect } from 'react';
import { create } from 'zustand';
import { Task, TaskStatus, WebSocketMessage, TaskStats } from '../types/task';
import { taskService } from '../services/tasks';
import { wsService } from '../services/websocket';
import toast from 'react-hot-toast';

interface TaskStore {
  tasks: Task[];
  stats: TaskStats | null;
  isLoading: boolean;
  error: string | null;

  fetchTasks: () => Promise<void>;
  fetchStats: () => Promise<void>;
  addTask: (task: Task) => void;
  updateTask: (task: Task) => void;
  removeTask: (id: number) => void;
  moveTask: (id: number, newStatus: TaskStatus, newPosition: number) => Promise<void>;
  getTasksByStatus: (status: TaskStatus) => Task[];
}

export const useTaskStore = create<TaskStore>((set, get) => ({
  tasks: [],
  stats: null,
  isLoading: false,
  error: null,

  fetchTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const tasks = await taskService.getAllTasks();
      set({ tasks, isLoading: false });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to fetch tasks';
      set({ error: msg, isLoading: false });
    }
  },

  fetchStats: async () => {
    try {
      const stats = await taskService.getTaskStats();
      set({ stats });
    } catch (e) {
      console.error('Failed to fetch stats', e);
    }
  },

  addTask: (task) => set((s) => ({ tasks: [...s.tasks, task] })),

  updateTask: (updated) =>
    set((s) => ({ tasks: s.tasks.map((t) => (t.id === updated.id ? updated : t)) })),

  removeTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

  moveTask: async (id, newStatus, newPosition) => {
    const prev = get().tasks;
    // Optimistic update
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === id ? { ...t, status: newStatus, position: newPosition } : t
      ),
    }));
    try {
      const updated = await taskService.moveTask(id, { newStatus, newPosition });
      set((s) => ({ tasks: s.tasks.map((t) => (t.id === id ? updated : t)) }));
    } catch (e) {
      set({ tasks: prev });
      toast.error('Failed to move task');
    }
  },

  getTasksByStatus: (status) =>
    get()
      .tasks.filter((t) => t.status === status)
      .sort((a, b) => a.position - b.position),
}));

// Context for WS event wiring
const TaskContext = createContext<null>(null);

export function TaskProvider({ children }: { children: ReactNode }) {
  const { addTask, updateTask, removeTask } = useTaskStore();

  useEffect(() => {
    const handler = (msg: WebSocketMessage) => {
      switch (msg.type) {
        case 'TASK_CREATED':
          addTask(msg.payload as Task);
          toast.success('New task created');
          break;
        case 'TASK_UPDATED':
        case 'TASK_MOVED':
          updateTask(msg.payload as Task);
          break;
        case 'TASK_DELETED':
          removeTask((msg.payload as { id: number }).id);
          break;
      }
    };
    wsService.on('tasks', handler);
    return () => wsService.off('tasks', handler);
  }, [addTask, updateTask, removeTask]);

  return <TaskContext.Provider value={null}>{children}</TaskContext.Provider>;
}

export function useTaskContext() {
  return useContext(TaskContext);
}
