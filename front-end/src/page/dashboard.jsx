import React, { useState, useMemo } from 'react';
import {
  Users,
  GraduationCap,
  BookOpen,
  TrendingUp,
  Download,
  SlidersHorizontal,
  Eye,
  CheckCircle2,
  Clock,
  XCircle,
} from 'lucide-react';
import PageHeader from '../Component/PageHeader';
import StatCard from '../Component/StatCard';
import StatusBadge from '../Component/StatusBadge';
import Avatar from '../Component/Avatar';
import Pagination from '../Component/Pagination';
import Modal from '../Component/Modal';
import { useApp } from '../Hook/useApp';
import { downloadCsv } from '../Service/exportCsv';

const CHART_SERIES = {
  '7d': [
    { label: 'Mon', rate: 95.4, present: 1188, total: 1245 },
    { label: 'Tue', rate: 93.8, present: 1168, total: 1245 },
    { label: 'Wed', rate: 96.1, present: 1196, total: 1245 },
    { label: 'Thu', rate: 94.2, present: 1173, total: 1245 },
    { label: 'Fri', rate: 91.6, present: 1140, total: 1245 },
    { label: 'Sat', rate: 94.9, present: 684, total: 720 },
    { label: 'Sun', rate: 97.2, present: 418, total: 430 },
  ],
  '30d': [
    { label: 'Wk 1', rate: 92.8, present: 5760, total: 6205 },
    { label: 'Wk 2', rate: 94.1, present: 5840, total: 6205 },
    { label: 'Wk 3', rate: 95.6, present: 5932, total: 6205 },
    { label: 'Wk 4', rate: 94.8, present: 5882, total: 6205 },
  ],
};

const INITIAL_LOGS = [
  {
    name: 'Julian Rivers',
    id: 'STU-882190',
    class: 'CS-402',
    subject: 'Artificial Intelligence',
    status: 'Present',
    time: '08:56 AM',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
  },
  {
    name: 'Maya Sterling',
    id: 'STU-991204',
    class: 'ECON-101',
    subject: 'Microeconomics',
    status: 'Late',
    time: '09:12 AM',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
  },
  {
    name: "Liam O'Connell",
    id: 'STU-775432',
    class: 'MATH-202',
    subject: 'Calculus II',
    status: 'Absent',
    time: '--',
    avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
  },
  {
    name: 'Zane Miller',
    id: 'STU-112345',
    class: 'HIST-300',
    subject: 'Modern World History',
    status: 'Excused',
    time: 'Medical Note',
    avatar: 'https://randomuser.me/api/portraits/men/67.jpg',
  },
  {
    name: 'Chloe Bennett',
    id: 'STU-640921',
    class: 'CS-402',
    subject: 'Artificial Intelligence',
    status: 'Present',
    time: '08:51 AM',
    avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
  },
  {
    name: 'Noah Patel',
    id: 'STU-519082',
    class: 'MATH-202',
    subject: 'Calculus II',
    status: 'Present',
    time: '08:59 AM',
    avatar: 'https://randomuser.me/api/portraits/men/22.jpg',
  },
];

const BREAKDOWN = [
  { label: 'Present', value: 90.2, stroke: '#2563eb', dot: 'bg-blue-600' },
  { label: 'Excused', value: 4.6, stroke: '#f59e0b', dot: 'bg-amber-500' },
  { label: 'Absent', value: 5.2, stroke: '#f43f5e', dot: 'bg-rose-500' },
];

const Dashboard = () => {
  const { showToast } = useApp();
  const [timeframe, setTimeframe] = useState('7d');
  const [selectedClass, setSelectedClass] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState(null);

  const pageSize = 4;
  const chartBars = CHART_SERIES[timeframe];

  const stats = [
    {
      title: 'Total Students',
      value: '12,450',
      badge: '+2.4% vs last mo.',
      badgeTone: 'positive',
      subtitle: 'Active academic enrollment',
      icon: Users,
      color: 'blue',
    },
    {
      title: 'Total Teachers',
      value: '482',
      badge: '8 Departments',
      badgeTone: 'neutral',
      subtitle: '94% on-campus today',
      icon: GraduationCap,
      color: 'amber',
    },
    {
      title: 'Classes Today',
      value: '124',
      badge: '18 Live Now',
      badgeTone: 'neutral',
      subtitle: 'Across 4 campus buildings',
      icon: BookOpen,
      color: 'sky',
    },
    {
      title: 'Attendance Rate',
      value: '94.8%',
      badge: 'TARGET MET',
      badgeTone: 'positive',
      subtitle: 'Above 92.0% institutional goal',
      icon: TrendingUp,
      color: 'emerald',
    },
  ];

  const classOptions = useMemo(() => {
    const classes = Array.from(new Set(INITIAL_LOGS.map((l) => l.class)));
    return ['All', ...classes];
  }, []);

  const filteredLogs = useMemo(() => {
    return INITIAL_LOGS.filter((log) => {
      const matchClass = selectedClass === 'All' || log.class === selectedClass;
      const matchStatus = selectedStatus === 'All' || log.status === selectedStatus;
      return matchClass && matchStatus;
    });
  }, [selectedClass, selectedStatus]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedLogs = filteredLogs.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  // Compute SVG multi-segment donut geometry
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const donutSegments = BREAKDOWN.reduce((acc, item) => {
    const previousOffset =
      acc.length > 0
        ? acc[acc.length - 1].offset + acc[acc.length - 1].length
        : 0;
    const length = (item.value / 100) * circumference;
    acc.push({ ...item, length, offset: previousOffset });
    return acc;
  }, []);

  const handleExport = () => {
    downloadCsv(
      'dashboard-attendance-logs.csv',
      ['Student Name', 'Student ID', 'Class', 'Subject', 'Status', 'Logged Time'],
      filteredLogs.map((l) => [l.name, l.id, l.class, l.subject, l.status, l.time])
    );
    showToast('Exported attendance logs to CSV', 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Overview"
        subtitle="Real-time attendance insights for Academic Year 2024/25"
        badge="Live Sync"
        actions={
          <button
            type="button"
            onClick={handleExport}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold shadow-xs transition-colors"
          >
            <Download className="w-4 h-4" />
            Export Full Report
          </button>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Weekly Attendance Bar Chart */}
        <div className="lg:col-span-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Attendance Trend
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Daily check-in percentage across active cohorts
              </p>
            </div>
            <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setTimeframe('7d')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  timeframe === '7d'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                7 Days
              </button>
              <button
                type="button"
                onClick={() => setTimeframe('30d')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  timeframe === '30d'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                30 Days
              </button>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-end min-h-64">
            <div className="relative h-56 flex items-end justify-around gap-3 pt-6 pb-2 border-b border-slate-200 dark:border-slate-800">
              {/* Background Guide Lines */}
              <div className="absolute inset-x-0 top-6 bottom-2 flex flex-col justify-between pointer-events-none">
                {[100, 75, 50, 25].map((pct) => (
                  <div
                    key={pct}
                    className="border-t border-dashed border-slate-200/80 dark:border-slate-800 relative"
                  >
                    <span className=" -top-2.5 left-0 absolute text-[10px] font-medium text-slate-400 bg-white dark:bg-slate-900 pr-1.5">
                      {pct}%
                    </span>
                  </div>
                ))}
              </div>

              {/* Bars */}
              {chartBars.map((bar) => (
                <div
                  key={bar.label}
                  className="group relative flex-1 max-w-14 h-full flex flex-col items-center justify-end z-10"
                >
                  {/* Hover Tooltip */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none absolute -top-2 whitespace-nowrap bg-slate-900 dark:bg-slate-800 text-white text-[11px] font-medium px-2.5 py-1 rounded-lg shadow-md">
                    {bar.rate}% ({bar.present}/{bar.total})
                  </div>

                  <div className="w-full h-full flex items-end justify-center px-1">
                    <div
                      className="w-full max-w-10 rounded-t-xl bg-gradient-to-t from-blue-600 to-indigo-500 group-hover:from-blue-500 group-hover:to-indigo-400 transition-all duration-300 shadow-xs"
                      style={{ height: `${bar.rate}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-around gap-3 pt-2.5">
              {chartBars.map((bar) => (
                <div
                  key={bar.label}
                  className="flex-1 max-w-14 text-center text-xs font-medium text-slate-500 dark:text-slate-400"
                >
                  <div>{bar.label}</div>
                  <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                    {bar.rate}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Attendance Breakdown Donut */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Attendance Breakdown
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Current semester status distribution
            </p>
          </div>

          <div className="flex justify-center my-6">
            <div className="relative w-48 h-48">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  className="stroke-slate-100 dark:stroke-slate-800"
                  strokeWidth="11"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.label}
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke={seg.stroke}
                    strokeWidth="11"
                    strokeDasharray={`${seg.length} ${circumference}`}
                    strokeDashoffset={-seg.offset}
                    strokeLinecap="butt"
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  94.8%
                </span>
                <span className="text-[11px] font-bold tracking-wider uppercase text-emerald-600 dark:text-emerald-400 mt-0.5">
                  Target Met
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            {BREAKDOWN.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between text-sm"
              >
                <div className="flex items-center gap-2.5">
                  <span className={`w-2.5 h-2.5 rounded-full ${item.dot}`} />
                  <span className="font-medium text-slate-600 dark:text-slate-300">
                    {item.label}
                  </span>
                </div>
                <span className="font-bold text-slate-900 dark:text-white">
                  {item.value}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Attendance Logs Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Recent Attendance Logs
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Latest student check-ins across active classes
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value);
                setCurrentPage(1);
              }}
              className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium focus:outline-none focus:border-blue-500"
            >
              {classOptions.map((cls) => (
                <option key={cls} value={cls}>
                  {cls === 'All' ? 'All Classes' : cls}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              className={`px-3.5 py-2 text-xs sm:text-sm font-medium border rounded-xl flex items-center gap-2 transition-colors ${
                showFilters || selectedStatus !== 'All'
                  ? 'border-blue-300 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Status Filter
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="px-6 py-3 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 mr-1">Status:</span>
            {['All', 'Present', 'Late', 'Absent', 'Excused'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => {
                  setSelectedStatus(status);
                  setCurrentPage(1);
                }}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  selectedStatus === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/50 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="text-left py-3.5 px-6">Student</th>
                <th className="text-left py-3.5 px-6">ID</th>
                <th className="text-left py-3.5 px-6">Class &amp; Subject</th>
                <th className="text-left py-3.5 px-6">Status</th>
                <th className="text-left py-3.5 px-6">Logged Time</th>
                <th className="text-right py-3.5 px-6">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginatedLogs.map((log) => (
                <tr
                  key={log.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3.5 px-6">
                    <div className="flex items-center gap-3">
                      <Avatar src={log.avatar} name={log.name} size="md" />
                      <span className="font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                        {log.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-6 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {log.id}
                  </td>
                  <td className="py-3.5 px-6">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      {log.class}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {log.subject}
                    </div>
                  </td>
                  <td className="py-3.5 px-6">
                    <StatusBadge status={log.status} />
                  </td>
                  <td className="py-3.5 px-6 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {log.time}
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedLog(log)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View
                    </button>
                  </td>
                </tr>
              ))}
              {paginatedLogs.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-10 text-center text-sm text-slate-400"
                  >
                    No logs match the selected filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          summaryText={`Showing ${paginatedLogs.length} of ${filteredLogs.length} records`}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Log Detail Modal */}
      <Modal
        open={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        title="Attendance Record Details"
        subtitle={selectedLog ? `Record ID: ${selectedLog.id}` : ''}
        size="sm"
        footer={
          <button
            type="button"
            onClick={() => setSelectedLog(null)}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
          >
            Close
          </button>
        }
      >
        {selectedLog && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <Avatar src={selectedLog.avatar} name={selectedLog.name} size="lg" />
              <div>
                <div className="font-bold text-slate-900 dark:text-white">
                  {selectedLog.name}
                </div>
                <div className="text-xs font-mono text-slate-500">
                  {selectedLog.id}
                </div>
              </div>
              <div className="ml-auto">
                <StatusBadge status={selectedLog.status} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-400">Class Code</div>
                <div className="font-semibold mt-0.5">{selectedLog.class}</div>
              </div>
              <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <div className="text-xs text-slate-400">Check-in Time</div>
                <div className="font-semibold mt-0.5">{selectedLog.time}</div>
              </div>
              <div className="col-span-2 p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center gap-2.5">
                {selectedLog.status === 'Present' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                ) : selectedLog.status === 'Absent' ? (
                  <XCircle className="w-4 h-4 text-rose-500" />
                ) : (
                  <Clock className="w-4 h-4 text-amber-500" />
                )}
                <div>
                  <div className="text-xs text-slate-400">Subject</div>
                  <div className="font-semibold">{selectedLog.subject}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Dashboard;
