'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('the page does not call a paid service or a backend', () => {
  const banned = ['api.x.ai', 'XAI_API_KEY', 'i-api-base', '/api/chat', 'vercel', 'webllm', 'huggingface'];
  banned.forEach((word) => {
    assert.equal(html.toLowerCase().includes(word.toLowerCase()), false, word);
  });
  assert.equal(fs.existsSync(path.join(root, 'api')), false);
  assert.equal(fs.existsSync(path.join(root, 'lib')), false);
  assert.equal(fs.existsSync(path.join(root, 'vercel.json')), false);
});

test('the page is the line, and a sent line becomes a picture', () => {
  assert.match(html, /id="cv"/);
  assert.match(html, /beginCinema/);
  assert.match(html, /drawHologram/);
  assert.equal(html.includes('function ask'), false);
  assert.equal(html.includes('fetch('), false);
});
