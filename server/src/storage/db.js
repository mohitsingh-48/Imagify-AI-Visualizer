/**
 * In-Memory Storage
 * Replace with MongoDB + Prisma for production persistence.
 */

module.exports = {
  history: [],
  stats: {
    totalGenerations: 0,
    totalImagesScored: 0
  }
};
