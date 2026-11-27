import React, { useState, useMemo } from 'react';
import {
  Plus,
  Search,
  Users,
  UserCheck,
  TrendingUp,
  AlertTriangle,
  Pencil,
  Trash2,
  Eye,
  RotateCcw,
  Mail,
  Building2,
  GraduationCap,
} from 'lucide-react';
import PageHeader from '../Component/PageHeader';
import StatCard from '../Component/StatCard';
import StatusBadge from '../Component/StatusBadge';
import Avatar from '../Component/Avatar';
import Modal from '../Component/Modal';
import ConfirmDialog from '../Component/ConfirmDialog';
import Pagination from '../Component/Pagination';
import { useApp } from '../Hook/useApp';

const INITIAL_STUDENTS = [
  {
    id: 'ST-2023-001',
    name: 'Alex Thompson',
    gender: 'Male',
    dept: 'Computer Science',
    class: 'CS-3A',
    email: 'alex.t@email.edu',
    status: 'Active',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
  },
  {
    id: 'ST-2023-014',
    name: 'Sarah Jenkins',
    gender: 'Female',
    dept: 'Mechanical Eng.',
    class: 'ME-2B',
    email: 's.jenkins@email.edu',
    status: 'Active',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
  },
  {
    id: 'ST-2023-042',
    name: 'David Chen',
    gender: 'Male',
    dept: 'Architecture',
    class: 'AR-4A',
    email: 'd.chen@email.edu',
    status: 'On Leave',
    avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
  },
  {
    id: 'ST-2023-089',
    name: 'Maria Garcia',
    gender: 'Female',
    dept: 'Business Admin',
    class: 'BA-1C',
    email: 'm.garcia@email.edu',
    status: 'Active',
    avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
  },
  {
    id: 'ST-2023-112',
    name: 'James Wilson',
    gender: 'Male',
    dept: 'Economics',
    class: 'EC-2A',
    email: 'j.wilson@email.edu',
    status: 'Suspended',
    avatar: 'https://randomuser.me/api/portraits/men/67.jpg',
  },
  {
    id: 'ST-2023-145',
    name: 'Nora Al-Mansoor',
    gender: 'Female',
    dept: 'Computer Science',
    class: 'CS-3A',
    email: 'n.mansoor@email.edu',
    status: 'Active',
    avatar: 'https://randomuser.me/api/portraits/women/29.jpg',
  },
];

const EMPTY_FORM = {
  name: '',
  gender: 'Female',
  dept: 'Computer Science',
  class: 'CS-3A',
  email: '',
  status: 'Active',
};

const Students = () => {
  const { showToast } = useApp();
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [viewStudent, setViewStudent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const pageSize = 5;

  const departments = useMemo(() => {
    return ['All', ...Array.from(new Set(students.map((s) => s.dept)))];
  }, [students]);

  const hasActiveFilters =
    Boolean(searchQuery.trim()) || statusFilter !== 'All' || deptFilter !== 'All';

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return students.filter((s) => {
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.class.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
      const matchesDept = deptFilter === 'All' || s.dept === deptFilter;
      return matchesSearch && matchesStatus && matchesDept;
    });
  }, [students, searchQuery, statusFilter, deptFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const visibleStudents = filteredStudents.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const activeCount = students.filter((s) => s.status === 'Active').length;
  const flaggedCount = students.length - activeCount;

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setDeptFilter('All');
    setCurrentPage(1);
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (student) => {
    setEditingId(student.id);
    setForm({
      name: student.name,
      gender: student.gender,
      dept: student.dept,
      class: student.class,
      email: student.email,
      status: student.status,
    });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      showToast('Please enter student name and email', 'error');
      return;
    }

    if (editingId) {
      setStudents((prev) =>
        prev.map((s) => (s.id === editingId ? { ...s, ...form } : s))
      );
      showToast(`Updated ${form.name}`, 'success');
    } else {
      const nextNum = String(students.length + 150).padStart(3, '0');
      const newStudent = {
        id: `ST-2024-${nextNum}`,
        ...form,
        avatar: '',
      };
      setStudents((prev) => [newStudent, ...prev]);
      showToast(`Added ${form.name} to student roster`, 'success');
    }
    setModalOpen(false);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setStudents((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    showToast(`Deleted student ${deleteTarget.name}`, 'info');
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Management"
        subtitle="View and manage all registered students across departments."
        actions={
          <button
            type="button"
            onClick={openAddModal}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Student
          </button>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Registered Students"
          value={students.length}
          subtitle="Live roster records"
          badge="Fall 2024"
          badgeTone="neutral"
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Active Enrollment"
          value={activeCount}
          subtitle="Cleared for attendance"
          badge={`${Math.round((activeCount / Math.max(1, students.length)) * 100)}%`}
          badgeTone="positive"
          icon={UserCheck}
          color="emerald"
        />
        <StatCard
          title="Avg Attendance Rate"
          value="92.4%"
          subtitle="Last 30 days"
          badge="+1.2%"
          badgeTone="positive"
          icon={TrendingUp}
          color="sky"
        />
        <StatCard
          title="On Leave / Flagged"
          value={flaggedCount}
          subtitle="Requires advisor review"
          badge="Monitor"
          badgeTone="warning"
          icon={AlertTriangle}
          color="amber"
        />
      </div>

      {/* Table Card */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row gap-3 md:items-center">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by name, ID, class, or email..."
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
              className="px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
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
              className="px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
            >
              {['All', 'Active', 'On Leave', 'Suspended'].map((st) => (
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
                <th className="py-3.5 px-6 text-left">Student</th>
                <th className="py-3.5 px-6 text-left">Student ID</th>
                <th className="py-3.5 px-6 text-left">Gender</th>
                <th className="py-3.5 px-6 text-left">Department</th>
                <th className="py-3.5 px-6 text-left">Class</th>
                <th className="py-3.5 px-6 text-left">Email</th>
                <th className="py-3.5 px-6 text-left">Status</th>
                <th className="py-3.5 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {visibleStudents.map((student) => (
                <tr
                  key={student.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3.5 px-6">
                    <div className="flex items-center gap-3">
                      <Avatar src={student.avatar} name={student.name} size="md" />
                      <span className="font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                        {student.name}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-6 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {student.id}
                  </td>
                  <td className="py-3.5 px-6 text-slate-600 dark:text-slate-300">
                    {student.gender}
                  </td>
                  <td className="py-3.5 px-6 text-slate-700 dark:text-slate-200 whitespace-nowrap">
                    {student.dept}
                  </td>
                  <td className="py-3.5 px-6 font-medium text-slate-700 dark:text-slate-300">
                    {student.class}
                  </td>
                  <td className="py-3.5 px-6 text-slate-500 dark:text-slate-400">
                    {student.email}
                  </td>
                  <td className="py-3.5 px-6">
                    <StatusBadge status={student.status} />
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setViewStudent(student)}
                        className="p-2 rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        aria-label={`View ${student.name}`}
                        title="View details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(student)}
                        className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/60 transition-colors"
                        aria-label={`Edit ${student.name}`}
                        title="Edit student"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(student)}
                        className="p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60 transition-colors"
                        aria-label={`Delete ${student.name}`}
                        title="Delete student"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visibleStudents.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <p>No students found matching your criteria.</p>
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
          summaryText={`Showing ${visibleStudents.length} of ${filteredStudents.length} students`}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* Add / Edit Student Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Student Profile' : 'Register New Student'}
        subtitle="Enter student academic and contact information"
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
                placeholder="e.g. Jordan Lee"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="student@email.edu"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Gender
              </label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              >
                <option>Female</option>
                <option>Male</option>
                <option>Other</option>
              </select>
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
                Class Cohort
              </label>
              <input
                type="text"
                value={form.class}
                onChange={(e) => setForm({ ...form, class: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Enrollment Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              >
                <option>Active</option>
                <option>On Leave</option>
                <option>Suspended</option>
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
              {editingId ? 'Save Changes' : 'Create Student'}
            </button>
          </div>
        </form>
      </Modal>

      {/* View Student Profile Modal */}
      <Modal
        open={Boolean(viewStudent)}
        onClose={() => setViewStudent(null)}
        title="Student Profile"
        subtitle={viewStudent ? `ID: ${viewStudent.id}` : ''}
        size="sm"
        footer={
          viewStudent && (
            <>
              <button
                type="button"
                onClick={() => {
                  const target = viewStudent;
                  setViewStudent(null);
                  openEditModal(target);
                }}
                className="px-4 py-2 text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Edit Profile
              </button>
              <button
                type="button"
                onClick={() => setViewStudent(null)}
                className="px-4 py-2 text-sm font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white"
              >
                Done
              </button>
            </>
          )
        }
      >
        {viewStudent && (
          <div className="space-y-4">
            <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <Avatar src={viewStudent.avatar} name={viewStudent.name} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="font-bold text-slate-900 dark:text-white truncate">
                  {viewStudent.name}
                </div>
                <div className="text-xs text-slate-500">
                  {viewStudent.gender} • {viewStudent.class}
                </div>
              </div>
              <StatusBadge status={viewStudent.status} />
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <div className="text-xs text-slate-400">Department</div>
                  <div className="font-medium">{viewStudent.dept}</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <GraduationCap className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <div className="text-xs text-slate-400">Class Cohort</div>
                  <div className="font-medium">{viewStudent.class}</div>
                </div>
              </div>
              <div className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <div className="min-w-0">
                  <div className="text-xs text-slate-400">Email</div>
                  <div className="font-medium truncate">{viewStudent.email}</div>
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
        title="Delete Student?"
        description="Are you sure you want to remove this student from the roster? This action cannot be undone."
        itemLabel={deleteTarget?.name}
        itemMeta={
          deleteTarget
            ? `${deleteTarget.id} • ${deleteTarget.dept} (${deleteTarget.class})`
            : ''
        }
        confirmText="Delete Student"
      />
    </div>
  );
};

export default Students;
