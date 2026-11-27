import React, { useState } from 'react';
import {
  Upload,
  Shield,
  Info,
  Sliders,
  ClipboardList,
  ShieldCheck,
  Save,
  RotateCcw,
  ChevronRight,
  KeyRound,
  MonitorSmartphone,
  CheckCircle2,
} from 'lucide-react';
import PageHeader from '../Component/PageHeader';
import Avatar from '../Component/Avatar';
import Modal from '../Component/Modal';
import { useApp } from '../Hook/useApp';

const DEFAULT_CONFIG = {
  universityName: 'EduManage University of Technology',
  academicYear: '2024 - 2025 (Spring)',
  language: 'English (United States)',
  timezone: '(GMT-05:00) Eastern Time',
  lateThreshold: 15,
  absenceThreshold: 30,
  excusedAbsence: true,
  autoNotify: false,
};

const Settings = () => {
  const { darkMode, setDarkMode, showToast } = useApp();
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [securityModal, setSecurityModal] = useState(null);

  const handleSave = () => {
    showToast('System settings saved successfully', 'success');
  };

  const handleReset = () => {
    setConfig(DEFAULT_CONFIG);
    setDarkMode(false);
    showToast('Settings restored to default values', 'info');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="System Settings"
        subtitle="Manage your institution's global configurations and security protocols."
        actions={
          <>
            <button
              type="button"
              onClick={handleReset}
              className="border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-medium transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reset to Default
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl flex items-center gap-2 text-sm font-semibold shadow-xs transition-colors"
            >
              <Save className="w-4 h-4" />
              Save Changes
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* General Information */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 sm:p-7">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 bg-blue-50 dark:bg-blue-950/60 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Info className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                General Information
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Institution branding and active academic term
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  University Name
                </label>
                <input
                  type="text"
                  value={config.universityName}
                  onChange={(e) =>
                    setConfig({ ...config, universityName: e.target.value })
                  }
                  className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  Academic Year
                </label>
                <select
                  value={config.academicYear}
                  onChange={(e) =>
                    setConfig({ ...config, academicYear: e.target.value })
                  }
                  className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
                >
                  <option>2024 - 2025 (Spring)</option>
                  <option>2025 - 2026 (Fall)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
                Institution Logo
              </label>
              <div className="border border-dashed border-slate-300 dark:border-slate-700 rounded-2xl p-6 flex flex-col items-center justify-center bg-slate-50/70 dark:bg-slate-800/40">
                <div className="w-16 h-16 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl flex items-center justify-center mb-3 shadow-2xs">
                  <Shield className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
                  JPG, PNG or SVG. Maximum file size 800KB.
                </p>
                <div className="flex gap-4 mt-4 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() =>
                      showToast('Connect backend /Upload endpoint to upload logo', 'info')
                    }
                    className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Upload New
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast('Logo reset to default shield', 'info')}
                    className="text-rose-600 dark:text-rose-400 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* System Preferences */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 sm:p-7">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 bg-blue-50 dark:bg-blue-950/60 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                System Preferences
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Theme, localization, and regional timezone
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70">
              <div>
                <div className="font-semibold text-sm text-slate-900 dark:text-white">
                  Dark Mode
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Switch interface between light and dark theme
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={darkMode}
                  onChange={() => setDarkMode(!darkMode)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 dark:bg-slate-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300/40 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Default Language
              </label>
              <select
                value={config.language}
                onChange={(e) => setConfig({ ...config, language: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
              >
                <option>English (United States)</option>
                <option>English (United Kingdom)</option>
                <option>Khmer (Cambodia)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Time Zone
              </label>
              <select
                value={config.timezone}
                onChange={(e) => setConfig({ ...config, timezone: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-blue-500"
              >
                <option>(GMT-05:00) Eastern Time</option>
                <option>(GMT+07:00) Indochina Time</option>
                <option>(GMT+00:00) UTC</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Attendance Rules & Security */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 sm:p-7">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 bg-amber-50 dark:bg-amber-950/60 rounded-xl flex items-center justify-center text-amber-600 dark:text-amber-400">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Attendance Rules
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Grace thresholds and automated guardian alerts
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                <div className="flex justify-between items-center mb-3">
                  <span className="font-semibold text-sm">Late Threshold</span>
                  <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full">
                    REQUIRED
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <input
                    type="number"
                    min="1"
                    value={config.lateThreshold}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        lateThreshold: Number(e.target.value),
                      })
                    }
                    className="w-20 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl px-3 py-2 text-center text-xl font-bold focus:outline-none focus:border-blue-500"
                  />
                  <span className="text-xs font-medium text-slate-500">
                    Minutes
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5">
                  Mark as late if arrival exceeds this grace window.
                </p>
              </div>

              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
                <div className="flex justify-between items-center mb-3">
                  <span className="font-semibold text-sm">Absence Cutoff</span>
                  <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full">
                    REQUIRED
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <input
                    type="number"
                    min="5"
                    value={config.absenceThreshold}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        absenceThreshold: Number(e.target.value),
                      })
                    }
                    className="w-20 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded-xl px-3 py-2 text-center text-xl font-bold focus:outline-none focus:border-blue-500"
                  />
                  <span className="text-xs font-medium text-slate-500">
                    Minutes
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5">
                  Automatically mark absent after class starts.
                </p>
              </div>
            </div>

            <div className="space-y-3.5">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.excusedAbsence}
                  onChange={() =>
                    setConfig({
                      ...config,
                      excusedAbsence: !config.excusedAbsence,
                    })
                  }
                  className="mt-1 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <div className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                    Allow Excused Absence Requests
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Enable students to upload medical or academic justifications.
                  </div>
                </div>
              </label>

              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.autoNotify}
                  onChange={() =>
                    setConfig({ ...config, autoNotify: !config.autoNotify })
                  }
                  className="mt-1 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <div className="font-semibold text-sm text-slate-800 dark:text-slate-100">
                    Auto-Notify Guardians
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Send email or SMS alerts immediately on unexcused absence.
                  </div>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Security & Access */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-6 sm:p-7">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-9 h-9 bg-emerald-50 dark:bg-emerald-950/60 rounded-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Security &amp; Access
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Credentials, devices, and 2FA enforcement
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setSecurityModal('password')}
              className="w-full text-left border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-800 rounded-2xl p-4 flex justify-between items-center transition-colors"
            >
              <div className="flex items-center gap-3">
                <KeyRound className="w-5 h-5 text-slate-400" />
                <div>
                  <div className="font-semibold text-sm">Change Password</div>
                  <div className="text-xs text-slate-500">
                    Last updated 45 days ago
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-blue-600" />
            </button>

            <button
              type="button"
              onClick={() => setSecurityModal('sessions')}
              className="w-full text-left border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-800 rounded-2xl p-4 flex justify-between items-center transition-colors"
            >
              <div className="flex items-center gap-3">
                <MonitorSmartphone className="w-5 h-5 text-slate-400" />
                <div>
                  <div className="font-semibold text-sm">Active Sessions</div>
                  <div className="text-xs text-slate-500">
                    2 active browser sessions found
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-blue-600" />
            </button>

            <div className="border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-semibold text-sm">
                    Two-Factor Authentication
                  </div>
                  <div className="text-xs text-slate-500">
                    Authenticator app protection enabled
                  </div>
                </div>
                <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800 px-3 py-1 rounded-full text-[11px] font-bold">
                  ACTIVE
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  showToast('2FA policy is enforced for all administrators', 'info')
                }
                className="mt-3 text-blue-600 dark:text-blue-400 text-xs font-semibold inline-flex items-center gap-1 hover:underline"
              >
                Manage 2FA Methods
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Shared Access Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-4">
          <div className="flex -space-x-2.5">
            <Avatar
              src="https://randomuser.me/api/portraits/women/44.jpg"
              name="Dr. Elena Fisher"
              size="md"
              className="ring-2 ring-white dark:ring-slate-900"
            />
            <Avatar
              src="https://randomuser.me/api/portraits/men/32.jpg"
              name="Admin User"
              size="md"
              className="ring-2 ring-white dark:ring-slate-900"
            />
          </div>
          <div>
            <div className="font-bold text-sm text-slate-900 dark:text-white">
              Shared Administrator Policy
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Global rule updates apply across all 5 institutional administrators.
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold shadow-xs transition-colors shrink-0"
        >
          Commit Global Changes
        </button>
      </div>

      {/* Security Preview Modal */}
      <Modal
        open={Boolean(securityModal)}
        onClose={() => setSecurityModal(null)}
        title={
          securityModal === 'password'
            ? 'Password Policy & Reset'
            : 'Active Administrative Sessions'
        }
        size="sm"
        footer={
          <button
            type="button"
            onClick={() => setSecurityModal(null)}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold"
          >
            Close
          </button>
        }
      >
        {securityModal === 'password' ? (
          <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <p>
              Connect this action to your upcoming backend{' '}
              <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-xs">
                POST /api/auth/change-password
              </code>{' '}
              endpoint using <code className="font-mono text-xs">bcrypt</code>.
            </p>
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 flex items-center gap-2 text-xs font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              Strong password policy enabled (min 12 chars)
            </div>
          </div>
        ) : (
          <div className="space-y-3 text-sm">
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-semibold">Windows • Chrome Desktop</div>
                <div className="text-xs text-slate-400">Current session</div>
              </div>
              <span className="text-xs font-semibold text-emerald-600">Online</span>
            </div>
            <div className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <div className="font-semibold">macOS • Safari</div>
                <div className="text-xs text-slate-400">Last seen 2h ago</div>
              </div>
              <span className="text-xs font-semibold text-slate-400">Idle</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Settings;
