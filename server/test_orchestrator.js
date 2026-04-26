const { generateImages } = require('./src/services/orchestrator');

console.log('Testing orchestrator...');

generateImages('sunset over mountains').then(r => {
  console.log('SUCCESS');
  console.log('best_model:', r.meta.best_model);
  console.log('candidates:', r.meta.total_candidates);
  console.log('best_score:', r.meta.best_score);
  process.exit(0);
}).catch(e => {
  console.log('ERROR:', e.message);
  console.log('STACK:', e.stack);
  process.exit(1);
});
