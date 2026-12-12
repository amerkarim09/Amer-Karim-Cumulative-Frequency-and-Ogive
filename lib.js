(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Ogive = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function check(bounds, freqs, firstLower) {
    if (!Array.isArray(bounds) || !Array.isArray(freqs)) throw new Error('لازم تدخل الحدود والتكرارات');
    if (bounds.length !== freqs.length) throw new Error('عدد الحدود لازم يساوي عدد التكرارات');
    if (bounds.length < 2) throw new Error('لازم تدخل فئتين على الأقل');
    num(firstLower, 'الحد الأدنى للفئة الأولى');
    var i;
    for (i = 0; i < bounds.length; i++) {
      num(bounds[i], 'الحد الأعلى للفئة رقم ' + (i + 1));
      num(freqs[i], 'التكرار رقم ' + (i + 1));
      if (freqs[i] < 0) throw new Error('التكرار لازم يكون موجب أو صفر');
      if (i > 0 && bounds[i] <= bounds[i - 1]) throw new Error('الحدود لازم تزيد من فئة لفئة');
    }
    if (bounds[0] <= firstLower) throw new Error('الحد الأعلى للفئة الأولى لازم يكون أكبر من الحد الأدنى');
    var total = 0;
    for (i = 0; i < freqs.length; i++) total += freqs[i];
    if (total === 0) throw new Error('مجموع التكرارات صفر، فمفيش بيانات');
    return total;
  }

  function cumulative(bounds, freqs, firstLower) {
    var total = check(bounds, freqs, firstLower);
    var running = [], sum = 0, i;
    for (i = 0; i < freqs.length; i++) { sum += freqs[i]; running.push(sum); }
    return { cumulative: running, total: total, count: bounds.length };
  }

  // the value of the variable where the ogive reaches a given cumulative frequency
  function readAt(bounds, freqs, firstLower, target) {
    var total = check(bounds, freqs, firstLower);
    num(target, 'التكرار التراكمي المطلوب');
    if (target < 0 || target > total) {
      throw new Error('التكرار التراكمي المطلوب لازم يكون بين صفر و ' + total);
    }
    var before = 0, i, lower, width, f;
    for (i = 0; i < freqs.length; i++) {
      var after = before + freqs[i];
      if (target <= after) {
        lower = i === 0 ? firstLower : bounds[i - 1];
        width = bounds[i] - lower;
        f = freqs[i];
        if (f === 0) return { value: bounds[i], index: i, classLower: lower, classUpper: bounds[i], frequency: 0 };
        return {
          value: lower + (target - before) / f * width,
          index: i,
          classLower: lower,
          classUpper: bounds[i],
          frequency: f,
          positionInClass: (target - before) / f
        };
      }
      before = after;
    }
    return { value: bounds[bounds.length - 1], index: freqs.length - 1, classLower: bounds[bounds.length - 2], classUpper: bounds[bounds.length - 1], frequency: freqs[freqs.length - 1] };
  }

  function quartiles(bounds, freqs, firstLower) {
    var total = check(bounds, freqs, firstLower);
    var q1 = readAt(bounds, freqs, firstLower, total / 4);
    var q2 = readAt(bounds, freqs, firstLower, total / 2);
    var q3 = readAt(bounds, freqs, firstLower, total * 3 / 4);
    return {
      total: total,
      q1: q1.value,
      q2: q2.value,
      q3: q3.value,
      iqr: q3.value - q1.value,
      medianClass: [q2.classLower, q2.classUpper],
      q1Class: [q1.classLower, q1.classUpper],
      q3Class: [q3.classLower, q3.classUpper]
    };
  }

  function percentile(bounds, freqs, firstLower, p) {
    num(p, 'النسبة المئوية');
    if (p <= 0 || p >= 100) throw new Error('النسبة المئوية لازم تكون بين صفر و 100');
    var total = check(bounds, freqs, firstLower);
    var r = readAt(bounds, freqs, firstLower, total * p / 100);
    return { value: r.value, percentile: p, total: total, classLower: r.classLower, classUpper: r.classUpper };
  }

  return { cumulative: cumulative, readAt: readAt, quartiles: quartiles, percentile: percentile };
}));
