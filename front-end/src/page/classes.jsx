import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Users, Clock, ArrowRight, BookOpen, Building2 } from 'lucide-react';
import PageHeader from '../Component/PageHeader';
import Modal from '../Component/Modal';
import Avatar from '../Component/Avatar';
import StatusBadge from '../Component/StatusBadge';
import { useApp } from '../Hook/useApp';

const INITIAL_CLASSES = [
  {
    id: 'CLS-CS3B',
    year: 'YEAR 3',
    name: 'Computer Science B',
    faculty: 'Faculty of Engineering',
    advisor: 'Dr. Sarah Jenkins',
    students: 42,
    capacity: 50,
    roster: [
      { id: 'ST-2023-001', name: 'Alex Thompson', status: 'Active' },
      { id: 'ST-2023-145', name: 'Nora Al-Mansoor', status: 'Active' },
      { id: 'ST-2023-188', name: 'Ethan Morales', status: 'Active' },
    ],
  },
  {
    id: 'CLS-BA1A',
    year: 'YEAR 1',
    name: 'Business Admin A',
    faculty: 'School of Management',
    advisor: 'Dr. Janet Yellen',
    students: 58,
    capacity: 60,
    roster: [
      { id: 'ST-2023-089', name: 'Maria Garcia', status: 'Active' },
      { id: 'ST-2023-204', name: 'Olivia Grant', status: 'Active' },
    ],
  },
  {
    id: 'CLS-AR4',
    year: 'YEAR 4',
    name: 'Advanced Robotics',
    faculty: 'Applied Sciences',
    advisor: 'Prof. Michael Chen',
    students: 24,
    capacity: 35,
    roster: [
      { id: 'ST-2023-042', name: 'David Chen', status: 'On Leave' },
      { id: 'ST-2023-310', name: 'Lucas Meyer', status: 'Active' },
    ],
  },
];

const CURRICULUM = [
  {
    code: 'CS-402',
    name: 'Data Structures & Algorithms',
    instructor: 'Prof. Alan Turing',
    time: 'Mon, Wed • 10:00 AM',
    credits: 4,
  },
  {
    code: 'ECO-101',
    name: 'Macroeconomics Principles',
    instructor: 'Dr. Janet Yellen',
    time: 'Tue, Thu • 01:00 PM',
    credits: 3,
  },
  {
    code: 'DES-205',
    name: 'Interaction Design Systems',
    instructor: 'Marcus Miller',
    time: 'Friday • 09:00 AM',
    credits: 3,
  },
];

const Classes = () => {
  const { showToast } = useApp();
  const [classes, setClasses] = useState(INITIAL_CLASSES);
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [form, setForm] = useState({
    year: 'YEAR 2',
    name: '',
    faculty: 'Faculty of Engineering',
    advisor: '',
    students: 30,
    capacity: 45,
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast('Please provide a class cohort name', 'error');
      return;
    }

    const newClass = {
      id: `CLS-${Date.now().toString().slice(-4)}`,
      ...form,
      students: Number(form.students) || 0,
      capacity: Math.max(1, Number(form.capacity) || 40),
      advisor: form.advisor.trim() || 'TBA',
      roster: [],
    };
    setClasses((prev) => [newClass, ...prev]);
    setCreateOpen(false);
    setForm({
      year: 'YEAR 2',
      name: '',
      faculty: 'Faculty of Engineering',
      advisor: '',
      students: 30,
      capacity: 45,
    });
    showToast(`Created class "${newClass.name}"`, 'success');
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Class Management"
        subtitle="Manage academic cohorts, faculty assignments, and enrollment capacities."
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            Create Class
          </button>
        }
      />

      {/* Class Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {classes.map((cls) => {
          const pct = Math.min(100, Math.round((cls.students / cls.capacity) * 100));
          const barColor =
            pct >= 90 ? 'bg-amber-500' : 'bg-blue-600';

          return (
            <div
              key={cls.id}
              className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 shadow-xs hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800 px-2.5 py-1 rounded-lg text-xs font-bold tracking-wide">
                    {cls.year}
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    {cls.id}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-4">
                  {cls.name}
                </h3>
                <div className="flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 mt-1">
                  <Building2 className="w-4 h-4 shrink-0" />
                  <span>{cls.faculty}</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                  Advisor:{' '}
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {cls.advisor}
                  </span>
                </p>

                <div className="mt-6">
                  <div className="flex justify-between text-xs font-medium mb-2">
                    <span className="text-slate-500 dark:text-slate-400">
                      Enrollment Capacity
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {cls.students} / {cls.capacity} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${barColor} rounded-full transition-all duration-300`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedClass(cls)}
                className="mt-6 w-full border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-100/70 dark:hover:bg-blue-950/60 flex items-center justify-center gap-2 transition-colors"
              >
                <Users className="w-4 h-4" />
                View Students
              </button>
            </div>
          );
        })}
      </div>

      {/* Subject Curriculum Overview */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Core Subject Curriculum
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Active courses linked to current cohorts
            </p>
          </div>
          <Link
            to="/subjects"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Manage All Subjects
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {CURRICULUM.map((sub) => (
            <div
              key={sub.code}
              className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-sm text-blue-600 dark:text-blue-400 inline-flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" />
                  {sub.code}
                </span>
                <span className="text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800 px-2.5 py-0.5 rounded-full">
                  {sub.credits} CREDITS
                </span>
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white mt-3">
                {sub.name}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-3">
                {sub.instructor}
              </p>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                <Clock className="w-3.5 h-3.5" />
                <span>{sub.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Class Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create New Class Cohort"
        subtitle="Configure cohort year, department, and capacity"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Class Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Software Engineering A"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Academic Year
              </label>
              <select
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              >
                <option>YEAR 1</option>
                <option>YEAR 2</option>
                <option>YEAR 3</option>
                <option>YEAR 4</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Faculty / School
              </label>
              <input
                type="text"
                value={form.faculty}
                onChange={(e) => setForm({ ...form, faculty: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Current Students
              </label>
              <input
                type="number"
                min="0"
                value={form.students}
                onChange={(e) => setForm({ ...form, students: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Max Capacity
              </label>
              <input
                type="number"
                min="1"
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Faculty Advisor
              </label>
              <input
                type="text"
                value={form.advisor}
                onChange={(e) => setForm({ ...form, advisor: e.target.value })}
                placeholder="e.g. Dr. Elena Vance"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white"
            >
              Create Class
            </button>
          </div>
        </form>
      </Modal>

      {/* View Students Modal */}
      <Modal
        open={Boolean(selectedClass)}
        onClose={() => setSelectedClass(null)}
        title={selectedClass ? `${selectedClass.name} — Roster` : ''}
        subtitle={
          selectedClass
            ? `${selectedClass.faculty} • ${selectedClass.students} enrolled`
            : ''
        }
        footer={
          <button
            type="button"
            onClick={() => setSelectedClass(null)}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
          >
            Done
          </button>
        }
      >
        {selectedClass && (
          <div className="space-y-3">
            {selectedClass.roster.length > 0 ? (
              selectedClass.roster.map((stu) => (
                <div
                  key={stu.id}
                  className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40"
                >
                  <div className="flex items-center gap-3">
                    <Avatar name={stu.name} size="md" />
                    <div>
                      <div className="font-semibold text-sm text-slate-900 dark:text-white">
                        {stu.name}
                      </div>
                      <div className="text-xs font-mono text-slate-500">
                        {stu.id}
                      </div>
                    </div>
                  </div>
                  <StatusBadge status={stu.status} />
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500 text-center py-6">
                No individual student previews yet for this new cohort.
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Classes;
