const express = require('express');
const router = express.Router();
const axios = require('axios');

const cache = new Map();
let queue = Promise.resolve();

function enqueue(url) {
  const task = queue.then(() =>
    axios.get(url, {
      responseType: 'arraybuffer',
      timeout: 90000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'image/jpeg,image/png,image/*'
      }
    }).then(response => {
      const contentType = response.headers['content-type'] || 'image/jpeg';
      console.log(`✓ Fetched ${url.slice(0, 60)} [${contentType}]`);
      return { data: response.data, contentType };
    })
  );
  // next request waits 1s after this one finishes
  queue = task.then(() => new Promise(r => setTimeout(r, 1000))).catch(() => {});
  return task;
}

router.get('/', async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: 'url is required' });

  if (!cache.has(url)) cache.set(url, enqueue(url));

  try {
    const { data, contentType } = await cache.get(url);
    res.set('Content-Type', contentType);
    res.set('Cache-Control', 'public, max-age=86400');
    res.send(data);
  } catch (err) {
    console.error(`✗ Proxy error [${err.response?.status || err.message}]:`, url.slice(0, 80));
    cache.delete(url);
    res.status(502).json({ error: 'Failed to fetch image' });
  }
});

module.exports = router;
