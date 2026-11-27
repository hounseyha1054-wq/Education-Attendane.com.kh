const { getConnection, closePool } = require('../Config/database');

// Read-only script to list all tables and columns in the current Oracle schema
async function inspectSchema() {
  let connection;
  try {
    connection = await getConnection();
    const result = await connection.execute(
      `SELECT table_name, column_name, data_type, nullable
       FROM user_tab_columns
       ORDER BY table_name, column_id`
    );

    if (!result.rows || result.rows.length === 0) {
      console.log('No tables found in the current schema.');
      return;
    }

    const grouped = {};
    for (const row of result.rows) {
      if (!grouped[row.TABLE_NAME]) {
        grouped[row.TABLE_NAME] = [];
      }
      grouped[row.TABLE_NAME].push(
        `${row.COLUMN_NAME} (${row.DATA_TYPE}${row.NULLABLE === 'N' ? ', NOT NULL' : ''})`
      );
    }

    for (const [table, cols] of Object.entries(grouped)) {
      console.log(`\n=== ${table} ===`);
      for (const col of cols) {
        console.log(`  - ${col}`);
      }
    }
  } finally {
    if (connection) {
      await connection.close();
    }
    await closePool();
  }
}

inspectSchema().catch((err) => {
  console.error('Failed to inspect schema:', err.message);
  process.exit(1);
});
