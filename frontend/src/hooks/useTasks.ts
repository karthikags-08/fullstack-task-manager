// src/hooks/useTasks.ts
import { useEffect, useCallback } from 'react';
import { useTaskStore } from '../context/TaskContext';
import { taskService } from '../services/tasks';
import { CreateTaskRequest, UpdateTaskRequest, TaskStatus } from '../types/task';
import toast from 'react-hot-toast';

export function useTasks() {
  const store = useTaskStore();

  useEffect(() => {
    store.fetchTasks();
    store.fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createTask = useCallback(async (data: CreateTaskRequest) => {
    try {
      const task = await taskService.createTask(data);
      store.addTask(task);
      toast.success('Task created!');
      return task;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to create task';
      toast.error(msg);
      throw e;
    }
  }, [store]);

  const updateTask = useCallback(async (id: number, data: UpdateTaskRequest) => {
    try {
      const task = await taskService.updateTask(id, data);
      store.updateTask(task);
      toast.success('Task updated!');
      return task;
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to update task';
      toast.error(msg);
      throw e;
    }
  }, [store]);

  const deleteTask = useCallback(async (id: number) => {
    try {
      await taskService.deleteTask(id);
      store.removeTask(id);
      toast.success('Task deleted');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to delete task';
      toast.error(msg);
      throw e;
    }
  }, [store]);

  const moveTask = useCallback(
    (id: number, newStatus: TaskStatus, newPosition: number) =>
      store.moveTask(id, newStatus, newPosition),
    [store]
  );

  return {
    tasks: store.tasks,
    stats: store.stats,
    isLoading: store.isLoading,
    error: store.error,
    getTasksByStatus: store.getTasksByStatus,
    createTask,
    updateTask,
    deleteTask,
    moveTask,
    refetch: store.fetchTasks,
  };
}
