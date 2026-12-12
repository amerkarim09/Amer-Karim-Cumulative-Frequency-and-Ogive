import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const O = require('../lib.js');
const B = [10, 20, 30, 40, 50];
const F = [4, 6, 10, 5, 5];
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

test('the running totals and the total frequency', () => {
  const r = O.cumulative(B, F, 0);
  assert.deepEqual(r.cumulative, [4, 10, 20, 25, 30]);
  assert.equal(r.total, 30);
  assert.equal(r.count, 5);
});

test('reading the ogive at a cumulative frequency interpolates inside the class', () => {
  const r = O.readAt(B, F, 0, 15);
  near(r.value, 25);
  assert.equal(r.index, 2);
  assert.deepEqual([r.classLower, r.classUpper], [20, 30]);
  near(r.positionInClass, 0.5);
});

test('the median is the value at half the total', () => {
  const q = O.quartiles(B, F, 0);
  near(q.q2, 25);
  assert.deepEqual(q.medianClass, [20, 30]);
});

test('the quartiles and the interquartile range', () => {
  const q = O.quartiles(B, F, 0);
  near(q.q1, 15.833333333, 1e-8);
  near(q.q3, 35);
  near(q.iqr, 19.166666666, 1e-8);
  assert.deepEqual(q.q1Class, [10, 20]);
  assert.deepEqual(q.q3Class, [30, 40]);
});

test('a reading in the first class uses the first lower bound', () => {
  const r = O.readAt(B, F, 0, 2);
  near(r.value, 5);
  assert.equal(r.classLower, 0);
});

test('the ninetieth percentile', () => {
  const r = O.percentile(B, F, 0, 90);
  near(r.value, 44);
  assert.deepEqual([r.classLower, r.classUpper], [40, 50]);
});

test('a target at the very top of the ogive lands on the last bound', () => {
  const r = O.readAt(B, F, 0, 30);
  near(r.value, 50);
});

test('the refusals carry their Arabic messages', () => {
  assert.throws(() => O.cumulative(B, [4, 6, 10, 5], 0), /عدد الحدود لازم يساوي عدد التكرارات/);
  assert.throws(() => O.cumulative([10], [4], 0), /فئتين على الأقل/);
  assert.throws(() => O.cumulative([20, 10], [4, 6], 0), /الحدود لازم تزيد من فئة لفئة/);
  assert.throws(() => O.cumulative(B, [4, -6, 10, 5, 5], 0), /التكرار لازم يكون موجب أو صفر/);
  assert.throws(() => O.cumulative([0, 20], [4, 6], 0), /لازم يكون أكبر من الحد الأدنى/);
  assert.throws(() => O.cumulative(B, [0, 0, 0, 0, 0], 0), /مجموع التكرارات صفر/);
  assert.throws(() => O.readAt(B, F, 0, 31), /بين صفر و 30/);
  assert.throws(() => O.percentile(B, F, 0, 100), /بين صفر و 100/);
  assert.throws(() => O.cumulative(B, F, 'x'), /قيمة غير صالحة/);
});

test('an empty class is skipped instead of dividing by zero', () => {
  const r = O.readAt([10, 20, 30], [5, 0, 5], 0, 6);
  near(r.value, 22);
  assert.equal(r.index, 2);
  assert.equal(r.frequency, 5);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.Ogive.quartiles, 'function');
  near(sandbox.Ogive.quartiles(B, F, 0).q2, 25);
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not interpolate itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /Ogive\.cumulative/);
  assert.match(page, /Ogive\.quartiles/);
  assert.match(page, /Ogive\.percentile/);
  const inline = page.split('<script>')[1] || '';
  assert.doesNotMatch(inline, /cf_before|cfBefore/);
  assert.doesNotMatch(inline, /\* width/);
});
