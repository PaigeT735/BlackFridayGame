import test from 'node:test';
import assert from 'node:assert/strict';
import { redeemDemoReward, toggleVisit } from '../src/economy.js';

test('a distinct shop awards exactly ten coins once', () => {
  const first = toggleVisit({ visited: [], earned: [], shopId: 'shop-a' });
  assert.equal(first.coinsDelta, 10);
  const unmarked = toggleVisit({ visited: first.visited, earned: first.earned, shopId: 'shop-a' });
  assert.equal(unmarked.coinsDelta, 0);
  const remarked = toggleVisit({ visited: unmarked.visited, earned: unmarked.earned, shopId: 'shop-a' });
  assert.equal(remarked.coinsDelta, 0);
  assert.deepEqual(remarked.visited, ['shop-a']);
});

test('a different shop can earn its own ten coins', () => {
  const next = toggleVisit({ visited: ['shop-a'], earned: ['shop-a'], shopId: 'shop-b' });
  assert.equal(next.coinsDelta, 10);
  assert.deepEqual(next.earned, ['shop-a', 'shop-b']);
});

test('50 and 150 coin coupons deduct once and save the selected shop', () => {
  for (const tier of [50, 150]) {
    const result = redeemDemoReward({ balance: tier, tier, shop: { id: 'shop-a', name: 'Test shop' }, history: [], id: `coupon-${tier}-abcde`, date: '2026-11-27T00:00:00Z' });
    assert.equal(result.ok, true);
    assert.equal(result.balance, 0);
    assert.equal(result.reward.shopId, 'shop-a');
    assert.equal(result.reward.tier, tier);
    assert.equal(redeemDemoReward({ balance: 0, tier, shop: { id: 'shop-a', name: 'Test shop' }, history: [result.reward], id: result.reward.id, date: '' }).ok, false);
  }
});

test('reward redemption requires a selected shop and enough coins', () => {
  assert.equal(redeemDemoReward({ balance: 150, tier: 50, shop: null, history: [], id: 'coupon-no-shop', date: '' }).ok, false);
  const insufficient = redeemDemoReward({ balance: 40, tier: 50, shop: { id: 'shop-a', name: 'Test shop' }, history: [], id: 'coupon-poor', date: '' });
  assert.equal(insufficient.ok, false);
  assert.match(insufficient.error, /10 more coins/);
});
