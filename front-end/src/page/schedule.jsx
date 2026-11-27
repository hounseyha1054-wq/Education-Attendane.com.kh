import React, { useState, useMemo } from 'react';
import {
  Plus,
  Download,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Megaphone,
  AlertTriangle,
  Info,
  Clock,
  CalendarDays,
} from 'lucide-react';
import PageHeader from '../Component/PageHeader';
import Modal from '../Component/Modal';
import { useApp } from '../Hook/useApp';
import { downloadCsv } from '../Service/exportCsv';

const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI'];

const INITIAL_EVENTS = {
  MON: [
    {
      id: 'ev-1',
      time: '08:00 AM',
      title: 'Advanced Algorithms',
      instructor: 'Dr. Sarah Jenkins',
      location: 'Room 402-A',
      category: 'Lecture',
      tone: 'blue',
    },
    {
      id: 'ev-2',
      time: '11:00 AM',
      title: 'Faculty Meeting',
      instructor: 'Academic Board',
      location: 'Boardroom',
      category: 'Meeting',
      tone: 'slate',
    },
  ],
  TUE: [
    {
      id: 'ev-3',
      time: '09:00 AM',
      title: 'Database Management',
      instructor: 'Prof. Robert Chen',
      location: 'Lab 2',
      category: 'Lab',
      tone: 'sky',
    },
  ],
  WED: [
    {
      id: 'ev-4',
      time: '08:00 AM',
      title: 'Discrete Mathematics',
      instructor: 'Dr. Alan Turing',
      location: 'Hall B',
      category: 'Lecture',
      tone: 'blue',
    },
    {
      id: 'ev-5',
      time: '01:00 PM',
      title: 'Research Seminar',
      instructor: 'CS Colloquium',
      location: 'Innovation Hub',
      category: 'Workshop',
      tone: 'amber',
    },
  ],
  THU: [
    {
      id: 'ev-6',
      time: '10:00 AM',
      title: 'AI Ethics',
      instructor: 'Dr. Grace Hopper',
      location: 'Room 101',
      category: 'Lecture',
      tone: 'blue',
    },
  ],
  FRI: [
    {
      id: 'ev-7',
      time: '09:00 AM',
      title: 'Office Hours',
      instructor: 'Department Faculty',
      location: 'Faculty Wing',
      category: 'Meeting',
      tone: 'slate',
    },
    {
      id: 'ev-8',
      time: '02:00 PM',
      title: 'Project Deadline',
      instructor: 'Capstone Review',
      location: 'Portal Submission',
      category: 'Deadline',
      tone: 'rose',
    },
  ],
};

const TONE_CLASSES = {
  blue: 'bg-blue-50/90 dark:bg-blue-950/40 border-l-4 border-l-blue-600 border-y border-r border-blue-100 dark:border-blue-900/50 text-slate-900 dark:text-slate-100',
  sky: 'bg-sky-50/90 dark:bg-sky-950/40 border-l-4 border-l-sky-500 border-y border-r border-sky-100 dark:border-sky-900/50 text-slate-900 dark:text-slate-100',
  amber:
    'bg-amber-50/90 dark:bg-amber-950/40 border-l-4 border-l-amber-500 border-y border-r border-amber-100 dark:border-amber-900/50 text-slate-900 dark:text-slate-100',
  rose: 'bg-rose-50/90 dark:bg-rose-950/40 border-l-4 border-l-rose-500 border-y border-r border-rose-100 dark:border-rose-900/50 text-slate-900 dark:text-slate-100',
  slate:
    'bg-slate-100/90 dark:bg-slate-800/80 border-l-4 border-l-slate-500 border-y border-r border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100',
};

function getMondayOfWeek(offsetWeeks) {
  const now = new Date();
  const day = now.getDay();
  const diffToMon = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMon + offsetWeeks * 7);
  return monday;
}

const Schedule = () => {
  const { showToast } = useApp();
  const [weekOffset, setWeekOffset] = useState(0);
  const [eventsByDay, setEventsByDay] = useState(INITIAL_EVENTS);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [monthlyViewOpen, setMonthlyViewOpen] = useState(false);
  const [form, setForm] = useState({
    day: 'MON',
    time: '10:00 AM',
    title: '',
    instructor: '',
    location: '',
    category: 'Lecture',
    tone: 'blue',
  });

  const weekDays = useMemo(() => {
    const monday = getMondayOfWeek(weekOffset);
    const todayStr = new Date().toDateString();

    return WEEKDAYS.map((day, idx) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + idx);
      return {
        key: day,
        dateNum: d.getDate(),
        fullDate: d,
        isToday: d.toDateString() === todayStr,
      };
    });
  }, [weekOffset]);

  const weekRangeLabel = useMemo(() => {
    const first = weekDays[0].fullDate;
    const last = weekDays[4].fullDate;
    const fmt = (d) =>
      new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(d);
    return `${fmt(first)} - ${fmt(last)}, ${last.getFullYear()}`;
  }, [weekDays]);

  const summary = useMemo(() => {
    const all = Object.values(eventsByDay).flat();
    return {
      total: all.length,
      labs: all.filter((e) => e.category === 'Lab').length,
      workshops: all.filter((e) => e.category === 'Workshop').length,
    };
  }, [eventsByDay]);

  const handleExport = () => {
    const rows = WEEKDAYS.flatMap((day) =>
      (eventsByDay[day] || []).map((ev) => [
        day,
        ev.time,
        ev.title,
        ev.instructor,
        ev.location,
        ev.category,
      ])
    );
    downloadCsv(
      'weekly-timetable.csv',
      ['Day', 'Time', 'Title', 'Instructor', 'Location', 'Category'],
      rows
    );
    showToast('Exported weekly timetable CSV', 'success');
  };

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.location.trim()) {
      showToast('Please enter event title and location', 'error');
      return;
    }

    const newEv = {
      id: `ev-${Date.now()}`,
      time: form.time.trim() || '09:00 AM',
      title: form.title.trim(),
      instructor: form.instructor.trim() || 'Faculty Staff',
      location: form.location.trim(),
      category: form.category,
      tone: form.tone,
    };

    setEventsByDay((prev) => ({
      ...prev,
      [form.day]: [...(prev[form.day] || []), newEv],
    }));
    setAddModalOpen(false);
    setForm({
      day: 'MON',
      time: '10:00 AM',
      title: '',
      instructor: '',
      location: '',
      category: 'Lecture',
      tone: 'blue',
    });
    showToast(`Added "${newEv.title}" to ${form.day}`, 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Weekly Timetable"
        subtitle="Manage classes, faculty hours, lab sessions, and academic deadlines."
        badge={weekRangeLabel}
        actions={
          <>
            <div className="inline-flex border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-2xs">
              <button
                type="button"
                onClick={() => setWeekOffset(0)}
                className={`px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  weekOffset === 0
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w - 1)}
                className="px-3 py-2 border-l border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                aria-label="Previous week"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w + 1)}
                className="px-3 py-2 border-l border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                aria-label="Next week"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleExport}
              className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-medium transition-colors"
            >
              <Download className="w-4 h-4" />
              Export
            </button>

            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Event
            </button>
          </>
        }
      />

      {/* Weekly Calendar Grid */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800">
          {weekDays.map((day) => {
            const events = eventsByDay[day.key] || [];
            return (
              <div key={day.key} className="flex flex-col min-h-80">
                <div
                  className={`px-4 py-3.5 text-center border-b border-slate-200 dark:border-slate-800 ${
                    day.isToday
                      ? 'bg-blue-50/80 dark:bg-blue-950/40'
                      : 'bg-slate-50/70 dark:bg-slate-800/40'
                  }`}
                >
                  <div
                    className={`text-xs font-bold tracking-wider ${
                      day.isToday
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {day.key}
                  </div>
                  <div
                    className={`text-2xl font-extrabold mt-0.5 ${
                      day.isToday
                        ? 'text-blue-700 dark:text-blue-300'
                        : 'text-slate-800 dark:text-white'
                    }`}
                  >
                    {day.dateNum}
                  </div>
                </div>

                <div className="p-3 space-y-3 flex-1">
                  {events.map((event) => (
                    <div
                      key={event.id}
                      className={`p-3.5 rounded-xl shadow-2xs transition-transform hover:-translate-y-0.5 ${
                        TONE_CLASSES[event.tone] || TONE_CLASSES.blue
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {event.time}
                        </span>
                        <span className="uppercase tracking-wider text-[10px]">
                          {event.category}
                        </span>
                      </div>
                      <div className="font-bold text-sm mt-1.5 leading-snug">
                        {event.title}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-2">
                        {event.instructor}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 mt-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        <span>{event.location}</span>
                      </div>
                    </div>
                  ))}
                  {events.length === 0 && (
                    <div className="h-full min-h-32 flex items-center justify-center text-xs text-slate-400">
                      No sessions scheduled
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Announcements & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-6">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <Megaphone className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white">
              Schedule Announcements
            </h3>
          </div>

          <div className="space-y-4">
            <div className="border-l-4 border-l-amber-500 bg-amber-50/70 dark:bg-amber-950/30 border-y border-r border-amber-100 dark:border-amber-900/50 p-4 rounded-r-xl">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-sm text-slate-900 dark:text-white">
                    Room Change: Database Management (TUE)
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                    Moved from Room 301 to Lab 2 due to workstation upgrades. All
                    course materials remain available in the LMS.
                  </p>
                </div>
              </div>
            </div>

            <div className="border-l-4 border-l-blue-500 bg-blue-50/70 dark:bg-blue-950/30 border-y border-r border-blue-100 dark:border-blue-900/50 p-4 rounded-r-xl">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-sm text-slate-900 dark:text-white">
                    Faculty Retreat Notice
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                    Afternoon lectures on Friday are adjusted for the annual
                    university faculty retreat. Library remains open.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-5">
              Weekly Summary
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <span className="text-sm text-slate-600 dark:text-slate-300">
                  Total Events
                </span>
                <span className="font-bold text-xl text-slate-900 dark:text-white">
                  {summary.total}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <span className="text-sm text-slate-600 dark:text-slate-300">
                  Lab Sessions
                </span>
                <span className="font-bold text-xl text-sky-600 dark:text-sky-400">
                  {summary.labs}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                <span className="text-sm text-slate-600 dark:text-slate-300">
                  Workshops &amp; Seminars
                </span>
                <span className="font-bold text-xl text-amber-600 dark:text-amber-400">
                  {summary.workshops}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMonthlyViewOpen(true)}
            className="mt-6 w-full border border-blue-200 dark:border-blue-800 bg-blue-50/50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300 py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-100/70 dark:hover:bg-blue-950/60 flex items-center justify-center gap-2 transition-colors"
          >
            <CalendarDays className="w-4 h-4" />
            View Monthly Overview
          </button>
        </div>
      </div>

      {/* Add Event Modal */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Add Timetable Event"
        subtitle="Schedule a class, lab, meeting, or deadline"
      >
        <form onSubmit={handleAddEvent} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Event Title
              </label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Cloud Architecture Lab"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Weekday
              </label>
              <select
                value={form.day}
                onChange={(e) => setForm({ ...form, day: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              >
                {WEEKDAYS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Time
              </label>
              <input
                type="text"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Location / Room
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Lab 3"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Category &amp; Color
              </label>
              <select
                value={form.category}
                onChange={(e) => {
                  const category = e.target.value;
                  const toneMap = {
                    Lecture: 'blue',
                    Lab: 'sky',
                    Workshop: 'amber',
                    Deadline: 'rose',
                    Meeting: 'slate',
                  };
                  setForm({
                    ...form,
                    category,
                    tone: toneMap[category] || 'blue',
                  });
                }}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl focus:outline-none focus:border-blue-500"
              >
                <option>Lecture</option>
                <option>Lab</option>
                <option>Workshop</option>
                <option>Meeting</option>
                <option>Deadline</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Instructor / Organizer
              </label>
              <input
                type="text"
                value={form.instructor}
                onChange={(e) => setForm({ ...form, instructor: e.target.value })}
                placeholder="e.g. Dr. Elena Vance"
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
              Add to Timetable
            </button>
          </div>
        </form>
      </Modal>

      {/* Monthly Overview Modal */}
      <Modal
        open={monthlyViewOpen}
        onClose={() => setMonthlyViewOpen(false)}
        title="Monthly Schedule Distribution"
        subtitle="Active recurring sessions across weekdays"
        size="sm"
        footer={
          <button
            type="button"
            onClick={() => setMonthlyViewOpen(false)}
            className="px-4 py-2 text-sm font-semibold rounded-xl bg-blue-600 hover:bg-blue-700 text-white"
          >
            Close
          </button>
        }
      >
        <div className="space-y-3">
          {WEEKDAYS.map((day) => (
            <div
              key={day}
              className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800"
            >
              <span className="font-bold text-sm">{day}</span>
              <span className="text-xs font-medium text-slate-500">
                {(eventsByDay[day] || []).length} scheduled session(s)
              </span>
            </div>
          ))}
        </div>
      </Modal>
    </div>
  );
};

export default Schedule;
