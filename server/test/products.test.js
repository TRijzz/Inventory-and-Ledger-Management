const test = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const Product = require('../src/models/Product');

test('Product sackSize validation and updates', async () => {
  // Test invalid sackSize values
  const zeroSack = new Product({ category: 'gem', productId: 'P1', name: 'Test', sackSize: 0 });
  assert.ok((await zeroSack.validate().catch((e) => e)).errors.sackSize);

  const negSack = new Product({ category: 'gem', productId: 'P2', name: 'Test', sackSize: -5 });
  assert.ok((await negSack.validate().catch((e) => e)).errors.sackSize);

  const decSack = new Product({ category: 'gem', productId: 'P3', name: 'Test', sackSize: 2.5 });
  assert.ok((await decSack.validate().catch((e) => e)).errors.sackSize);

  const largeSack = new Product({ category: 'gem', productId: 'P4', name: 'Test', sackSize: 15000 });
  assert.ok((await largeSack.validate().catch((e) => e)).errors.sackSize);

  // Test valid sackSize
  const okSack = new Product({ category: 'gem', productId: 'P5', name: 'Test', sackSize: 5 });
  assert.strictEqual(await okSack.validate(), undefined);
  assert.strictEqual(okSack.sackSize, 5);
});
