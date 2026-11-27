import test from 'node:test';
import assert from 'node:assert/strict';
import { categoryForSearch, categoryOfTag } from '../src/categories.js';

test('common searches map to the right kind of shop', () => {
  const cases = {
    'wireless headphones': 'electronics', 'iPhone charger': 'electronics', 'running trainers': 'shoes',
    'a desk lamp': 'homeware', 'smartwatch': 'watches', 'gold necklace': 'watches', 'LEGO': 'toys',
    'skincare': 'beauty', 'winter coat': 'clothes', 'sourdough bread': 'bakery', 'flowers': 'florist',
    'football boots': 'shoes', 'paint': 'hardware', 'pan': 'bakery', 'frying pan': 'homeware',
  };
  for (const [q, kind] of Object.entries(cases)) assert.equal(categoryForSearch(q), kind, q);
});

test('unknown searches fall back to all shops', () => {
  assert.equal(categoryForSearch('something unusual'), 'all');
  assert.equal(categoryForSearch(''), 'all');
});

test('OpenStreetMap shop tags map back to groups', () => {
  assert.equal(categoryOfTag('mobile_phone'), 'electronics');
  assert.equal(categoryOfTag('jewelry'), 'watches');
  assert.equal(categoryOfTag('pet'), 'pet');
});
