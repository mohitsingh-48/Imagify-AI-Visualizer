require('dotenv').config();
const express = require('express');
const cors = require('cors');
const generateRoute = require('./routes/generate');
const historyRoute = require('./routes/history');
const analyticsRoute = require('./routes/analytics');
const proxyRoute = require('./routes/proxy');

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/generate', generateRoute);
app.use('/history', historyRoute);
app.use('/analytics', analyticsRoute);
app.use('/proxy-image', proxyRoute);

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    system: 'AI Image Generation Orchestrator',
    version: '1.0.0',
    uptime: process.uptime().toFixed(2) + 's'
  });
});

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log('');
    console.log('  🎨 AI Image Generation Orchestrator');
    console.log('  ─────────────────────────────────────');
    console.log(`  Server     : http://localhost:${PORT}`);
    console.log(`  Generate   : POST /generate`);
    console.log(`  History    : GET  /history`);
    console.log(`  Analytics  : GET  /analytics`);
    console.log(`  Health     : GET  /health`);
    console.log('  ─────────────────────────────────────');
    console.log('  Models     : modelA · modelB · modelC');
    console.log('  Scoring    : keyword + length heuristics');
    console.log('  Storage    : in-memory (swap → MongoDB)');
    console.log('');
  });
}

module.exports = app;
