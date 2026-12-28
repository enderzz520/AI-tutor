// The questions of the lessons made of steps that need the most room on the screen, for browser-check.js. test/lesson-steps.test.js checks that no lesson can ask for more.
// works: the fullest table for a step done with the hands
const eight = coin => ({ on: Array(8).fill(coin) }), ten = n => [...Array(n).keys()].map(String), THINGS = ['ball', 'kite', 'boat', 'drum', 'hat'];
module.exports = {
  place: {
    together: [{ kind: 'build', h: 6, t: 5, o: 4, look: 'h' }, { kind: 'build', h: 4, t: 6, o: 5, look: 't' }, { kind: 'build', h: 5, t: 4, o: 6, look: 'h' }, { kind: 'ones', h: 4, t: 7, o: 16 }, { kind: 'tens', h: 8, t: 10, o: 8, cards: [9, 0, 8] }, { kind: 'tens', h: 7, t: 10, o: 9, cards: [8, 0, 9] }],
    alone: [{ kind: 'read', h: 9, t: 8, o: 7 }, { kind: 'read', h: 7, t: 9, o: 8 }, { kind: 'read', h: 7, t: 8, o: 9 }, { kind: 'zero', h: 9, t: 0, o: 8 }, { kind: 'zero', h: 8, t: 9, o: 0 }, { kind: 'zero', h: 9, t: 8, o: 0 }, { kind: 'zero', h: 8, t: 0, o: 9 }, { kind: 'many', h: 5, t: 7, o: 16 }],
    works: { 'place-step-build': [{ h: 9, t: 9, o: 9 }, { h: 6, t: 5, o: 9 }], 'place-step-ones': [{ picked: ['0'] }, { picked: ten(16) }], 'place-step-tens': [{ picked: ['0'] }], 'place-step-digits': [{ cards: [9, null, 8] }, { cards: [9, 8, 0] }, { cards: [null, 0, null] }] },
  },
  times: {
    together: [{ kind: 'build', r: 5, c: 6 }, { kind: 'turn', r: 4, c: 7 }, { kind: 'turn', r: 3, c: 7 }, { kind: 'cut', r: 7, c: 8 }, { kind: 'cut', r: 6, c: 8 }],
    alone: [{ kind: 'rows', r: 5, c: 8, thing: 'stickers' }, { kind: 'turned', r: 4, c: 9 }, { kind: 'turned', r: 3, c: 9 }, { kind: 'more', r: 6, c: 9 }],
    works: { 'times-step-build': [{ r: 6, c: 7 }, { r: 5, c: 7 }, { r: 6, c: 5 }], 'times-step-cut': [{ cut: 7 }, { cut: 1 }], 'times-step-turn': [{ turned: true }] },
  },
  pay: {
    together: THINGS.flatMap(thing => [{ exact: true, thing, price: 390, paid: 500 }, { thing, price: 290, paid: 1000 }]),
    alone: THINGS.flatMap(thing => [{ thing, price: 790, paid: 1000 }, { thing, price: 1690, paid: 2000 }]),
    works: { 'pay-step-exact': [eight(200), eight(10), eight(50)], 'pay-step-cents': [eight(50), eight(10)], 'pay-step-next': [eight(50), eight(10)], 'pay-step-dollars': [eight(500), eight(200), { on: [100] }], 'pay-step-write': [{ cents: [20, ...Array(7).fill(10)], dollars: Array(7).fill(100) }, { cents: [50, 20, 10], dollars: Array(7).fill(100) }] },
  },
};
