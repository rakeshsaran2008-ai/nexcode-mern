const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const { connectDatabase } = require('./config/db');
const { createApp } = require('./app');

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  const mode = await connectDatabase();
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`[API] NexCode MERN Server listening on http://localhost:${PORT} (DB: ${mode})`);
  });
}

start().catch((err) => {
  console.error('[Fatal] Failed to start server:', err);
  process.exit(1);
});
