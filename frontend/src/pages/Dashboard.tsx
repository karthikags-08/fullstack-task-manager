// src/pages/Dashboard.tsx
import { useEffect, useState } from 'react';
import { useTasks } from '../hooks/useTasks';
import { Task } from '../types/task';
import { BarChart3, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { stats, tasks, isLoading } = useTasks();

  const StatCard = ({ icon: Icon, label, value, color }: {
    icon: typeof AlertCircle;
    label: string;
    value: number;
    color: string;
  }) => (
    <div className="card p-4 flex items-start gap-4">
      <div className={`p-2.5 rounded-lg ${color}`}>
        <Icon size={20} className="text-white" />
      </div>
      <div>
        <p className="text-sm font-medium text-slate-600 dark:text-slate-400">{label}</p>
        <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{value}</p>
      </div>
    </div>
  );

  const completionRate = stats
    ? Math.round((stats.done / (stats.todo + stats.inProgress + stats.inReview + stats.done)) * 100) || 0
    : 0;

  const overallTasks = stats
    ? stats.todo + stats.inProgress + stats.inReview + stats.done
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">Welcome back! Here's your task overview</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card p-4 skeleton h-24" />
          ))}
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              icon={Clock}
              label="To Do"
              value={stats?.todo || 0}
              color="bg-blue-500"
            />
            <StatCard
              icon={BarChart3}
              label="In Progress"
              value={stats?.inProgress || 0}
              color="bg-amber-500"
            />
            <StatCard
              icon={AlertCircle}
              label="In Review"
              value={stats?.inReview || 0}
              color="bg-purple-500"
            />
            <StatCard
              icon={CheckCircle2}
              label="Completed"
              value={stats?.done || 0}
              color="bg-green-500"
            />
          </div>

          {/* Progress Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Overall Progress */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                Overall Progress
              </h3>
              <div className="flex items-end gap-4">
                <div className="flex-1">
                  <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-brand-500 to-brand-600 transition-all duration-500"
                      style={{ width: `${completionRate}%` }}
                    />
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                    {stats?.done || 0} of {overallTasks} tasks completed
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-brand-600">{completionRate}%</p>
                  <p className="text-xs text-slate-500 dark:text-slate-500">Complete</p>
                </div>
              </div>
            </div>

            {/* Overdue Tasks */}
            <div className="card p-6">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
                ⚠️ Overdue Tasks
              </h3>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-4xl font-bold text-red-600">{stats?.overdue || 0}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">
                    Tasks need attention
                  </p>
                </div>
                <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <AlertCircle size={32} className="text-red-600 dark:text-red-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="card p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
              Recent Tasks
            </h3>
            {tasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <BarChart3 size={40} className="text-slate-300 dark:text-slate-600 mb-3" />
                <p className="text-slate-600 dark:text-slate-400">No tasks yet</p>
                <p className="text-sm text-slate-500 dark:text-slate-500 mt-1">
                  Create your first task to get started
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {tasks.slice(0, 5).map((task: Task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="w-2 h-2 rounded-full bg-brand-500" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                        {task.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-500">
                        {task.status.replace('_', ' ')}
                      </p>
                    </div>
                    {task.priority && (
                      <span className="text-xs font-medium px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {task.priority}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
