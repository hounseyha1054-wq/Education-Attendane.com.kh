import React, { useState, useMemo } from 'react';
import {
  Plus,
  Download,
  Search,
  GraduationCap,
  Building2,
  UserCheck,
  UserMinus,
  Pencil,
  Trash2,
  Eye,
  RotateCcw,
  Mail,
  BookOpen,
} from 'lucide-react';
import PageHeader from '../Component/PageHeader';
import StatCard from '../Component/StatCard';
import StatusBadge from '../Component/StatusBadge';
import Avatar from '../Component/Avatar';
import Modal from '../Component/Modal';
import ConfirmDialog from '../Component/ConfirmDialog';
import Pagination from '../Component/Pagination';
import { useApp } from '../Hook/useApp';
import { downloadCsv } from '../Service/exportCsv';

const INITIAL_TEACHERS = [
  {
    id: 'TCH-2023-01',
    name: 'Dr. Sarah Jenkins',
    subject: 'Data Structures',
    dept: 'Computer Science',
    email: 's.jenkins@edu.com',
    status: 'Active',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
  },
  {
    id: 'TCH-2023-44',
    name: 'Prof. Michael Chen',
    subject: 'Quantum Physics',
    dept: 'Physics',
    email: 'm.chen@edu.com',
    status: 'Active',
    avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
  },
  {
    id: 'TCH-2023-89',
    name: 'Robert Harrison',
    subject: 'Calculus III',
    dept: 'Mathematics',
    email: 'r.harrison@edu.com',
    status: 'On Leave',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
  },
  {
    id: 'TCH-2023-12',
    name: 'Elena Rodriguez',
    subject: 'Modern Literature',
    dept: 'Humanities',
    email: 'e.rodriguez@edu.com',
    status: 'Active',
    avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
  },
  {
    id: 'TCH-2023-67',
    name: 'Dr. Sanjay Gupta',
    subject: 'Discrete Mathematics',
    dept: 'Mathematics',
    email: 's.gupta@edu.com',
    status: 'Active',
    avatar: 'https://randomuser.me/api/portraits/men/67.jpg',
  },
  {
    id: 'TCH-2023-93',
    name: 'Dr. Helena Vance',
    subject: 'Ethics in AI',
    dept: 'Computer Science',
    email: 'h.vance@edu.com',
    status: 'Active',
    avatar: 'https://randomuser.me/api/portraits/women/55.jpg',
  },
];

const EMPTY_TEACHER = {
  name: '',
  subject: '',
  dept: 'Computer Science',
  email: '',
  status: 'Active',
};

const Teachers = () => {
  const { showToast } = useApp();
  const [teachers, setTeachers] = useState(INITIAL_TEACHERS);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_TEACHER);
  const [viewTeacher, setViewTeacher] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const pageSize = 5;

  const departments = useMemo(
    () => ['All', ...Array.from(new Set(teachers.map((t) => t.dept)))],
    [teachers]
  );

  const hasActiveFilters =
    Boolean(search.trim()) || deptFilter !== 'All' || statusFilter !== 'All';

  const filteredTeachers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return teachers.filter((t) => {
      const matchQ =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.id.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.email.toLowerCase().includes(q);
      const matchDept = deptFilter === 'All' || t.dept === deptFilter;
      const matchStatus = statusFilter === 'All' || t.status === statusFilter;
      return matchQ && matchDept && matchStatus;
    });
  }, [teachers, search, deptFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTeachers.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const visibleTeachers = filteredTeachers.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const activeTeachers = teachers.filter((t) => t.status === 'Active').length;
  const onLeaveCount = teachers.length - activeTeachers;

  const resetFilters = () => {
    setSearch('');
    setDeptFilter('All');
    setStatusFilter('All');
    setCurrentPage(1);
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_TEACHER);
    setModalOpen(true);
  };

  const openEdit = (teacher) => {
    setEditingId(teacher.id);
    setForm({
      name: teacher.name,
      subject: teacher.subject,
      dept: teacher.dept,
      email: teacher.email,
      status: teacher.status,
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.subject.trim() || !form.email.trim()) {
      showToast('Please complete all required faculty fields', 'error');
      return;
    }

    if (editingId) {
      setTeachers((prev) =>
        prev.map((t) => (t.id === editingId ? { ...t, ...form } : t))
      );
      showToast(`Updated ${form.name}`, 'success');
    } else {
      const id = `TCH-2024-${String(teachers.length + 50).padStart(2, '0')}`;
      setTeachers((prev) => [{ id, ...form, avatar: '' }, ...prev]);
      showToast(`Added ${form.name} to faculty directory`, 'success');
    }
    setModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setTeachers((prev) => prev.filter((t) => t.id !== deleteTarget.id));
    showToast(`Deleted teacher ${deleteTarget.name}`, 'info');
    setDeleteTarget(null);
  };

  const handleExportCsv = () => {
    downloadCsv(
      'faculty-directory.csv',
      ['Teacher ID', 'Name', 'Subject', 'Department', 'Email', 'Status'],
      filteredTeachers.map((t) => [
        t.id,
        t.name,
        t.subject,
        t.dept,
        t.email,
        t.status,
      ])
    );
    showToast('Exported teacher directory CSV', 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Teacher Directory"
        subtitle="Manage and monitor faculty staff and their assigned departments."
        actions={
          <>
            <button
              type="button"
              onClick={handleExportCsv}
              className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-medium transition-colors"
            >
              <Download className="w-4 h-4" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={openAdd}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add New Teacher
            </button>
          </>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Total Faculty"
          value={teachers.length}
          subtitle="Active directory entries"
          badge="Fall 2024"
          badgeTone="neutral"
          icon={GraduationCap}
          color="blue"
        />
        <StatCard
          title="Departments"
          value={Math.max(0, departments.length - 1)}
          subtitle="Across 3 campuses"
          icon={Building2}
          color="violet"
        />
        <StatCard
          title="Active Duty"
          value={`${Math.round((activeTeachers / Math.max(1, teachers.length)) * 100)}%`}
          subtitle={`${activeTeachers} instructors teaching`}
          badge="Optimal"
          badgeTone="positive"
          icon={UserCheck}
          color="emerald"
        />
        <StatCard
          title="On Leave"
          value={onLeaveCount}
          subtitle="Substitute coverage needed"
          badge={onLeaveCount > 0 ? 'Attention' : 'All Active'}
          badgeTone={onLeaveCount > 0 ? 'warning' : 'positive'}
          icon={UserMinus}
          color="amber"
        />
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row gap-3 md:items-center">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search teacher name, ID, subject, or email..."
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 rounded-xl focus:outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900"
            />
          </div>

          <div className="flex flex-wrap gap-2.5">
            <select
              value={deptFilter}
              onChange={(e) => {
                setDeptFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Departments' : d}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
            >
              {['All', 'Active', 'On Leave'].map((st) => (
                <option key={st} value={st}>
                  {st === 'All' ? 'All Status' : st}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-3.5 py-2.5 text-xs font-semibold border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-xl inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <tr>
                <th className="py-3.5 px-6 text-left">Instructor</th>
                <th className="py-3.5 px-6 text-left">Teacher ID</th>
                <th className="py-3.5 px-6 text-left">Primary Subject</th>
                <th className="py-3.5 px-6 text-left">Department</th>
                <th className="py-3.5 px-6 text-left">Email</th>
                <th className="py-3.5 px-6 text-left">Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {visibleTeachers.map((t) => (
                <tr
                  key={t.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3.5 px-6">
                    <div className="flex items-center gap-3">
                      <Avatar src={t.avatar} name={t.name} size="md" />
                      <span className="font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                        {t.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-6 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {t.id}
                  </td>
                  <td className="py-3.5 px-6 text-slate-700 dark:text-slate-200 whitespace-nowrap">
                    {t.subject}
                  </td>
                  <td className="py-3.5 px-6">
                    <span className="bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap">
                      {t.dept}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-slate-500 dark:text-slate-400">
                    {t.email}
                  </td>
                  <td className="py-3.5 px-6">
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setViewTeacher(t)}
                        className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        aria-label={`View ${t.name}`}
                        title="View profile"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(t)}
                        className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/60 transition-colors"
                        aria-label={`Edit ${t.name}`}
                        title="Edit teacher"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(t)}
                        className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors"
                        aria-label={`Delete ${t.name}`}
                        title="Delete teacher"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visibleTeachers.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <p>No teachers found matching your filter.</p>
                    {hasActiveFilters && (
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="mt-3 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        Clear all filters
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={safePage}
          totalPages={totalPages}
          summaryText={`Showing ${visibleTeachers.length} of ${filteredTeachers.length} teachers`}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Add / Edit Teacher Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Faculty Member' : 'Add New Teacher'}
        subtitle="Assign department, primary course, and contact details"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Dr. Alan Turing"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Primary Subject
              </label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="e.g. Algorithms"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Department
              </label>
              <input
                type="text"
                value={form.dept}
                onChange={(e) => setForm({ ...form, dept: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="faculty@edu.com"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              >
                <option>Active</option>
                <option>On Leave</option>
              </select>
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white"
            >
              {editingId ? 'Save Changes' : 'Add Teacher'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Teacher Profile Modal */}
      <Modal
        open={Boolean(viewTeacher)}
        onClose={() => setViewTeacher(null)}
        title="Faculty Profile"
        subtitle={viewTeacher ? `ID: ${viewTeacher.id}` : ''}
        size="sm"
        footer={
          viewTeacher && (
            <>
              <button
                type="button"
                onClick={() => {
                  const target = viewTeacher;
                  setViewTeacher(null);
                  openEdit(target);
                }}
                className="px-4 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Edit Profile
              </button>
              <button
                type="button"
                onClick={() => setViewTeacher(null)}
                className="px-4 py-2 text-sm font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white"
              >
                Done
              </button>
            </>
          )
        }
      >
        {viewTeacher && (
          <div className="space-y-4">
            <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <Avatar src={viewTeacher.avatar} name={viewTeacher.name} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="font-bold text-slate-900 dark:text-white truncate">
                  {viewTeacher.name}
                </div>
                <div className="text-xs text-slate-500">{viewTeacher.dept}</div>
              </div>
              <StatusBadge status={viewTeacher.status} />
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <BookOpen className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <div className="text-xs text-slate-400">Primary Subject</div>
                  <div className="font-medium">{viewTeacher.subject}</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <div className="text-xs text-slate-400">Department</div>
                  <div className="font-medium">{viewTeacher.dept}</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs text-slate-400">Email</div>
                  <div className="font-medium truncate">{viewTeacher.email}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Alert */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Teacher?"
        description="Are you sure you want to remove this faculty member from the directory? This action cannot be undone."
        itemLabel={deleteTarget?.name}
        itemMeta={
          deleteTarget
            ? `${deleteTarget.id} • ${deleteTarget.dept} (${deleteTarget.subject})`
            : ''
        }
        confirmText="Delete Teacher"
      />
    </div>
  );
};

export default Teachers;
