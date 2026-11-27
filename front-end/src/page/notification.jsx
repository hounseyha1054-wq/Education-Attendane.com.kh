import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  AlertTriangle,
  Info,
  UserPlus,
  Download,
  Calendar,
  CheckCheck,
  RotateCcw,
} from 'lucide-react';
import PageHeader from '../Component/PageHeader';
import { useApp } from '../Hook/useApp';

const INITIAL_NOTIFICATIONS = [
  {
    id: 1,
    category: 'Attendance Alerts',
    title: 'Critical Attendance Alert',
    message:
      "Class CS-202 has an overall attendance drop of 15% this week compared to last month's average. Immediate review is recommended.",
    time: '2 hours ago',
    icon: AlertTriangle,
    iconColor: 'text-rose-600 dark:text-rose-400',
    bgColor: 'bg-rose-50 dark:bg-rose-950/60',
    unread: true,
    primaryLabel: 'Review Attendance',
    targetRoute: '/attendance',
  },
  {
    id: 2,
    category: 'Academic Updates',
    title: 'Schedule Update: Midterm Exams',
    message:
      'Midterm examination schedule has been released for the Engineering Department. Please notify all department heads and students.',
    time: '4 hours ago',
    icon: Info,
    iconColor: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-50 dark:bg-blue-950/60',
    unread: true,
    primaryLabel: 'Open Calendar',
    targetRoute: '/schedule',
  },
  {
    id: 3,
    category: 'Teacher Announcements',
    title: 'New Teacher Onboarding',
    message:
      'Dr. Robert Chen has joined the Computer Science faculty as an Associate Professor. His orientation is scheduled for Monday at 9:00 AM.',
    time: 'Yesterday',
    icon: UserPlus,
    iconColor: 'text-amber-600 dark:text-amber-400',
    bgColor: 'bg-amber-50 dark:bg-amber-950/60',
    unread: true,
    primaryLabel: 'View Directory',
    targetRoute: '/teachers',
  },
  {
    id: 4,
    category: 'Academic Updates',
    title: 'Monthly Attendance Reports Ready',
    message:
      'Monthly attendance reports are now available for export. All departmental summaries have been generated successfully.',
    time: '2 days ago',
    icon: Download,
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    bgColor: 'bg-emerald-50 dark:bg-emerald-950/60',
    unread: true,
    primaryLabel: 'Open Reports',
    targetRoute: '/reports',
  },
  {
    id: 5,
    category: 'System Notifications',
    title: 'Scheduled System Maintenance',
    message:
      'EduManage portal will perform routine database optimization on Sunday between 02:00 AM and 04:00 AM UTC.',
    time: '5 days ago',
    icon: Calendar,
    iconColor: 'text-slate-600 dark:text-slate-300',
    bgColor: 'bg-slate-100 dark:bg-slate-800',
    unread: false,
    primaryLabel: null,
    targetRoute: null,
  },
];

const TABS = [
  'All',
  'Attendance Alerts',
  'Academic Updates',
  'Teacher Announcements',
  'System Notifications',
];

const Notifications = () => {
  const navigate = useNavigate();
  const { setUnreadNotifications, showToast } = useApp();
  const [activeTab, setActiveTab] = useState('All');
  const [items, setItems] = useState(INITIAL_NOTIFICATIONS);

  const unreadCount = useMemo(
    () => items.filter((item) => item.unread).length,
    [items]
  );

  useEffect(() => {
    setUnreadNotifications(unreadCount);
  }, [unreadCount, setUnreadNotifications]);

  const filtered = useMemo(() => {
    if (activeTab === 'All') return items;
    return items.filter((item) => item.category === activeTab);
  }, [items, activeTab]);

  const markAllRead = () => {
    setItems((prev) => prev.map((item) => ({ ...item, unread: false })));
    showToast('All notifications marked as read', 'info');
  };

  const dismissItem = (id) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    showToast('Notification dismissed', 'info');
  };

  const handlePrimaryAction = (item) => {
    setItems((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
    );
    if (item.targetRoute) {
      navigate(item.targetRoute);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications Center"
        subtitle="Stay updated with recent activities, attendance alerts, and academic announcements."
        badge={unreadCount > 0 ? `${unreadCount} Unread` : 'All Caught Up'}
        actions={
          <button
            type="button"
            onClick={markAllRead}
            disabled={unreadCount === 0}
            className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-medium transition-colors"
          >
            <CheckCheck className="w-4 h-4 text-blue-600" />
            Mark all as read
          </button>
        }
      />

      {/* Category Filter Tabs */}
      <div className="flex gap-2 flex-wrap border-b border-slate-200 dark:border-slate-800 pb-4">
        {TABS.map((tab) => {
          const count =
            tab === 'All'
              ? items.length
              : items.filter((i) => i.category === tab).length;

          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-all ${
                activeTab === tab
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <span>{tab}</span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[11px] font-bold ${
                  activeTab === tab
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Notifications Feed */}
      <div className="space-y-4">
        {filtered.map((notif) => {
          const Icon = notif.icon;
          return (
            <div
              key={notif.id}
              className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 sm:p-6 shadow-xs transition-all ${
                notif.unread
                  ? 'border-blue-200 dark:border-blue-900/70 ring-1 ring-blue-100/70 dark:ring-blue-950/60'
                  : 'border-slate-200/80 dark:border-slate-800'
              }`}
            >
              <div className="flex flex-col sm:flex-row gap-4">
                <div
                  className={`${notif.bgColor} w-11 h-11 rounded-xl flex items-center justify-center shrink-0`}
                >
                  <Icon className={`w-5 h-5 ${notif.iconColor}`} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {notif.unread && (
                        <span
                          className="w-2 h-2 rounded-full bg-blue-600 shrink-0"
                          title="Unread"
                        />
                      )}
                      <h3 className="font-bold text-base text-slate-900 dark:text-white">
                        {notif.title}
                      </h3>
                    </div>
                    <span className="text-xs font-medium text-slate-400 whitespace-nowrap">
                      {notif.time}
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                    {notif.message}
                  </p>

                  <div className="flex flex-wrap items-center gap-2.5 mt-4">
                    {notif.primaryLabel && (
                      <button
                        type="button"
                        onClick={() => handlePrimaryAction(notif)}
                        className="px-4 py-2 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                      >
                        {notif.primaryLabel}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => dismissItem(notif.id)}
                      className="px-4 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      {notif.primaryLabel ? 'Dismiss' : 'Archive'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl py-16 px-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center mb-3">
            <Bell className="w-6 h-6" />
          </div>
          <h3 className="font-semibold text-slate-800 dark:text-slate-100">
            No notifications in this category
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            You are all caught up here.
          </p>
          {items.length === 0 && (
            <button
              type="button"
              onClick={() => setItems(INITIAL_NOTIFICATIONS)}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Restore Sample Notifications
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default Notifications;
