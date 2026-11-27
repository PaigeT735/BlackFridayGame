export function toggleVisit({ visited, earned, shopId }) {
  if (visited.includes(shopId)) return { visited: visited.filter(id => id !== shopId), earned, coinsDelta: 0 };
  if (earned.includes(shopId)) return { visited: [...visited, shopId], earned, coinsDelta: 0 };
  return { visited: [...visited, shopId], earned: [...earned, shopId], coinsDelta: 10 };
}

export function redeemDemoReward({ balance, tier, shop, history, id, date }) {
  if (!shop) return { ok: false, error: 'Choose a shop on the map before redeeming a demo reward.' };
  if (![50, 150].includes(tier)) return { ok: false, error: 'Choose an available demo reward tier.' };
  if (balance < tier) return { ok: false, error: `You need ${tier - balance} more coins for this demo reward.` };
  if (history.some(item => item.id === id)) return { ok: false, error: 'This redemption was already submitted.' };
  return { ok: true, balance: balance - tier, reward: { id, tier, shop: shop.name, shopId: shop.id, code: `PIXEL-${id.slice(-5).toUpperCase()}`, date } };
}
