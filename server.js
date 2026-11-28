require('dotenv').config();
const app = require('./app');
const { verifyDatabaseConnection, pool } = require('./config/db');

const port = Number(process.env.PORT || 5000);

async function start() {
  try {
    await verifyDatabaseConnection();
    const server = app.listen(port, () => console.log(`API listening at http://localhost:${port}`));
    const shutdown = () => server.close(async () => {
      await pool.end();
      process.exit(0);
    });
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (error) {
    console.error('Unable to start. Check your MySQL service and .env settings.', error.message);
    process.exit(1);
  }
}

start();
