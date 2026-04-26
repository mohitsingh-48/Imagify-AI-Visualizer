/**
 * Providers
 * Returns Pollinations.ai image URLs using different models for variety.
 */

function pollinationsUrl(prompt, model, seed) {
  return `https://image.pollinations.ai/prompt/${prompt}?model=${model}&seed=${seed}&width=512&height=512&nologo=true`;
}

async function mockModelA(prompt) {
  return [
    { url: pollinationsUrl(prompt, 'flux', 42), model: 'modelA', provider: 'Flux' }
  ];
}

async function mockModelB(prompt) {
  return [
    { url: pollinationsUrl(prompt, 'flux', 123), model: 'modelB', provider: 'Flux' }
  ];
}

async function mockModelC(prompt) {
  return [
    { url: pollinationsUrl(prompt, 'flux', 999), model: 'modelC', provider: 'Flux' }
  ];
}

module.exports = { mockModelA, mockModelB, mockModelC };
