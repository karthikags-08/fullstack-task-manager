// src/pages/Tasks.tsx
import { useState, useEffect } from 'react';
import { useTasks } from '../hooks/useTasks';
import { Task, CreateTaskRequest, UpdateTaskRequest } from '../types/task';
import TaskList from '../components/TaskList';
import TaskForm from '../components/TaskForm';
import { Plus, Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Tasks() {
  const { tasks, isLoading, createTask, updateTask, deleteTask } = useTasks();
  const [selectedTask, setSelectedTask] = useState<Task | undefined>();
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredTasks, setFilteredTasks] = useState<Task[]>(tasks);

  useEffect(() => {
    const filtered = tasks.filter((task) =>
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredTasks(filtered);
  }, [tasks, searchTerm]);

  // ✅ Unified submit handler (fixes TS2322)
  const handleSubmit = async (
    data: CreateTaskRequest | (CreateTaskRequest & { id: number })
  ) => {
    if ('id' in data) {
      await updateTask(data.id, data as UpdateTaskRequest);
    } else {
      await createTask(data);
    }

    setSelectedTask(undefined);
    setShowForm(false);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('Delete this task? This action cannot be undone.')) {
      try {
        await deleteTask(id);
      } catch (e) {
        toast.error('Failed to delete task');
      }
    }
  };

  const handleEdit = (task: Task) => {
    setSelectedTask(task);
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Tasks</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">
            Manage and organize your tasks
          </p>
        </div>
        <button
          onClick={() => {
            setSelectedTask(undefined);
            setShowForm(true);
          }}
          className="btn btn-primary justify-center sm:justify-start"
        >
          <Plus size={18} />
          New Task
        </button>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            size={18}
          />
          <input
            type="text"
            placeholder="Search tasks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input pl-10 w-full"
          />
        </div>
        <button className="btn btn-secondary justify-center">
          <Filter size={18} />
          Filter
        </button>
      </div>

      {/* Task List or Loading State */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="card p-4 space-y-3">
              <div className="skeleton h-4 w-3/4" />
              <div className="skeleton h-3 w-full" />
              <div className="skeleton h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : filteredTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
            <Plus size={32} className="text-slate-400 dark:text-slate-600" />
          </div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
            {searchTerm ? 'No tasks found' : 'No tasks yet'}
          </h3>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            {searchTerm
              ? 'Try adjusting your search terms'
              : 'Create your first task to get started'}
          </p>
          {!searchTerm && (
            <button
              onClick={() => {
                setSelectedTask(undefined);
                setShowForm(true);
              }}
              className="btn btn-primary"
            >
              <Plus size={18} />
              Create Task
            </button>
          )}
        </div>
      ) : (
        <TaskList
          tasks={filteredTasks}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      )}

      {/* Task Form Modal */}
      {showForm && (
        <TaskForm
          task={selectedTask}
          onSubmit={handleSubmit}
          onClose={() => {
            setShowForm(false);
            setSelectedTask(undefined);
          }}
        />
      )}
    </div>
  );
}