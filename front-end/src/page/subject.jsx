import React, { useState, useMemo } from 'react';
import { Plus, Search, Clock, MapPin, ArrowRight } from 'lucide-react';
import PageHeader from '../Component/PageHeader';
import StatusBadge from '../Component/StatusBadge';
import Avatar from '../Component/Avatar';
import Modal from '../Component/Modal';
import Pagination from '../Component/Pagination';
import { useApp } from '../Hook/useApp';

const INITIAL_SUBJECTS = [
  {
    code: 'CS-402',
    name: 'Data Structures & Algorithms',
    department: 'Computer Science',
    credits: 4,
    room: 'Lab-302',
    schedule: 'Mon, Wed | 10:00 AM - 11:30 AM',
    instructor: 'Dr. Robert Chen',
    role: 'LEAD INSTRUCTOR',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    status: 'Active',
  },
  {
    code: 'CS-405',
    name: 'Operating Systems',
    department: 'Computer Science',
    credits: 3,
    room: 'Room-104',
    schedule: 'Tue, Thu | 02:00 PM - 03:30 PM',
    instructor: 'Sarah Jenkins, PhD',
    role: 'LEAD INSTRUCTOR',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    status: 'Pending Review',
  },
  {
    code: 'MAT-202',
    name: 'Advanced Calculus',
    department: 'Mathematics',
    credits: 4,
    room: 'Hall-B',
    schedule: 'Fri | 09:00 AM - 12:00 PM',
    instructor: 'Prof. Alan Turing',
    role: 'LEAD INSTRUCTOR',
    avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
    status: 'Active',
  },
  {
    code: 'SWE-101',
    name: 'Web Development Fundamentals',
    department: 'Engineering',
    credits: 3,
    room: 'Studio-A',
    schedule: 'Mon, Wed | 03:00 PM - 04:30 PM',
    instructor: 'Emma Richardson',
    role: 'LEAD INSTRUCTOR',
    avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
    status: 'Active',
  },
  {
    code: 'MAT-101',
    name: 'Discrete Mathematics',
    department: 'Mathematics',
    credits: 3,
    room: 'Room-201',
    schedule: 'Tue, Thu | 08:30 AM - 10:00 AM',
    instructor: 'Dr. Sanjay Gupta',
    role: 'LEAD INSTRUCTOR',
    avatar: 'https://randomuser.me/api/portraits/men/67.jpg',
    status: 'Active',
  },
  {
    code: 'ETH-300',
    name: 'Ethics in Artificial Intelligence',
    department: 'Computer Science',
    credits: 2,
    room: 'Seminar-3',
    schedule: 'Wed | 01:00 PM - 03:00 PM',
    instructor: 'Dr. Helena Vance',
    role: 'LEAD INSTRUCTOR',
    avatar: 'https://randomuser.me/api/portraits/women/55.jpg',
    status: 'Pending Review',
  },
];

const DEPARTMENTS = [
  'All Departments',
  'Computer Science',
  'Engineering',
  'Mathematics',
];

const Subjects = () => {
  const { showToast } = useApp();
  const [subjects, setSubjects] = useState(INITIAL_SUBJECTS);
  const [search, setSearch] = useState('');
  const [activeDept, setActiveDept] = useState('All Departments');
  const [currentPage, setCurrentPage] = useState(1);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [manageSubject, setManageSubject] = useState(null);
  const [form, setForm] = useState({
    code: '',
    name: '',
    department: 'Computer Science',
    credits: 3,
    room: 'Room-101',
    schedule: 'Mon, Wed | 10:00 AM - 11:30 AM',
    instructor: '',
    status: 'Active',
  });

  const pageSize = 6;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return subjects.filter((sub) => {
      const matchDept =
        activeDept === 'All Departments' || sub.department === activeDept;
      const matchSearch =
        !q ||
        sub.code.toLowerCase().includes(q) ||
        sub.name.toLowerCase().includes(q) ||
        sub.instructor.toLowerCase().includes(q);
      return matchDept && matchSearch;
    });
  }, [subjects, activeDept, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const visibleSubjects = filtered.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const handleAddSubject = (e) => {
    e.preventDefault();
    if (!form.code.trim() || !form.name.trim() || !form.instructor.trim()) {
      showToast('Please enter course code, title, and instructor', 'error');
      return;
    }

    const newSub = {
      ...form,
      code: form.code.trim().toUpperCase(),
      credits: Number(form.credits) || 3,
      role: 'LEAD INSTRUCTOR',
      avatar: '',
    };
    setSubjects((prev) => [newSub, ...prev]);
    setAddModalOpen(false);
    setForm({
      code: '',
      name: '',
      department: 'Computer Science',
      credits: 3,
      room: 'Room-101',
      schedule: 'Mon, Wed | 10:00 AM - 11:30 AM',
      instructor: '',
      status: 'Active',
    });
    showToast(`Added subject ${newSub.code}`, 'success');
  };

  const handleToggleStatus = (code) => {
    setSubjects((prev) =>
      prev.map((sub) =>
        sub.code === code
          ? {
              ...sub,
              status: sub.status === 'Active' ? 'Pending Review' : 'Active',
            }
          : sub
      )
    );
    setManageSubject((prev) =>
      prev
        ? {
            ...prev,
            status: prev.status === 'Active' ? 'Pending Review' : 'Active',
          }
        : null
    );
    showToast(`Updated status for ${code}`, 'info');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Subject Management"
        subtitle="Browse curriculum courses, credit hours, rooms, and lead instructors."
        actions={
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add New Subject
          </button>
        }
      />

      {/* Search & Department Pills */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Search subjects, codes, or instructors..."
            className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xl focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept}
              type="button"
              onClick={() => {
                setActiveDept(dept);
                setCurrentPage(1);
              }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                activeDept === dept
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {dept}
            </button>
          ))}
        </div>
      </div>

      {/* Subjects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {visibleSubjects.map((subject) => (
          <div
            key={subject.code}
            className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 shadow-xs hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all flex flex-col justify-between group"
          >
            <div>
              <div className="flex justify-between items-start gap-2">
                <div>
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
                    {subject.code}
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mt-3 leading-snug">
                    {subject.name}
                  </h3>
                </div>
                <StatusBadge status={subject.status} />
              </div>

              <div className="grid grid-cols-2 gap-3 mt-5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs">
                <div>
                  <div className="text-slate-400 uppercase font-semibold tracking-wider text-[10px]">
                    Credits
                  </div>
                  <div className="font-bold text-sm text-slate-800 dark:text-slate-100 mt-0.5">
                    {subject.credits} Units
                  </div>
                </div>
                <div>
                  <div className="text-slate-400 uppercase font-semibold tracking-wider text-[10px]">
                    Location
                  </div>
                  <div className="font-bold text-sm text-slate-800 dark:text-slate-100 mt-0.5 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {subject.room}
                  </div>
                </div>
              </div>

              <div className="mt-4 text-xs flex items-center gap-2 text-slate-500 dark:text-slate-400">
                <Clock className="w-4 h-4 text-blue-500 shrink-0" />
                <span>{subject.schedule}</span>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar src={subject.avatar} name={subject.instructor} size="md" />
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-slate-800 dark:text-slate-100 truncate">
                    {subject.instructor}
                  </div>
                  <div className="text-[10px] font-semibold tracking-wider text-slate-400">
                    {subject.role}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setManageSubject(subject)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 shrink-0"
              >
                Manage
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {visibleSubjects.length === 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl py-12 text-center text-sm text-slate-400">
          No subjects match your current search or department filter.
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden">
        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          summaryText={`Showing ${visibleSubjects.length} of ${filtered.length} subjects`}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Add Subject Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add New Subject"
        subtitle="Create a curriculum entry and assign an instructor"
      >
        <form onSubmit={handleAddSubject} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Subject Code
              </label>
              <input
                type="text"
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="e.g. CS-410"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Department
              </label>
              <select
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              >
                <option>Computer Science</option>
                <option>Engineering</option>
                <option>Mathematics</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Subject Title
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Distributed Cloud Systems"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Lead Instructor
              </label>
              <input
                type="text"
                value={form.instructor}
                onChange={(e) => setForm({ ...form, instructor: e.target.value })}
                placeholder="e.g. Dr. Maya Lin"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Room &amp; Credits
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.room}
                  onChange={(e) => setForm({ ...form, room: e.target.value })}
                  className="flex-1 px-3 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
                />
                <input
                  type="number"
                  min="1"
                  max="6"
                  value={form.credits}
                  onChange={(e) => setForm({ ...form, credits: e.target.value })}
                  className="w-16 px-2.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl text-center focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Schedule Slot
              </label>
              <input
                type="text"
                value={form.schedule}
                onChange={(e) => setForm({ ...form, schedule: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="px-4 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white"
            >
              Save Subject
            </button>
          </div>
        </form>
      </Modal>

      {/* Manage Subject Modal */}
      <Modal
        open={Boolean(manageSubject)}
        onClose={() => setManageSubject(null)}
        title={manageSubject ? `${manageSubject.code} — ${manageSubject.name}` : ''}
        subtitle={manageSubject ? manageSubject.department : ''}
        size="sm"
        footer={
          manageSubject && (
            <>
              <button
                type="button"
                onClick={() => handleToggleStatus(manageSubject.code)}
                className="px-4 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Toggle Review Status
              </button>
              <button
                type="button"
                onClick={() => setManageSubject(null)}
                className="px-4 py-2 text-sm font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white"
              >
                Done
              </button>
            </>
          )
        }
      >
        {manageSubject && (
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Status</span>
              <StatusBadge status={manageSubject.status} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Instructor</span>
              <span className="font-semibold">{manageSubject.instructor}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Room</span>
              <span className="font-semibold">{manageSubject.room}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Schedule</span>
              <span className="font-medium text-right">{manageSubject.schedule}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Subjects;
