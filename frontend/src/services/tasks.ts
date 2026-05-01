// src/services/tasks.ts
import { api } from './api';
import {
  Task, CreateTaskRequest, UpdateTaskRequest, MoveTaskRequest,
  TaskFilterRequest, PageResponse, TaskStats, Comment
} from '../types/task';

export const taskService = {
  async createTask(data: CreateTaskRequest): Promise<Task> {
    const res = await api.post<Task>('/tasks', data);
    return res.data;
  },

  async getTasks(filter: TaskFilterRequest = {}, page = 0, size = 20): Promise<PageResponse<Task>> {
    const res = await api.get<PageResponse<Task>>('/tasks', { params: { ...filter, page, size } });
    return res.data;
  },

  async getAllTasks(): Promise<Task[]> {
    const res = await api.get<Task[]>('/tasks/all');
    return res.data;
  },

  async getTaskById(id: number): Promise<Task> {
    const res = await api.get<Task>(`/tasks/${id}`);
    return res.data;
  },

  async updateTask(id: number, data: UpdateTaskRequest): Promise<Task> {
    const res = await api.put<Task>(`/tasks/${id}`, data);
    return res.data;
  },

  async moveTask(id: number, data: MoveTaskRequest): Promise<Task> {
    const res = await api.patch<Task>(`/tasks/${id}/move`, data);
    return res.data;
  },

  async deleteTask(id: number): Promise<void> {
    await api.delete(`/tasks/${id}`);
  },

  async getTaskStats(): Promise<TaskStats> {
    const res = await api.get<TaskStats>('/tasks/stats');
    return res.data;
  },

  async addComment(taskId: number, content: string): Promise<Comment> {
    const res = await api.post<Comment>(`/tasks/${taskId}/comments`, { content });
    return res.data;
  },

  async getComments(taskId: number): Promise<Comment[]> {
    const res = await api.get<Comment[]>(`/tasks/${taskId}/comments`);
    return res.data;
  },
};
