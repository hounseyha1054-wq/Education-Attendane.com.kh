import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { ArrowLeft, FileQuestion } from 'lucide-react';
import EduManageDashboard from './Layout/EduManageDashboard';
import Dashboard from './page/dashboard';
import Student from './page/student.jsx';
import Teacher from './page/teacher.jsx';
import Classes from './page/classes.jsx';
import Subject from './page/subject.jsx';
import Attendance from './page/attendance.jsx';
import Schedule from './page/schedule.jsx';
import Report from './page/report.jsx';
import Notification from './page/notification.jsx';
import Setting from './page/setting.jsx';

function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center shadow-sm">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
          <FileQuestion className="w-7 h-7" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
          Error 404
        </p>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
          Page Not Found
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
          The page you requested does not exist or has been moved.
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<EduManageDashboard />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="students" element={<Student />} />
        <Route path="teachers" element={<Teacher />} />
        <Route path="classes" element={<Classes />} />
        <Route path="subjects" element={<Subject />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="schedule" element={<Schedule />} />
        <Route path="reports" element={<Report />} />
        <Route path="notifications" element={<Notification />} />
        <Route path="settings" element={<Setting />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
