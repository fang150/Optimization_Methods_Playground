// Run with: node test_sam.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const core = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(core, 'optimizer core script exists');
const context = {
  module: { exports: {} },
  fmt: (value, places = 3) => Number.isFinite(value)
    ? Number(value.toFixed(places)).toString()
    : '—',
};
vm.runInNewContext(core, context);
const { METHODS, M, CONFIG, objective, geometry, compatible, makeRun } = context.module.exports;

assert.equal(METHODS.length, 43);
assert.equal(M.sam.group, 'Sharpness aware');
assert.match(html, /value="sharpflat"/);
assert.match(html, /data-preset="sam"/);

const quadratic = { ...CONFIG, objective: 'quad', domain: 'none', logK: 0,
  samRho: 0, max: 20, x0: [-3.5, 2.5] };
const quadObjective = objective(quadratic);
const quadGeometry = geometry(quadratic);
const plain = makeRun(M.gd, quadratic, quadObjective, quadGeometry);
const zeroRadius = makeRun(M.sam, quadratic, quadObjective, quadGeometry);
assert.equal(plain.hist.length, zeroRadius.hist.length);
for (let step = 0; step < plain.hist.length; step++) {
  for (let axis = 0; axis < 2; axis++) {
    assert.ok(Math.abs(plain.hist[step].x[axis] - zeroRadius.hist[step].x[axis]) < 1e-12);
  }
}
assert.equal(plain.hist[1].counts.g, 1);
assert.equal(zeroRadius.hist[1].counts.g, 2);

const setup = { ...CONFIG, objective: 'sharpflat', domain: 'none',
  samRho: 0.1, x0: [0.45, 0.1], max: 300 };
const surface = objective(setup);
const domain = geometry(setup);
const gd = makeRun(M.gd, setup, surface, domain);
const sam = makeRun(M.sam, setup, surface, domain);
const gdLast = gd.hist.at(-1);
const samLast = sam.hist.at(-1);
assert.ok(gdLast.x[0] > 0.6 && samLast.x[0] < -0.5, 'methods reach different basins');
assert.ok(gdLast.f < samLast.f, 'GD reaches the lower pointwise loss');
assert.ok(samLast.robust < gdLast.robust / 3, 'SAM has lower sampled neighborhood loss');
assert.equal(samLast.counts.g, 2 * (sam.hist.length - 1));
for (const otherDomain of ['box', 'disk', 'diamond', 'l1']) {
  assert.equal(compatible(M.sam, { ...setup, domain: otherDomain }), false);
}

for (const point of [[0.45, 0.1], [-0.7, 0.2], [0.7, -0.5]]) {
  const delta = 1e-5;
  const gradient = surface.g(point);
  const hessian = surface.h(point);
  for (let axis = 0; axis < 2; axis++) {
    const plus = point.slice();
    const minus = point.slice();
    plus[axis] += delta;
    minus[axis] -= delta;
    assert.ok(Math.abs((surface.f(plus) - surface.f(minus)) / (2 * delta)
      - gradient[axis]) < 1e-5, 'analytic gradient');
    for (let row = 0; row < 2; row++) {
      assert.ok(Math.abs((surface.g(plus)[row] - surface.g(minus)[row]) / (2 * delta)
        - hessian[row][axis]) < 1e-4, 'analytic Hessian');
    }
  }
}

console.log('SAM checks passed');
