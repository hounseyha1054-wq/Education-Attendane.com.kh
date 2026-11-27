const { oracledb, getConnection } = require('../Config/database');

// Safely close an Oracle connection in finally blocks
async function safeClose(connection) {
  if (!connection) return;
  try {
    await connection.close();
  } catch (closeErr) {
    console.error('Error closing Oracle connection:', closeErr.message);
  }
}

// Load active classes and subjects for Attendance dropdowns
async function getFilterOptions({ department = null } = {}) {
  let connection;
  try {
    connection = await getConnection();

    const classesSql = department
      ? `SELECT class_id, class_code, class_name, department
         FROM CLASSES
         WHERE department = :department
         ORDER BY department, class_code`
      : `SELECT class_id, class_code, class_name, department
         FROM CLASSES
         ORDER BY department, class_code`;

    const subjectsSql = department
      ? `SELECT subject_id, subject_code, subject_name, department
         FROM SUBJECTS
         WHERE department = :department
         ORDER BY department, subject_code`
      : `SELECT subject_id, subject_code, subject_name, department
         FROM SUBJECTS
         ORDER BY department, subject_code`;

    const binds = department ? { department } : {};

    const classesResult = await connection.execute(classesSql, binds);
    const subjectsResult = await connection.execute(subjectsSql, binds);

    return {
      classes: classesResult.rows || [],
      subjects: subjectsResult.rows || [],
    };
  } finally {
    await safeClose(connection);
  }
}

// Load students in a class together with saved attendance (if any) for that date
async function getAttendanceRoster({ classId, attendanceDate }) {
  let connection;
  try {
    connection = await getConnection();

    const classResult = await connection.execute(
      `SELECT class_id, class_code, class_name, department
       FROM CLASSES
       WHERE class_id = :classId`,
      { classId: Number(classId) }
    );

    const classInfo = classResult.rows?.[0] || null;
    if (!classInfo) {
      return null;
    }

    const rosterResult = await connection.execute(
      `SELECT
         s.student_id,
         s.student_code,
         s.full_name,
         s.program,
         s.status AS student_status,
         a.attendance_id,
         a.subject_id AS saved_subject_id,
         sub.subject_code AS saved_subject_code,
         sub.subject_name AS saved_subject_name,
         a.status AS attendance_status,
         a.arrival_time,
         a.remarks,
         a.marked_by,
         a.updated_by,
         a.updated_at,
         TO_CHAR(a.attendance_date, 'YYYY-MM-DD') AS saved_date
       FROM STUDENTS s
       LEFT JOIN ATTENDANCE a
         ON a.student_id = s.student_id
        AND a.class_id = :classId
        AND a.attendance_date = TO_DATE(:attendanceDate, 'YYYY-MM-DD')
       LEFT JOIN SUBJECTS sub
         ON sub.subject_id = a.subject_id
       WHERE s.class_id = :classId
         AND s.status = 'Active'
       ORDER BY s.student_code`,
      {
        classId: Number(classId),
        attendanceDate,
      }
    );

    const rows = rosterResult.rows || [];

    return {
      classInfo,
      attendanceDate,
      hasSavedRecords: rows.some((r) => r.ATTENDANCE_ID != null),
      students: rows.map((row) => ({
        studentId: row.STUDENT_ID,
        studentCode: row.STUDENT_CODE,
        name: row.FULL_NAME,
        program: row.PROGRAM,
        attendanceId: row.ATTENDANCE_ID || null,
        savedSubjectId: row.SAVED_SUBJECT_ID || null,
        savedSubjectCode: row.SAVED_SUBJECT_CODE || null,
        savedSubjectName: row.SAVED_SUBJECT_NAME || null,
        status: row.ATTENDANCE_STATUS || 'Present',
        arrivalTime: row.ARRIVAL_TIME || '',
        remarks: row.REMARKS || '',
        markedBy: row.MARKED_BY || null,
        updatedBy: row.UPDATED_BY || null,
        updatedAt: row.UPDATED_AT || null,
        isSaved: row.ATTENDANCE_ID != null,
      })),
    };
  } finally {
    await safeClose(connection);
  }
}

// Save or edit attendance in one transaction and record change history
async function saveBatchAttendance({
  classId,
  subjectId,
  attendanceDate,
  actorName,
  records,
}) {
  let connection;
  try {
    connection = await getConnection();

    let createdCount = 0;
    let updatedCount = 0;
    let unchangedCount = 0;

    for (const item of records) {
      const studentId = Number(item.studentId);
      const cleanArrival =
        item.status === 'Late' ? (item.arrivalTime || '').trim() || null : null;
      const cleanRemarks = (item.remarks || '').trim() || null;

      // Check if an attendance record already exists for this student + class + date
      const existingResult = await connection.execute(
        `SELECT attendance_id, subject_id, status, arrival_time, remarks
         FROM ATTENDANCE
         WHERE student_id = :studentId
           AND class_id = :classId
           AND attendance_date = TO_DATE(:attendanceDate, 'YYYY-MM-DD')`,
        {
          studentId,
          classId: Number(classId),
          attendanceDate,
        }
      );

      const existing = existingResult.rows?.[0];

      if (!existing) {
        // Insert new attendance row and capture its ID
        const insertResult = await connection.execute(
          `INSERT INTO ATTENDANCE (
             student_id, class_id, subject_id, attendance_date,
             status, arrival_time, remarks, marked_by, updated_by
           ) VALUES (
             :studentId, :classId, :subjectId, TO_DATE(:attendanceDate, 'YYYY-MM-DD'),
             :status, :arrivalTime, :remarks, :actorName, :actorName
           )
           RETURNING attendance_id INTO :outAttendanceId`,
          {
            studentId,
            classId: Number(classId),
            subjectId: Number(subjectId),
            attendanceDate,
            status: item.status,
            arrivalTime: cleanArrival,
            remarks: cleanRemarks,
            actorName,
            outAttendanceId: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
          },
          { autoCommit: false }
        );

        const newAttendanceId = insertResult.outBinds.outAttendanceId[0];

        await connection.execute(
          `INSERT INTO ATTENDANCE_HISTORY (
             attendance_id, student_id, class_id, subject_id, attendance_date,
             action_type, old_status, new_status, old_arrival_time, new_arrival_time,
             old_remarks, new_remarks, changed_by
           ) VALUES (
             :attendanceId, :studentId, :classId, :subjectId, TO_DATE(:attendanceDate, 'YYYY-MM-DD'),
             'CREATED', NULL, :newStatus, NULL, :newArrivalTime,
             NULL, :newRemarks, :changedBy
           )`,
          {
            attendanceId: newAttendanceId,
            studentId,
            classId: Number(classId),
            subjectId: Number(subjectId),
            attendanceDate,
            newStatus: item.status,
            newArrivalTime: cleanArrival,
            newRemarks: cleanRemarks,
            changedBy: actorName,
          },
          { autoCommit: false }
        );

        createdCount += 1;
      } else {
        // Compare values so we only log history when something actually changed
        const hasChanges =
          existing.STATUS !== item.status ||
          (existing.ARRIVAL_TIME || null) !== cleanArrival ||
          (existing.REMARKS || null) !== cleanRemarks ||
          Number(existing.SUBJECT_ID) !== Number(subjectId);

        if (hasChanges) {
          await connection.execute(
            `UPDATE ATTENDANCE
             SET subject_id = :subjectId,
                 status = :status,
                 arrival_time = :arrivalTime,
                 remarks = :remarks,
                 updated_by = :actorName,
                 updated_at = SYSTIMESTAMP
             WHERE attendance_id = :attendanceId`,
            {
              subjectId: Number(subjectId),
              status: item.status,
              arrivalTime: cleanArrival,
              remarks: cleanRemarks,
              actorName,
              attendanceId: existing.ATTENDANCE_ID,
            },
            { autoCommit: false }
          );

          await connection.execute(
            `INSERT INTO ATTENDANCE_HISTORY (
               attendance_id, student_id, class_id, subject_id, attendance_date,
               action_type, old_status, new_status, old_arrival_time, new_arrival_time,
               old_remarks, new_remarks, changed_by
             ) VALUES (
               :attendanceId, :studentId, :classId, :subjectId, TO_DATE(:attendanceDate, 'YYYY-MM-DD'),
               'UPDATED', :oldStatus, :newStatus, :oldArrivalTime, :newArrivalTime,
               :oldRemarks, :newRemarks, :changedBy
             )`,
            {
              attendanceId: existing.ATTENDANCE_ID,
              studentId,
              classId: Number(classId),
              subjectId: Number(subjectId),
              attendanceDate,
              oldStatus: existing.STATUS,
              newStatus: item.status,
              oldArrivalTime: existing.ARRIVAL_TIME || null,
              newArrivalTime: cleanArrival,
              oldRemarks: existing.REMARKS || null,
              newRemarks: cleanRemarks,
              changedBy: actorName,
            },
            { autoCommit: false }
          );

          updatedCount += 1;
        } else {
          unchangedCount += 1;
        }
      }
    }

    await connection.commit();

    return {
      createdCount,
      updatedCount,
      unchangedCount,
      totalProcessed: records.length,
    };
  } catch (err) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackErr) {
        console.error('Attendance transaction rollback failed:', rollbackErr.message);
      }
    }
    throw err;
  } finally {
    await safeClose(connection);
  }
}

// Fetch change history (who changed what and when)
async function getAttendanceHistory({ classId, attendanceDate, studentId, limit = 50 }) {
  let connection;
  try {
    connection = await getConnection();

    const result = await connection.execute(
      `SELECT
         h.history_id,
         h.attendance_id,
         TO_CHAR(h.attendance_date, 'YYYY-MM-DD') AS attendance_date,
         h.action_type,
         h.old_status,
         h.new_status,
         h.old_arrival_time,
         h.new_arrival_time,
         h.old_remarks,
         h.new_remarks,
         h.changed_by,
         h.changed_at,
         s.student_id,
         s.student_code,
         s.full_name AS student_name,
         c.class_id,
         c.class_code,
         sub.subject_code,
         sub.subject_name
       FROM ATTENDANCE_HISTORY h
       JOIN STUDENTS s ON s.student_id = h.student_id
       JOIN CLASSES c ON c.class_id = h.class_id
       JOIN SUBJECTS sub ON sub.subject_id = h.subject_id
       WHERE (:classId IS NULL OR h.class_id = :classId)
         AND (:attendanceDate IS NULL OR h.attendance_date = TO_DATE(:attendanceDate, 'YYYY-MM-DD'))
         AND (:studentId IS NULL OR h.student_id = :studentId)
       ORDER BY h.changed_at DESC, h.history_id DESC
       FETCH NEXT :limitRows ROWS ONLY`,
      {
        classId: classId ? Number(classId) : null,
        attendanceDate: attendanceDate || null,
        studentId: studentId ? Number(studentId) : null,
        limitRows: Number(limit),
      }
    );

    return (result.rows || []).map((row) => ({
      historyId: row.HISTORY_ID,
      attendanceId: row.ATTENDANCE_ID,
      attendanceDate: row.ATTENDANCE_DATE,
      actionType: row.ACTION_TYPE,
      oldStatus: row.OLD_STATUS,
      newStatus: row.NEW_STATUS,
      oldArrivalTime: row.OLD_ARRIVAL_TIME,
      newArrivalTime: row.NEW_ARRIVAL_TIME,
      oldRemarks: row.OLD_REMARKS,
      newRemarks: row.NEW_REMARKS,
      changedBy: row.CHANGED_BY,
      changedAt: row.CHANGED_AT,
      studentId: row.STUDENT_ID,
      studentCode: row.STUDENT_CODE,
      studentName: row.STUDENT_NAME,
      classId: row.CLASS_ID,
      classCode: row.CLASS_CODE,
      subjectCode: row.SUBJECT_CODE,
      subjectName: row.SUBJECT_NAME,
    }));
  } finally {
    await safeClose(connection);
  }
}

// Fetch recent saved attendance dates so teachers can easily reopen past dates
async function getSavedSessions({ classId, limit = 10 }) {
  let connection;
  try {
    connection = await getConnection();

    const result = await connection.execute(
      `SELECT
         TO_CHAR(a.attendance_date, 'YYYY-MM-DD') AS attendance_date,
         a.class_id,
         c.class_code,
         MAX(a.subject_id) AS subject_id,
         MAX(sub.subject_code) AS subject_code,
         COUNT(*) AS total_records,
         SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) AS present_count,
         SUM(CASE WHEN a.status = 'Late' THEN 1 ELSE 0 END) AS late_count,
         SUM(CASE WHEN a.status = 'Absent' THEN 1 ELSE 0 END) AS absent_count,
         SUM(CASE WHEN a.status = 'Excused' THEN 1 ELSE 0 END) AS excused_count,
         MAX(a.updated_by) KEEP (DENSE_RANK LAST ORDER BY a.updated_at) AS last_updated_by,
         MAX(a.updated_at) AS last_updated_at
       FROM ATTENDANCE a
       JOIN CLASSES c ON c.class_id = a.class_id
       JOIN SUBJECTS sub ON sub.subject_id = a.subject_id
       WHERE (:classId IS NULL OR a.class_id = :classId)
       GROUP BY a.attendance_date, a.class_id, c.class_code
       ORDER BY a.attendance_date DESC
       FETCH NEXT :limitRows ROWS ONLY`,
      {
        classId: classId ? Number(classId) : null,
        limitRows: Number(limit),
      }
    );

    return (result.rows || []).map((row) => ({
      attendanceDate: row.ATTENDANCE_DATE,
      classId: row.CLASS_ID,
      classCode: row.CLASS_CODE,
      subjectId: row.SUBJECT_ID,
      subjectCode: row.SUBJECT_CODE,
      totalRecords: row.TOTAL_RECORDS,
      presentCount: row.PRESENT_COUNT,
      lateCount: row.LATE_COUNT,
      absentCount: row.ABSENT_COUNT,
      excusedCount: row.EXCUSED_COUNT,
      lastUpdatedBy: row.LAST_UPDATED_BY,
      lastUpdatedAt: row.LAST_UPDATED_AT,
    }));
  } finally {
    await safeClose(connection);
  }
}

module.exports = {
  getFilterOptions,
  getAttendanceRoster,
  saveBatchAttendance,
  getAttendanceHistory,
  getSavedSessions,
};
