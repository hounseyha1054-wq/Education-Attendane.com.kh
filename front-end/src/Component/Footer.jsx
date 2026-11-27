import React from 'react';
import { Link } from 'react-router-dom';

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shrink-0">
      <div className="px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-blue-600 dark:text-blue-400">
            EduManage Pro
          </span>
          <span>&copy; {currentYear} Academic Attendance Suite.</span>
        </div>

        <div className="flex items-center gap-5">
          <Link
            to="/settings"
            className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            Privacy Policy
          </Link>
          <Link
            to="/settings"
            className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            Terms of Service
          </Link>
          <a
            href="mailto:support@edumanage.com"
            className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
          >
            Help &amp; Support
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
