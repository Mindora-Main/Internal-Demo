/*
 * jalaali-js
 * Jalali (Persian) calendar algorithms for JavaScript
 *
 * Functions:
 *   toJalaali(gy, gm, gd)
 *   toJalaali(date)
 *   toGregorian(jy, jm, jd)
 *   isValidJalaaliDate(jy, jm, jd)
 *   isLeapJalaaliYear(jy)
 *   jalaaliMonthLength(jy, jm)
 *   jalaaliToDateObject(jy, jm, jd, [h], [m], [s], [ms])
 *   jalaaliWeek(jy, jm, jd)
 *   jalCal(jy)
 *
 * Internal helpers:
 *   div, mod, g2d, d2g, j2d, d2j
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else if (typeof define === 'function' && define.amd) {
    define(factory);
  } else {
    root.jalaali = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function div(a, b) {
    return Math.floor(a / b);
  }

  function mod(a, b) {
    return a - Math.floor(a / b) * b;
  }

  function g2d(gy, gm, gd) {
    var d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4)
      + div(153 * mod(gm + 9, 12) + 2, 5)
      + gd - 34840408;
    d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
    return d;
  }

  function d2g(jdn) {
    var j, i, gd, gm, gy;
    j = 4 * jdn + 139361631;
    j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
    i = div(mod(j, 1461), 4) * 5 + 308;
    gd = div(mod(i, 153), 5) + 1;
    gm = mod(div(i, 153), 12) + 1;
    gy = div(j, 1461) - 100100 + div(8 - gm, 6);
    return { gy: gy, gm: gm, gd: gd };
  }

  function jalCal(jy) {
    var breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
    var bl = breaks.length;
    var gy = jy + 621;
    var leapJ = -14;
    var jp = breaks[0];
    var jm, jump, leap, n, i;

    if (jy < jp || jy >= breaks[bl - 1]) {
      throw new Error('Invalid Jalaali year ' + jy);
    }

    for (i = 1; i < bl; i += 1) {
      jm = breaks[i];
      jump = jm - jp;
      if (jy < jm) {
        break;
      }
      leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
      jp = jm;
    }

    n = jy - jp;
    leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
    if (mod(jump, 33) === 4 && jump - n === 4) {
      leapJ += 1;
    }

    var leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
    var march = 20 + leapJ - leapG;

    if (jump - n < 6) {
      n = n - jump + div(jump + 4, 33) * 33;
    }
    leap = mod(mod(n + 1, 33) - 1, 4);
    if (leap === -1) leap = 4;

    return { leap: leap, gy: gy, march: march };
  }

  function j2d(jy, jm, jd) {
    var r = jalCal(jy);
    return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
  }

  function d2j(jdn) {
    var g = d2g(jdn);
    var jy = g.gy - 621;
    var r = jalCal(jy);
    var jdn1f = g2d(r.gy, 3, r.march);
    var k = jdn - jdn1f;
    var jm, jd;

    if (k >= 0) {
      if (k <= 185) {
        jm = 1 + div(k, 31);
        jd = mod(k, 31) + 1;
        return { jy: jy, jm: jm, jd: jd };
      }
      k -= 186;
    } else {
      jy -= 1;
      k += 179;
      if (r.leap === 0) {
        k += 1;
      }
    }

    jm = 7 + div(k, 30);
    jd = mod(k, 30) + 1;
    return { jy: jy, jm: jm, jd: jd };
  }

  function toJalaali(gy, gm, gd) {
    if (Object.prototype.toString.call(gy) === '[object Date]') {
      var date = gy;
      return d2j(g2d(date.getFullYear(), date.getMonth() + 1, date.getDate()));
    }
    return d2j(g2d(gy, gm, gd));
  }

  function toGregorian(jy, jm, jd) {
    return d2g(j2d(jy, jm, jd));
  }

  function isValidJalaaliDate(jy, jm, jd) {
    return jy > 0 && jm > 0 && jm < 13 && jd > 0 && jd <= jalaaliMonthLength(jy, jm);
  }

  function isLeapJalaaliYear(jy) {
    return jalCal(jy).leap === 0;
  }

  function jalaaliMonthLength(jy, jm) {
    if (jm < 1 || jm > 12) return 0;
    if (jm <= 6) return 31;
    if (jm <= 11) return 30;
    return isLeapJalaaliYear(jy) ? 30 : 29;
  }

  function jalaaliToDateObject(jy, jm, jd, h, m, s, ms) {
    var g = toGregorian(jy, jm, jd);
    return new Date(
      g.gy,
      g.gm - 1,
      g.gd,
      h || 0,
      m || 0,
      s || 0,
      ms || 0
    );
  }

  function jalaaliWeek(jy, jm, jd) {
    var g = toGregorian(jy, jm, jd);
    var date = new Date(g.gy, g.gm - 1, g.gd);
    var weekDay = date.getDay();
    var diff = date.getDate() - weekDay + (weekDay === 0 ? -6 : 1);
    var start = new Date(date.setDate(diff));
    var end = new Date(start);
    end.setDate(start.getDate() + 6);
    return {
      start: toJalaali(start),
      end: toJalaali(end),
    };
  }

  return {
    toJalaali: toJalaali,
    toGregorian: toGregorian,
    isValidJalaaliDate: isValidJalaaliDate,
    isLeapJalaaliYear: isLeapJalaaliYear,
    jalaaliMonthLength: jalaaliMonthLength,
    jalaaliToDateObject: jalaaliToDateObject,
    jalaaliWeek: jalaaliWeek,
    jalCal: jalCal,
    j2d: j2d,
    d2j: d2j,
    g2d: g2d,
    d2g: d2g,
    div: div,
    mod: mod,
  };
}));