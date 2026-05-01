// src/components/TaskList.tsx
import { Task, TaskStatus, TASK_STATUS_LABELS, TASK_PRIORITY_COLORS } from '../types/task';
import { formatDistanceToNow } from 'date-fns';
import { Edit2, Trash2, MessageSquare } from 'lucide-react';
import { clsx } from 'clsx';

interface TaskListProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
}

export default function TaskList({ tasks, onEdit, onDelete }: TaskListProps) {
  const groupedByStatus = {
    TODO: tasks.filter((t) => t.status === 'TODO').sort((a, b) => a.position - b.position),
    IN_PROGRESS: tasks.filter((t) => t.status === 'IN_PROGRESS').sort((a, b) => a.position - b.position),
    IN_REVIEW: tasks.filter((t) => t.status === 'IN_REVIEW').sort((a, b) => a.position - b.position),
    DONE: tasks.filter((t) => t.status === 'DONE').sort((a, b) => a.position - b.position),
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {(Object.entries(groupedByStatus) as [TaskStatus, Task[]][]).map(([status, statusTasks]) => (
        <div key={status} className="flex flex-col gap-3">
          <div className="flex items-center gap-2 px-2 py-1.5">
            <h3 className="font-semibold text-sm text-slate-700 dark:text-slate-300">
              {TASK_STATUS_LABELS[status]}
            </h3>
            <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              {statusTasks.length}
            </span>
          </div>

          <div className="space-y-2.5 min-h-96 bg-slate-100/50 dark:bg-slate-800/50 rounded-lg p-3">
            {statusTasks.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-center">
                <p className="text-sm text-slate-400 dark:text-slate-600">No tasks</p>
              </div>
            ) : (
              statusTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              ))
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function TaskCard({
  task,
  onEdit,
  onDelete,
}: {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: number) => void;
}) {
  const dueDate = task.dueDate ? new Date(task.dueDate) : null;
  const isOverdue = dueDate && dueDate < new Date() && task.status !== 'DONE';

  return (
    <div className="card p-3 hover:shadow-card-hover transition-all duration-200 group">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex-1">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-2">
            {task.title}
          </h4>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(task)}
            className="btn-icon p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
          >
            <Edit2 size={14} />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="btn-icon p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {task.description && (
        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 mb-2">
          {task.description}
        </p>
      )}

      <div className="flex items-center gap-2 flex-wrap mb-2">
        {task.priority && (
          <span className={clsx('badge text-xs', TASK_PRIORITY_COLORS[task.priority])}>
            {task.priority}
          </span>
        )}
        {task.assignee && (
          <div className="flex items-center gap-1 px-1.5 py-0.5 rounded text-xs bg-slate-100 dark:bg-slate-800">
            <div className="w-4 h-4 rounded-full bg-brand-500 text-white flex items-center justify-center text-xs font-bold">
              {task.assignee.fullName?.[0] || task.assignee.username[0]}
            </div>
            <span className="text-slate-600 dark:text-slate-400">{task.assignee.username}</span>
          </div>
        )}
      </div>

      {dueDate && (
        <div className={clsx('text-xs py-1 px-1.5 rounded', isOverdue ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' : 'text-slate-500 dark:text-slate-500')}>
          {isOverdue ? '⚠️ Overdue: ' : '📅 '}
          {formatDistanceToNow(dueDate, { addSuffix: true })}
        </div>
      )}

      {task.commentCount > 0 && (
        <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-500 mt-2 pt-2 border-t border-slate-200 dark:border-slate-700">
          <MessageSquare size={12} />
          {task.commentCount} {task.commentCount === 1 ? 'comment' : 'comments'}
        </div>
      )}
    </div>
  );
}
