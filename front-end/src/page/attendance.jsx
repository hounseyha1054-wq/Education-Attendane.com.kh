import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  CheckCircle2,
  Clock,
  XCircle,
  FileCheck2,
  CheckCheck,
  Save,
  RefreshCw,
  History,
  AlertCircle,
  Loader2,
  ArrowRight,
  CalendarCheck2,
  UserCheck,
} from 'lucide-react';
import PageHeader from '../Component/PageHeader';
import Avatar from '../Component/Avatar';
import Modal from '../Component/Modal';
import StatusBadge from '../Component/StatusBadge';
import { useApp } from '../Hook/useApp';
import {
  getAttendanceOptions,
  getAttendanceRoster,
  saveAttendanceBatch,
  getAttendanceHistory,
  getAttendanceSessions,
} from '../Service/api';

const STATUS_OPTIONS = [
  {
    value: 'Present',
    icon: CheckCircle2,
    activeClass: 'bg-emerald-600 text-white border-emerald-600 shadow-2xs',
    idleClass:
      'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-emerald-300 hover:text-emerald-600',
  },
  {
    value: 'Late',
    icon: Clock,
    activeClass: 'bg-amber-500 text-white border-amber-500 shadow-2xs',
    idleClass:
      'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-amber-300 hover:text-amber-600',
  },
  {
    value: 'Absent',
    icon: XCircle,
    activeClass: 'bg-rose-600 text-white border-rose-600 shadow-2xs',
    idleClass:
      'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-rose-300 hover:text-rose-600',
  },
  {
    value: 'Excused',
    icon: FileCheck2,
    activeClass: 'bg-blue-600 text-white border-blue-600 shadow-2xs',
    idleClass:
      'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-blue-300 hover:text-blue-600',
  },
];

function getCurrentHHMM() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function formatTimestamp(value) {
  if (!value) return '--';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

const Attendance = () => {
  const { showToast } = useApp();

  // Filter selections
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [department, setDepartment] = useState('All');
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classId, setClassId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [markedBy, setMarkedBy] = useState('Dr. Sarah Jenkins');

  // Roster & saved state
  const [roster, setRoster] = useState([]);
  const [hasSavedRecords, setHasSavedRecords] = useState(false);
  const [recentSessions, setRecentSessions] = useState([]);

  // Loading & error states
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // History modal
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyItems, setHistoryItems] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Load classes and subjects on first mount
  const loadOptions = useCallback(async () => {
    setLoadingOptions(true);
    setErrorMessage('');
    try {
      const res = await getAttendanceOptions();
      const loadedClasses = res.data?.classes || [];
      const loadedSubjects = res.data?.subjects || [];
      setClasses(loadedClasses);
      setSubjects(loadedSubjects);

      if (loadedClasses.length > 0) {
        setClassId((prev) => prev || String(loadedClasses[0].classId));
      }
      if (loadedSubjects.length > 0) {
        setSubjectId((prev) => prev || String(loadedSubjects[0].subjectId));
      }
    } catch (err) {
      setErrorMessage(
        err.message ||
          'Could not connect to backend API. Ensure Express server and Oracle DB are running.'
      );
    } finally {
      setLoadingOptions(false);
    }
  }, []);

  useEffect(() => {
    loadOptions();
  }, [loadOptions]);

  const departments = useMemo(() => {
    return ['All', ...Array.from(new Set(classes.map((c) => c.department)))];
  }, [classes]);

  const filteredClasses = useMemo(() => {
    if (department === 'All') return classes;
    return classes.filter((c) => c.department === department);
  }, [classes, department]);

  // Keep classId valid when department filter changes
  useEffect(() => {
    if (filteredClasses.length === 0) return;
    const stillValid = filteredClasses.some((c) => String(c.classId) === String(classId));
    if (!stillValid) {
      setClassId(String(filteredClasses[0].classId));
    }
  }, [filteredClasses, classId]);

  const loadRosterAndSessions = useCallback(async (targetClassId, targetDate) => {
    if (!targetClassId || !targetDate) return;
    setLoadingRoster(true);
    setErrorMessage('');
    try {
      const [rosterRes, sessionsRes] = await Promise.all([
        getAttendanceRoster({ classId: targetClassId, date: targetDate }),
        getAttendanceSessions({ classId: targetClassId, limit: 6 }),
      ]);

      const data = rosterRes.data;
      const students = data?.students || [];
      setRoster(students);
      setHasSavedRecords(Boolean(data?.hasSavedRecords));
      setRecentSessions(sessionsRes.data || []);

      // If this past date already has a saved subject, sync subject dropdown to it
      const firstSavedSub = students.find((s) => s.savedSubjectId)?.savedSubjectId;
      if (firstSavedSub) {
        setSubjectId(String(firstSavedSub));
      }
    } catch (err) {
      setErrorMessage(err.message || 'Failed to load student roster');
      setRoster([]);
    } finally {
      setLoadingRoster(false);
    }
  }, []);

  useEffect(() => {
    if (classId && date) {
      loadRosterAndSessions(classId, date);
    }
  }, [classId, date, loadRosterAndSessions]);

  const counts = useMemo(() => {
    return roster.reduce(
      (acc, student) => {
        acc[student.status] = (acc[student.status] || 0) + 1;
        return acc;
      },
      { Present: 0, Late: 0, Absent: 0, Excused: 0 }
    );
  }, [roster]);

  const formattedDate = useMemo(() => {
    const parsed = new Date(`${date}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return date;
    return new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(parsed);
  }, [date]);

  const activeClassObj = useMemo(
    () => classes.find((c) => String(c.classId) === String(classId)),
    [classes, classId]
  );

  const activeSubjectObj = useMemo(
    () => subjects.find((s) => String(s.subjectId) === String(subjectId)),
    [subjects, subjectId]
  );

  const lastModifiedMeta = useMemo(() => {
    const savedRows = roster.filter((s) => s.updatedAt);
    if (savedRows.length === 0) return null;
    savedRows.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    return {
      updatedBy: savedRows[0].updatedBy,
      updatedAt: savedRows[0].updatedAt,
    };
  }, [roster]);

  const updateStatus = (studentId, nextStatus) => {
    setRoster((prev) =>
      prev.map((student) => {
        if (student.studentId !== studentId) return student;
        const nextArrival =
          nextStatus === 'Late'
            ? student.arrivalTime || getCurrentHHMM()
            : '';
        return {
          ...student,
          status: nextStatus,
          arrivalTime: nextArrival,
        };
      })
    );
  };

  const updateArrivalTime = (studentId, arrivalTime) => {
    setRoster((prev) =>
      prev.map((student) =>
        student.studentId === studentId ? { ...student, arrivalTime } : student
      )
    );
  };

  const updateNote = (studentId, remarks) => {
    setRoster((prev) =>
      prev.map((student) =>
        student.studentId === studentId ? { ...student, remarks } : student
      )
    );
  };

  const markAllPresent = () => {
    setRoster((prev) =>
      prev.map((s) => ({ ...s, status: 'Present', arrivalTime: '' }))
    );
    showToast(`Marked all ${roster.length} students as Present`, 'info');
  };

  const handleSave = async () => {
    if (!classId || !subjectId || !date || roster.length === 0) {
      showToast('Select a class, subject, and date with students first', 'error');
      return;
    }

    const missingLateTime = roster.find(
      (s) => s.status === 'Late' && !/^([01]\d|2[0-3]):[0-5]\d$/.test((s.arrivalTime || '').trim())
    );
    if (missingLateTime) {
      showToast(
        `Please enter arrival time (HH:MM) for late student ${missingLateTime.name}`,
        'error'
      );
      return;
    }

    setSaving(true);
    try {
      const response = await saveAttendanceBatch({
        classId: Number(classId),
        subjectId: Number(subjectId),
        date,
        markedBy: markedBy.trim() || 'Teacher',
        records: roster.map((s) => ({
          studentId: s.studentId,
          status: s.status,
          arrivalTime: s.status === 'Late' ? s.arrivalTime : null,
          remarks: s.remarks,
        })),
      });

      const { createdCount, updatedCount, unchangedCount } = response.data || {};
      showToast(
        `Saved (${createdCount || 0} new, ${updatedCount || 0} updated, ${unchangedCount || 0} unchanged)`,
        'success'
      );
      await loadRosterAndSessions(classId, date);
    } catch (err) {
      showToast(err.message || 'Failed to save attendance', 'error');
    } finally {
      setSaving(false);
    }
  };

  const openHistoryModal = async () => {
    setHistoryOpen(true);
    setLoadingHistory(true);
    try {
      const res = await getAttendanceHistory({ classId, limit: 60 });
      setHistoryItems(res.data || []);
    } catch (err) {
      showToast(err.message || 'Could not load change history', 'error');
    } finally {
      setLoadingHistory(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance Management"
        subtitle="Save daily student attendance by class and subject, or reopen past dates to edit with full history."
        badge={formattedDate}
        actions={
          <>
            <button
              type="button"
              onClick={openHistoryModal}
              disabled={!classId}
              className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-medium transition-colors"
            >
              <History className="w-4 h-4 text-blue-600" />
              Edit History
            </button>
            <button
              type="button"
              onClick={markAllPresent}
              disabled={roster.length === 0}
              className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-medium transition-colors"
            >
              <CheckCheck className="w-4 h-4 text-emerald-600" />
              Mark All Present
            </button>
          </>
        }
      />

      {/* Error Banner */}
      {errorMessage && (
        <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 text-rose-700 dark:text-rose-300 text-sm">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold">Unable to load attendance data</div>
              <div className="text-xs opacity-90 mt-0.5">{errorMessage}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={loadOptions}
            className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shrink-0"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
              Date (Today or Past)
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
              Department
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              disabled={loadingOptions}
              className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
            >
              {departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept === 'All' ? 'All Departments' : dept}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
              Class
            </label>
            <select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              disabled={loadingOptions || filteredClasses.length === 0}
              className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
            >
              {filteredClasses.map((cls) => (
                <option key={cls.classId} value={cls.classId}>
                  {cls.classCode}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
              Subject
            </label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              disabled={loadingOptions || subjects.length === 0}
              className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
            >
              {subjects.map((sub) => (
                <option key={sub.subjectId} value={sub.subjectId}>
                  {sub.subjectCode} — {sub.subjectName}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block mb-1.5">
              Recorded By
            </label>
            <div className="relative">
              <UserCheck className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={markedBy}
                onChange={(e) => setMarkedBy(e.target.value)}
                placeholder="Teacher name"
                className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => loadRosterAndSessions(classId, date)}
            disabled={loadingRoster || !classId}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loadingRoster ? 'animate-spin' : ''}`} />
            Load Roster
          </button>
        </div>

        {/* Recent Saved Sessions Quick Jump */}
        {recentSessions.length > 0 && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-400 inline-flex items-center gap-1.5 mr-1">
              <CalendarCheck2 className="w-3.5 h-3.5" />
              Recent saved dates:
            </span>
            {recentSessions.map((sess) => {
              const isActive = sess.attendanceDate === date;
              return (
                <button
                  key={`${sess.classId}-${sess.attendanceDate}`}
                  type="button"
                  onClick={() => setDate(sess.attendanceDate)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    isActive
                      ? 'bg-blue-50 border-blue-300 text-blue-700 dark:bg-blue-950/60 dark:border-blue-700 dark:text-blue-300'
                      : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {sess.attendanceDate} ({sess.presentCount}P/{sess.lateCount}L/{sess.absentCount}A)
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Student Roster */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-slate-50/70 dark:bg-slate-800/40">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Student Roster
              </h2>
              {hasSavedRecords ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800">
                  Saved Record • Editing Mode
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                  Not Saved Yet
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {activeClassObj?.classCode || 'Class'} •{' '}
              {activeSubjectObj?.subjectName || 'Subject'}
              {lastModifiedMeta &&
                ` • Last updated by ${lastModifiedMeta.updatedBy} (${formatTimestamp(lastModifiedMeta.updatedAt)})`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Present: {counts.Present}
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              Late: {counts.Late}
            </span>
            <span className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Absent: {counts.Absent}
            </span>
            <span className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              Excused: {counts.Excused}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          {loadingOptions || loadingRoster ? (
            <div className="py-16 flex flex-col items-center justify-center gap-2 text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              <p className="text-sm">Loading roster from Oracle database...</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-slate-50/80 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="py-3.5 px-6 text-left">Student Details</th>
                  <th className="py-3.5 px-6 text-left">ID Number</th>
                  <th className="py-3.5 px-6 text-left">Attendance Status</th>
                  <th className="py-3.5 px-6 text-left">Late Arrival Time</th>
                  <th className="py-3.5 px-6 text-left">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {roster.map((student) => (
                  <tr
                    key={student.studentId}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <Avatar name={student.name} size="md" />
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                            {student.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {student.program}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-6 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {student.studentCode}
                    </td>

                    <td className="py-4 px-6">
                      <div className="inline-flex items-center gap-1.5 flex-wrap">
                        {STATUS_OPTIONS.map((opt) => {
                          const Icon = opt.icon;
                          const isSelected = student.status === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => updateStatus(student.studentId, opt.value)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                                isSelected ? opt.activeClass : opt.idleClass
                              }`}
                            >
                              <Icon className="w-3.5 h-3.5" />
                              {opt.value}
                            </button>
                          );
                        })}
                      </div>
                    </td>

                    <td className="py-4 px-6 whitespace-nowrap">
                      {student.status === 'Late' ? (
                        <input
                          type="time"
                          value={student.arrivalTime || ''}
                          onChange={(e) =>
                            updateArrivalTime(student.studentId, e.target.value)
                          }
                          aria-label={`Arrival time for ${student.name}`}
                          className="px-2.5 py-1.5 text-xs font-mono border border-amber-300 dark:border-amber-700 bg-amber-50/70 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 rounded-lg focus:outline-none focus:border-amber-500"
                        />
                      ) : (
                        <span className="text-xs text-slate-400">--</span>
                      )}
                    </td>

                    <td className="py-4 px-6 min-w-52">
                      <input
                        type="text"
                        value={student.remarks || ''}
                        onChange={(e) => updateNote(student.studentId, e.target.value)}
                        placeholder="Add remark..."
                        className="w-full px-3 py-1.5 text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 rounded-lg focus:outline-none focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900"
                      />
                    </td>
                  </tr>
                ))}

                {roster.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-400">
                      No active students found for this class.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Showing {roster.length} enrolled students in{' '}
            {activeClassObj?.classCode || 'selected class'}
          </p>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || roster.length === 0}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2.5 shadow-xs transition-colors"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {hasSavedRecords ? 'Update Attendance' : 'Save Attendance'}
            <span className="text-[11px] font-bold bg-white/20 px-2 py-0.5 rounded-md">
              {roster.length} READY
            </span>
          </button>
        </div>
      </div>

      {/* Attendance Edit History Modal */}
      <Modal
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        title="Attendance Change History"
        subtitle={`Audit log for ${activeClassObj?.classCode || 'class'} (who changed what and when)`}
        size="lg"
        footer={
          <button
            type="button"
            onClick={() => setHistoryOpen(false)}
            className="px-4 py-2 text-sm font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white"
          >
            Close
          </button>
        }
      >
        {loadingHistory ? (
          <div className="py-10 flex items-center justify-center gap-2 text-slate-500 text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
            Loading history...
          </div>
        ) : historyItems.length === 0 ? (
          <p className="text-sm text-slate-500 text-center py-8">
            No saved attendance changes found for this class yet.
          </p>
        ) : (
          <div className="space-y-3">
            {historyItems.map((item) => (
              <div
                key={item.historyId}
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-slate-900 dark:text-white">
                      {item.studentName}
                    </span>
                    <span className="text-xs font-mono text-slate-500">
                      ({item.studentCode})
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-bold ${
                        item.actionType === 'CREATED'
                          ? 'bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                          : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                      }`}
                    >
                      {item.actionType}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500">
                    Date: <strong>{item.attendanceDate}</strong> • {item.subjectCode}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  {item.oldStatus ? (
                    <>
                      <StatusBadge status={item.oldStatus} />
                      <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                      <StatusBadge status={item.newStatus} />
                    </>
                  ) : (
                    <StatusBadge status={item.newStatus} />
                  )}

                  {item.newArrivalTime && (
                    <span className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 font-mono">
                      Arrived: {item.newArrivalTime}
                    </span>
                  )}
                </div>

                {(item.oldRemarks || item.newRemarks) && (
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    Remarks:{' '}
                    {item.oldRemarks && item.oldRemarks !== item.newRemarks
                      ? `"${item.oldRemarks}" -> "${item.newRemarks || ''}"`
                      : `"${item.newRemarks}"`}
                  </div>
                )}

                <div className="text-[11px] text-slate-400 flex flex-wrap justify-between gap-2 pt-1 border-t border-slate-200/70 dark:border-slate-700/70">
                  <span>Changed by: {item.changedBy}</span>
                  <span>{formatTimestamp(item.changedAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Attendance;
