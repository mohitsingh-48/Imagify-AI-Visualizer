/**
 * Scoring Engine
 * Evaluates how well a generated image matches the prompt.
 * Uses keyword density + prompt length heuristics as a proxy
 * for semantic similarity (replace with CLIP embeddings in production).
 */

const QUALITY_KEYWORDS = [
  'detailed', 'realistic', 'hd', 'sharp', 'vivid',
  'colorful', 'bright', 'dark', 'cinematic', 'artistic',
  'futuristic', 'fantasy', 'portrait', 'landscape', 'abstract'
];

function scoreImage(prompt, url) {
  const words = prompt.toLowerCase().split(/\s+/);

  // Keyword bonus: prompt contains quality-related words
  const keywordBonus = words.filter(w => QUALITY_KEYWORDS.includes(w)).length * 0.05;

  // Length bonus: longer, more descriptive prompts score higher
  const lengthBonus = Math.min(words.length / 20, 0.3);

  // Model bonus: extract model from URL seed range
  const seedMatch = url.match(/seed=(\d+)/);
  const seed = seedMatch ? parseInt(seedMatch[1]) : 0;
  const modelBonus = seed >= 20000 ? 0.12
    : seed >= 10000 ? 0.08
    : 0.10;

  // Base random component (simulates real model variance)
  const base = 0.4 + Math.random() * 0.3;

  const score = Math.min(base + keywordBonus + lengthBonus + modelBonus, 1.0);
  return parseFloat(score.toFixed(4));
}

module.exports = { scoreImage };
