const attendanceModel = require('../Model/attendanceModel');

// Helper to attach a safe user-facing message (no stack traces or file paths)
function forwardError(next, err, baseMessage) {
  const msg = String(err?.message || '');
  if (msg.includes('ORA-00942')) {
    err.publicMessage = `${baseMessage} (missing Oracle table — run 01_step1_schema.sql)`;
  } else if (msg.includes('ORA-00904')) {
    err.publicMessage = `${baseMessage} (column mismatch — run node Database/inspect-schema.js)`;
  } else if (
    msg.includes('NJS-503') ||
    msg.includes('ORA-12514') ||
    msg.includes('ORA-12541') ||
    msg.includes('ORA-01017')
  ) {
    err.publicMessage = `${baseMessage} (cannot connect to Oracle — check Server/.env)`;
  } else {
    err.publicMessage = baseMessage;
  }
  return next(err);
}

// GET /api/attendance/options
async function getOptions(req, res, next) {
  try {
    const department = req.query.department || null;
    const options = await attendanceModel.getFilterOptions({ department });

    return res.json({
      ok: true,
      data: {
        classes: options.classes.map((c) => ({
          classId: c.CLASS_ID,
          classCode: c.CLASS_CODE,
          className: c.CLASS_NAME,
          department: c.DEPARTMENT,
        })),
        subjects: options.subjects.map((s) => ({
          subjectId: s.SUBJECT_ID,
          subjectCode: s.SUBJECT_CODE,
          subjectName: s.SUBJECT_NAME,
          department: s.DEPARTMENT,
        })),
      },
    });
  } catch (err) {
    return forwardError(next, err, 'Unable to load filter options');
  }
}

// GET /api/attendance/roster?classId=1&date=2026-11-25
async function getRoster(req, res, next) {
  try {
    const { classId, date } = req.query;
    const roster = await attendanceModel.getAttendanceRoster({
      classId,
      attendanceDate: date,
    });

    if (!roster) {
      return res.status(404).json({
        ok: false,
        error: 'Selected class was not found',
      });
    }

    return res.json({
      ok: true,
      data: roster,
    });
  } catch (err) {
    return forwardError(next, err, 'Unable to load attendance roster');
  }
}

// POST /api/attendance/save
async function saveAttendance(req, res, next) {
  try {
    const { classId, subjectId, date, markedBy, records } = req.body;

    // Temporary actor name until Step 2 JWT sets req.user.fullName
    const actorName = (markedBy || '').trim() || 'Teacher';

    const summary = await attendanceModel.saveBatchAttendance({
      classId,
      subjectId,
      attendanceDate: date,
      actorName,
      records,
    });

    return res.json({
      ok: true,
      message: 'Attendance saved successfully',
      data: summary,
    });
  } catch (err) {
    return forwardError(next, err, 'Unable to save attendance records');
  }
}

// GET /api/attendance/history
async function getHistory(req, res, next) {
  try {
    const { classId, date, studentId, limit } = req.query;
    const history = await attendanceModel.getAttendanceHistory({
      classId,
      attendanceDate: date,
      studentId,
      limit: limit || 50,
    });

    return res.json({
      ok: true,
      data: history,
    });
  } catch (err) {
    return forwardError(next, err, 'Unable to load attendance history');
  }
}

// GET /api/attendance/sessions
async function getSessions(req, res, next) {
  try {
    const { classId, limit } = req.query;
    const sessions = await attendanceModel.getSavedSessions({
      classId,
      limit: limit || 10,
    });

    return res.json({
      ok: true,
      data: sessions,
    });
  } catch (err) {
    return forwardError(next, err, 'Unable to load saved attendance sessions');
  }
}

module.exports = {
  getOptions,
  getRoster,
  saveAttendance,
  getHistory,
  getSessions,
};
