# Amer Karim · Cumulative Frequency and Ogive

The running totals of a grouped frequency table, the median and quartiles read off the ogive by interpolation, and the interquartile range. In Arabic.

**Live:** https://amerkarim09.github.io/Amer-Karim-Cumulative-Frequency-and-Ogive/

## What it does

1. **The running totals.** Five classes with their upper bounds and frequencies, plus the lower bound of the first class, give the cumulative frequencies and the total.
2. **Reading the ogive.** `x = lower + (target - cf_before)/f × width` inside the class where the target falls, so the median, `Q₁`, `Q₃` and the interquartile range come out as numbers. For the classes 0–10, 10–20, 20–30, 30–40, 40–50 with frequencies 4, 6, 10, 5, 5 the median is 25, `Q₁` is 15.833333, `Q₃` is 35 and the interquartile range is 19.166666.
3. **Any percentile.** The value where the ogive reaches `p%` of the total, with the class it came from.

Refused in Arabic: mismatched lists, fewer than two classes, bounds that do not increase, a negative frequency, a first class that does not start below its upper bound, a total frequency of zero, a target beyond the total, and a percentage outside 0 to 100.

An empty class is skipped rather than divided by.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Ogive.cumulative([10,20,30,40,50], [4,6,10,5,5], 0).cumulative   // [4,10,20,25,30]
Ogive.quartiles([10,20,30,40,50], [4,6,10,5,5], 0).q2            // 25
Ogive.percentile([10,20,30,40,50], [4,6,10,5,5], 0, 90).value    // 44
```

## Tests

```bash
npm test
```

The 12 tests cover the running totals, the interpolation inside a class, the median at half the total, the quartiles and the interquartile range, a reading in the first class using the first lower bound, the ninetieth percentile, a target at the top of the ogive, every refusal with its Arabic message, an empty class skipped instead of divided by, the library in a bare `vm` context, no duplicate id, and the page loading that same library without interpolating itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
