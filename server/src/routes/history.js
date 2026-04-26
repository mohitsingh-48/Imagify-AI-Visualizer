/**
 * History Route
 * Returns all past generation records.
 * Supports pagination: ?page=1&limit=10
 */

const express = require('express');
const router = express.Router();
const db = require('../storage/db');

router.get('/', (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const start = (page - 1) * limit;

    const paginated = db.history.slice(start, start + limit);

    res.json({
      total: db.history.length,
      page,
      limit,
      results: paginated
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve history' });
  }
});

module.exports = router;
