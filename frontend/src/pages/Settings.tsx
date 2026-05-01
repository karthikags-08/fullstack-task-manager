// src/pages/Settings.tsx
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { User, Lock, Bell, Palette } from 'lucide-react';

interface SettingsTab {
  id: 'profile' | 'security' | 'notifications' | 'appearance';
  name: string;
  icon: typeof User;
}

const tabs: SettingsTab[] = [
  { id: 'profile', name: 'Profile', icon: User },
  { id: 'security', name: 'Security', icon: Lock },
  { id: 'notifications', name: 'Notifications', icon: Bell },
  { id: 'appearance', name: 'Appearance', icon: Palette },
];

export default function Settings() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<SettingsTab['id']>('profile');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Settings</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">Manage your account and preferences</p>
      </div>

      {/* Settings Container */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Navigation */}
        <div className="lg:col-span-1">
          <div className="card overflow-hidden">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 border-l-2 transition-colors text-left ${
                    isActive
                      ? 'border-l-brand-600 bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400'
                      : 'border-l-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <Icon size={18} />
                  <span className="font-medium">{tab.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {activeTab === 'profile' && <ProfileSettings user={user} />}
          {activeTab === 'security' && <SecuritySettings />}
          {activeTab === 'notifications' && <NotificationSettings />}
          {activeTab === 'appearance' && <AppearanceSettings />}
        </div>
      </div>
    </div>
  );
}

function ProfileSettings({ user }: { user: any }) {
  return (
    <div className="card p-6 space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Profile Information</h3>
        <div className="space-y-4">
          <div>
            <label className="label">Username</label>
            <input type="text" value={user?.username || ''} readOnly className="input bg-slate-50 dark:bg-slate-800/50 cursor-not-allowed" />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" value={user?.email || ''} readOnly className="input bg-slate-50 dark:bg-slate-800/50 cursor-not-allowed" />
          </div>
          <div>
            <label className="label">Full Name</label>
            <input type="text" defaultValue={user?.fullName || ''} className="input" placeholder="Your full name" />
          </div>
          <button className="btn btn-primary mt-2">Save Changes</button>
        </div>
      </div>
    </div>
  );
}

function SecuritySettings() {
  return (
    <div className="card p-6 space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Change Password</h3>
        <div className="space-y-4">
          <div>
            <label className="label">Current Password</label>
            <input type="password" className="input" placeholder="Enter current password" />
          </div>
          <div>
            <label className="label">New Password</label>
            <input type="password" className="input" placeholder="Enter new password" />
          </div>
          <div>
            <label className="label">Confirm New Password</label>
            <input type="password" className="input" placeholder="Confirm new password" />
          </div>
          <button className="btn btn-primary mt-2">Update Password</button>
        </div>
      </div>

      <div className="pt-6 border-t border-slate-200 dark:border-slate-700">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Sessions</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">Manage your active sessions</p>
        <button className="btn btn-secondary">Sign Out All Sessions</button>
      </div>
    </div>
  );
}

function NotificationSettings() {
  const [notifications, setNotifications] = useState({
    taskCreated: true,
    taskUpdated: true,
    taskCompleted: true,
    taskAssigned: true,
    comments: true,
    email: false,
  });

  return (
    <div className="card p-6 space-y-4">
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Notification Preferences</h3>
      {Object.entries(notifications).map(([key, value]) => (
        <label key={key} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors">
          <input
            type="checkbox"
            checked={value}
            onChange={(e) => setNotifications({ ...notifications, [key]: e.target.checked })}
            className="w-4 h-4 rounded accent-brand-600"
          />
          <span className="text-sm font-medium text-slate-700 dark:text-slate-300 capitalize">
            {key.replace(/([A-Z])/g, ' $1').trim()}
          </span>
        </label>
      ))}
      <button className="btn btn-primary mt-4">Save Preferences</button>
    </div>
  );
}

function AppearanceSettings() {
  return (
    <div className="card p-6 space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Theme</h3>
        <div className="grid grid-cols-3 gap-3">
          {['light', 'dark', 'auto'].map((theme) => (
            <label key={theme} className="flex items-center gap-2 p-3 border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer hover:border-brand-500 transition-colors">
              <input type="radio" name="theme" value={theme} defaultChecked={theme === 'auto'} className="accent-brand-600" />
              <span className="capitalize text-sm font-medium">{theme}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
