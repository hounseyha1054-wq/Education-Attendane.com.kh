const express = require('express');
const { body, query } = require('express-validator');
const attendanceController = require('../Controller/attendanceController');
const { handleValidationErrors } = require('../Middleware/validate');

const router = express.Router();

const VALID_STATUSES = ['Present', 'Late', 'Absent', 'Excused'];

// GET /api/attendance/options -> classes and subjects
router.get('/options', attendanceController.getOptions);

// GET /api/attendance/sessions?classId=1&limit=10 -> recent saved dates
router.get(
  '/sessions',
  [
    query('classId').optional({ values: 'falsy' }).isInt({ min: 1 }).withMessage('classId must be a positive integer'),
    query('limit').optional({ values: 'falsy' }).isInt({ min: 1, max: 50 }).withMessage('limit must be between 1 and 50'),
    handleValidationErrors,
  ],
  attendanceController.getSessions
);

// GET /api/attendance/roster?classId=1&date=2026-11-25
router.get(
  '/roster',
  [
    query('classId').isInt({ min: 1 }).withMessage('Valid classId is required'),
    query('date').isISO8601({ strict: true }).withMessage('date must be YYYY-MM-DD'),
    handleValidationErrors,
  ],
  attendanceController.getRoster
);

// POST /api/attendance/save -> create or update attendance records + history
router.post(
  '/save',
  [
    body('classId').isInt({ min: 1 }).withMessage('Valid classId is required'),
    body('subjectId').isInt({ min: 1 }).withMessage('Valid subjectId is required'),
    body('date').isISO8601({ strict: true }).withMessage('date must be YYYY-MM-DD'),
    body('markedBy').optional().isString().trim().isLength({ max: 120 }).withMessage('markedBy is too long'),
    body('records').isArray({ min: 1 }).withMessage('records must be a non-empty array'),
    body('records.*.studentId').isInt({ min: 1 }).withMessage('Each record needs a valid studentId'),
    body('records.*.status').isIn(VALID_STATUSES).withMessage(`status must be one of: ${VALID_STATUSES.join(', ')}`),
    body('records.*.arrivalTime').custom((value, { req, path }) => {
      const match = path.match(/records\[(\d+)\]/);
      const index = match ? Number(match[1]) : -1;
      const status = index >= 0 ? req.body.records[index]?.status : null;

      if (status === 'Late') {
        if (!value || typeof value !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(value.trim())) {
          throw new Error('Late students require arrivalTime in HH:MM format');
        }
      }
      return true;
    }),
    body('records.*.remarks').optional({ values: 'falsy' }).isString().isLength({ max: 300 }).withMessage('remarks cannot exceed 300 characters'),
    handleValidationErrors,
  ],
  attendanceController.saveAttendance
);

// GET /api/attendance/history?classId=1&date=2026-11-25&studentId=2
router.get(
  '/history',
  [
    query('classId').optional({ values: 'falsy' }).isInt({ min: 1 }).withMessage('classId must be a positive integer'),
    query('date').optional({ values: 'falsy' }).isISO8601({ strict: true }).withMessage('date must be YYYY-MM-DD'),
    query('studentId').optional({ values: 'falsy' }).isInt({ min: 1 }).withMessage('studentId must be a positive integer'),
    query('limit').optional({ values: 'falsy' }).isInt({ min: 1, max: 200 }).withMessage('limit must be between 1 and 200'),
    handleValidationErrors,
  ],
  attendanceController.getHistory
);

module.exports = router;
