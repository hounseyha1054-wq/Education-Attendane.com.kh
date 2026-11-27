const API_BASE = import.meta.env.VITE_API_URL || '';

// Shared fetch helper with JSON parsing and clean error messages
export async function apiRequest(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch {
    throw new Error(
      'Cannot connect to the backend server. Start it with: cd Server && npm run dev'
    );
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || (payload && payload.ok === false)) {
    if (response.status === 502 || response.status === 504) {
      throw new Error(
        'Backend server is offline on port 5000 (HTTP 502). Open a terminal and run: cd Server && npm run dev'
      );
    }

    const detailMsg = payload?.details?.[0]?.message;
    const message =
      detailMsg || payload?.error || `Request failed with status ${response.status}`;
    const err = new Error(message);
    err.status = response.status;
    err.details = payload?.details || [];
    throw err;
  }

  return payload;
}

// Step 1: Attendance APIs
export function getAttendanceOptions() {
  return apiRequest('/api/attendance/options');
}

export function getAttendanceRoster({ classId, date }) {
  const params = new URLSearchParams({ classId: String(classId), date });
  return apiRequest(`/api/attendance/roster?${params.toString()}`);
}

export function saveAttendanceBatch(body) {
  return apiRequest('/api/attendance/save', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export function getAttendanceHistory({ classId, date, studentId, limit = 50 } = {}) {
  const params = new URLSearchParams();
  if (classId) params.set('classId', String(classId));
  if (date) params.set('date', date);
  if (studentId) params.set('studentId', String(studentId));
  if (limit) params.set('limit', String(limit));
  return apiRequest(`/api/attendance/history?${params.toString()}`);
}

export function getAttendanceSessions({ classId, limit = 8 } = {}) {
  const params = new URLSearchParams();
  if (classId) params.set('classId', String(classId));
  if (limit) params.set('limit', String(limit));
  return apiRequest(`/api/attendance/sessions?${params.toString()}`);
}
