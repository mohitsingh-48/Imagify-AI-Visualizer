/**
 * Analytics Route
 * Provides insights into generation history:
 *  - Total generations
 *  - Average score
 *  - Best performing model
 *  - Top prompts
 *  - Model performance breakdown
 */

const express = require('express');
const router = express.Router();
const db = require('../storage/db');

router.get('/', (req, res) => {
  try {
    const total = db.history.length;
    const allImages = db.history.flatMap(h => h.images);
    const avgScore = allImages.length
      ? allImages.reduce((a, b) => a + b.score, 0) / allImages.length
      : 0;

    // Model performance
    const modelStats = {};
    allImages.forEach(img => {
      if (!modelStats[img.model]) {
        modelStats[img.model] = { count: 0, totalScore: 0 };
      }
      modelStats[img.model].count += 1;
      modelStats[img.model].totalScore += img.score;
    });

    const modelPerformance = Object.entries(modelStats).map(([model, stats]) => ({
      model,
      avg_score: (stats.totalScore / stats.count).toFixed(4),
      images_generated: stats.count
    }));

    // Best model (most wins)
    const modelWins = {};
    db.history.forEach(gen => {
      const winner = gen.best_model;
      modelWins[winner] = (modelWins[winner] || 0) + 1;
    });
    const bestModel = Object.entries(modelWins).sort((a, b) => b[1] - a[1])[0];

    // Top prompts
    const topPrompts = db.history
      .sort((a, b) => b.best_score - a.best_score)
      .slice(0, 5)
      .map(gen => ({
        prompt: gen.prompt,
        score: gen.best_score,
        model: gen.best_model
      }));

    res.json({
      total_generations: total,
      total_images_scored: db.stats.totalImagesScored,
      avg_score: avgScore.toFixed(4),
      best_model: bestModel ? { model: bestModel[0], wins: bestModel[1] } : null,
      model_performance: modelPerformance,
      top_prompts: topPrompts
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve analytics' });
  }
});

module.exports = router;
