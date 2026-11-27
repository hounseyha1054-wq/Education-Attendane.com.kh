import React, { useState } from 'react';
import {
  Printer,
  FileSpreadsheet,
  Download,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Clock,
  FileCheck2,
} from 'lucide-react';
import PageHeader from '../Component/PageHeader';
import StatCard from '../Component/StatCard';
import { useApp } from '../Hook/useApp';
import { downloadCsv } from '../Service/exportCsv';

const WEEKLY_DATASETS = {
  current: [
    { day: 'Mon', rate: 95, present: 1840 },
    { day: 'Tue', rate: 93, present: 1790 },
    { day: 'Wed', rate: 97, present: 1885 },
    { day: 'Thu', rate: 94, present: 1810 },
    { day: 'Fri', rate: 91, present: 1755 },
    { day: 'Sat', rate: 89, present: 910 },
    { day: 'Sun', rate: 92, present: 620 },
  ],
  previous: [
    { day: 'Mon', rate: 91, present: 1760 },
    { day: 'Tue', rate: 90, present: 1745 },
    { day: 'Wed', rate: 94, present: 1820 },
    { day: 'Thu', rate: 92, present: 1770 },
    { day: 'Fri', rate: 88, present: 1690 },
    { day: 'Sat', rate: 86, present: 880 },
    { day: 'Sun', rate: 90, present: 605 },
  ],
};

const DEPARTMENT_RANKINGS = [
  { name: 'Computer Science', rate: 98.5 },
  { name: 'Medicine', rate: 96.7 },
  { name: 'Business School', rate: 92.1 },
  { name: 'Engineering', rate: 89.4 },
  { name: 'Law Faculty', rate: 85.0 },
];

const Reports = () => {
  const { showToast } = useApp();
  const [period, setPeriod] = useState('current');
  const bars = WEEKLY_DATASETS[period];

  const handlePrint = () => {
    window.print();
  };

  const handleExportCsv = () => {
    downloadCsv(
      'department-attendance-report.csv',
      ['Department', 'Attendance Rate (%)'],
      DEPARTMENT_RANKINGS.map((d) => [d.name, `${d.rate}%`])
    );
    showToast('Exported departmental report CSV', 'success');
  };

  const handleExportFull = () => {
    downloadCsv(
      'weekly-attendance-summary.csv',
      ['Day', 'Attendance Rate (%)', 'Present Count'],
      bars.map((b) => [b.day, `${b.rate}%`, b.present])
    );
    showToast('Exported weekly analytics report', 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Real-time attendance performance metrics and departmental analysis."
        actions={
          <>
            <button
              type="button"
              onClick={handlePrint}
              className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-medium transition-colors"
            >
              <Printer className="w-4 h-4" />
              Print Report
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-medium transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={handleExportFull}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold shadow-xs transition-colors"
            >
              <Download className="w-4 h-4" />
              Export Summary
            </button>
          </>
        }
      />

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
        <StatCard
          title="Attendance Rate"
          value="94.2%"
          badge="+2.1% vs last mo"
          badgeTone="positive"
          icon={TrendingUp}
          color="blue"
        />
        <StatCard
          title="Total Present"
          value="12,408"
          subtitle="Verified check-ins"
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          title="Total Absent"
          value="412"
          badge="3.1%"
          badgeTone="negative"
          icon={XCircle}
          color="rose"
        />
        <StatCard
          title="Total Late"
          value="203"
          subtitle="After 15m grace"
          icon={Clock}
          color="amber"
        />
        <StatCard
          title="Total Excused"
          value="114"
          subtitle="Approved notes"
          icon={FileCheck2}
          color="sky"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Attendance Overview Chart */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Attendance Overview
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Daily institutional attendance rate (%)
              </p>
            </div>

            <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setPeriod('current')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  period === 'current'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                This Week
              </button>
              <button
                type="button"
                onClick={() => setPeriod('previous')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                  period === 'previous'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Last Week
              </button>
            </div>
          </div>

          <div className="relative h-64 flex items-end justify-around gap-3 pt-6 pb-2 border-b border-slate-200 dark:border-slate-800">
            <div className="absolute inset-x-0 top-6 bottom-2 flex flex-col justify-between pointer-events-none">
              {[100, 75, 50, 25].map((pct) => (
                <div
                  key={pct}
                  className="border-t border-dashed border-slate-200/80 dark:border-slate-800 relative"
                >
                  <span className="-top-2.5 left-0 absolute text-[10px] font-medium text-slate-400 bg-white dark:bg-slate-900 pr-1.5">
                    {pct}%
                  </span>
                </div>
              ))}
            </div>

            {bars.map((item) => (
              <div
                key={item.day}
                className="group relative flex-1 max-w-14 h-full flex flex-col items-center justify-end z-10"
              >
                <div className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none absolute -top-2 whitespace-nowrap bg-slate-900 dark:bg-slate-800 text-white text-[11px] font-medium px-2.5 py-1 rounded-lg shadow-md">
                  {item.rate}% • {item.present} present
                </div>
                <div className="w-full h-full flex items-end justify-center px-1">
                  <div
                    className="w-full max-w-10 bg-gradient-to-t from-blue-600 to-sky-400 group-hover:from-blue-500 group-hover:to-sky-300 rounded-t-xl transition-all duration-300"
                    style={{ height: `${item.rate}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-around gap-3 pt-3">
            {bars.map((item) => (
              <div key={item.day} className="flex-1 max-w-14 text-center">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.day}
                </div>
                <div className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  {item.rate}%
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Department Rankings */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-6">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Department Rankings
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
            Sorted by highest average attendance
          </p>

          <div className="space-y-5">
            {DEPARTMENT_RANKINGS.map((dept) => {
              const barColor =
                dept.rate >= 95
                  ? 'bg-emerald-500'
                  : dept.rate >= 90
                    ? 'bg-blue-600'
                    : 'bg-amber-500';

              return (
                <div key={dept.name}>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium text-slate-700 dark:text-slate-200">
                      {dept.name}
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {dept.rate}%
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${barColor} rounded-full transition-all duration-300`}
                      style={{ width: `${dept.rate}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
