const express = require('express');
const router = express.Router();
const { generateImages } = require('../services/orchestrator');

router.post('/', async (req, res) => {
  const { prompt } = req.body;
  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    return res.status(400).json({ error: 'prompt is required' });
  }
  try {
    const result = await generateImages(prompt.trim());
    res.json(result);
  } catch (err) {
    console.error('Generation error:', err);
    res.status(500).json({ error: 'Image generation failed', detail: err.message });
  }
});

module.exports = router;
