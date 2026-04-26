/**
 * Orchestrator — Core Brain of the System
 *
 * Flow:
 *  1. Call all AI providers in parallel
 *  2. Flatten results into a single image pool
 *  3. Score each image against the prompt
 *  4. Rank by score (descending)
 *  5. Select best image automatically
 *  6. Persist generation to storage
 *  7. Return best + all images
 */

const { v4: uuidv4 } = require('uuid');
const db = require('../storage/db');
const { mockModelA, mockModelB, mockModelC } = require('./providers');
const { scoreImage } = require('./scorer');

async function generateImages(prompt) {
  const results = await Promise.all([
    mockModelA(prompt),
    mockModelB(prompt),
    mockModelC(prompt)
  ]);
  const images = results.flat();

  const scored = images.map(img => ({
    ...img,
    score: scoreImage(prompt, img.url)
  }));

  // Wrap each URL through the proxy so browser never hits Pollinations directly
  const BASE_URL = `http://localhost:${process.env.PORT || 3000}`;
  const withProxy = scored.map(img => ({
    ...img,
    originalUrl: img.url,
    url: `${BASE_URL}/proxy-image?url=${encodeURIComponent(img.url)}`
  }));

  scored.sort((a, b) => b.score - a.score);
  const best = withProxy[withProxy.findIndex(i => i.originalUrl === scored[0].url)] || withProxy[0];

  const generation = {
    id: uuidv4(),
    prompt,
    timestamp: new Date().toISOString(),
    best_model: best.model,
    best_score: best.score,
    images: withProxy
  };
  db.history.push(generation);
  db.stats.totalGenerations += 1;
  db.stats.totalImagesScored += withProxy.length;

  return {
    best_image: best,
    all_images: withProxy,
    meta: {
      total_candidates: withProxy.length,
      best_model: best.model,
      best_score: best.score,
      timestamp: generation.timestamp
    }
  };
}

module.exports = { generateImages };
