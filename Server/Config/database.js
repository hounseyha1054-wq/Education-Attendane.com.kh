const path = require('path');
const oracledb = require('oracledb');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

// Return query rows as plain JavaScript objects instead of arrays
oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

let pool = null;

function getDbConfig() {
  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD;
  const host = process.env.DB_HOST || '127.0.0.1';
  const port = process.env.DB_PORT || '1522';
  const serviceName = process.env.DB_SERVICE_NAME || process.env.DB_SID;

  const missing = [];
  if (!user) missing.push('DB_USER');
  if (!password) missing.push('DB_PASSWORD');
  if (!serviceName) missing.push('DB_SERVICE_NAME (or DB_SID)');

  if (missing.length > 0) {
    throw new Error(
      `Missing required Oracle environment variables in .env: ${missing.join(', ')}`
    );
  }

  return {
    user,
    password,
    connectString: `${host}:${port}/${serviceName}`,
    poolMin: 2,
    poolMax: 10,
    poolIncrement: 1,
  };
}

async function initPool() {
  if (pool) return pool;
  const config = getDbConfig();
  pool = await oracledb.createPool(config);
  return pool;
}

async function getConnection() {
  if (!pool) {
    await initPool();
  }
  return pool.getConnection();
}

async function closePool() {
  if (pool) {
    await pool.close(10);
    pool = null;
  }
}

async function checkDatabaseHealth() {
  let connection;
  try {
    connection = await getConnection();
    const result = await connection.execute('SELECT 1 AS OK FROM DUAL');
    const row = result.rows?.[0];
    return {
      connected: row?.OK === 1,
      connectString: `${process.env.DB_HOST || '127.0.0.1'}:${process.env.DB_PORT || '1522'}/${process.env.DB_SERVICE_NAME || process.env.DB_SID}`,
    };
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error('Error releasing health-check Oracle connection:', closeErr.message);
      }
    }
  }
}

module.exports = {
  oracledb,
  initPool,
  getConnection,
  closePool,
  checkDatabaseHealth,
};
