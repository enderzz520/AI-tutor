// Moves the hands of the clock on the page to t (minutes after 12), the way a finger does: first the long hand, then the short one.
async function setClock(page, t) {
  const drag = async (hand, to, r) => {
    const c = await page.evaluate(hand => { const svg = document.querySelector('[data-dial]'), m = svg.getScreenCTM(), v = svg.viewBox.baseVal; return { x: m.e + v.width / 2 * m.a, y: m.f + v.height / 2 * m.d, size: m.a, from: Number(svg.querySelector(hand).getAttribute('transform').match(/[\d.]+/)[0]) }; }, hand);
    const go = deg => page.mouse.move(c.x + r * c.size * Math.sin(deg * Math.PI / 180), c.y - r * c.size * Math.cos(deg * Math.PI / 180));
    await go(c.from); await page.mouse.down();
    await go((c.from + to) / 2); await go(to); await page.mouse.up();
  };
  await drag('.minute', t % 60 * 6, 75);
  await drag('.hour', t / 2, 28);
}
module.exports = { setClock };
