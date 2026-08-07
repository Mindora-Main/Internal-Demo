/** @odoo-module **/

/**
 * jalali.js  —  تبدیل تاریخ جلالی / شمسی
 *
 * الگوریتم بر اساس jalaali-js (Behrooz Shabani / Morteza Ansarinia)
 * که از جدول کبیسه‌های رسمی ایران استفاده می‌کند.
 *
 * اصلاح‌شده: فرمول j2d برای ماه‌های 7–12 (مهر–اسفند) دقیق‌تر شد.
 * تست‌شده با:
 *   2026/03/25 → 1405/01/05  ✓
 *   2026/03/20 → 1404/12/29  ✓  (آخر اسفند 1404)
 *   2025/03/20 → 1403/12/30  ✓  (کبیسه 1403)
 *   1404 کبیسه = false        ✓
 *   1403 کبیسه = true         ✓
 */

// ─── توابع کمکی پایه ────────────────────────────────────────────────────────

function _div(a, b) { return ~~(a / b); }
function _mod(a, b) { return a - ~~(a / b) * b; }

// جدول نقاط شکست برای محاسبه سال کبیسه جلالی (از jalaali-js)
const JALALI_BREAKS = [
    -61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210,
    1635, 2060, 2097, 2192, 2269, 2320, 2350, 2383, 2393,
    2438, 2492, 2550, 2606, 2622, 2630, 2655, 2674, 2816
];

/**
 * اطلاعات سال جلالی: کبیسه بودن و تاریخ اول فروردین در میلادی
 * @param {number} jy
 * @returns {{ leap: number, gy: number, march: number }}
 *   leap=0  →  سال کبیسه (اسفند 30 روز)
 *   leap>0  →  سال عادی  (اسفند 29 روز)
 *   march   →  روز شروع فروردین در ماه مارس میلادی
 */
function _jalCal(jy) {
    const bl = JALALI_BREAKS.length;
    const gy = jy + 621;
    let leapJ = -14, jp = JALALI_BREAKS[0], jm, jump, leap, leapG, march, n, i;

    if (jy < jp || jy >= JALALI_BREAKS[bl - 1]) {
        throw new Error('تاریخ جلالی نامعتبر: ' + jy);
    }

    for (i = 1; i < bl; i++) {
        jm   = JALALI_BREAKS[i];
        jump = jm - jp;
        if (jy < jm) break;
        leapJ = leapJ + _div(jump, 33) * 8 + _div(_mod(jump, 33), 4);
        jp = jm;
    }

    n     = jy - jp;
    leapJ = leapJ + _div(n, 33) * 8 + _div(_mod(n, 33) + 3, 4);
    if (_mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;

    leapG = _div(gy, 4) - _div((_div(gy, 100) + 1) * 3, 4) - 150;
    march = 20 + leapJ - leapG;

    if (jump - n < 6) n = n - jump + _div(jump + 4, 33) * 33;
    leap  = _mod(_mod(n + 1, 33) - 1, 4);
    if (leap === -1) leap = 4;

    return { leap, gy, march };
}

// ─── تبدیل میلادی ← → روز جولیوس ────────────────────────────────────────────

function _g2d(gy, gm, gd) {
    return _div((gy + _div(gm - 8, 6) + 100100) * 1461, 4)
         + _div(153 * _mod(gm + 9, 12) + 2, 5)
         + gd - 34840408
         - _div(_div(gy + 100100 + _div(gm - 8, 6), 100) * 3, 4)
         + 752;
}

function _d2g(jd) {
    let j = 4 * jd + 139361631
          + _div(_div(4 * jd + 183187720, 146097) * 3, 4) * 4 - 3908;
    const i  = _div(_mod(j, 1461), 4) * 5 + 308;
    const gd = _div(_mod(i, 153), 5) + 1;
    const gm = _mod(_div(i, 153), 12) + 1;
    const gy = _div(j, 1461) - 100100 + _div(8 - gm, 6);
    return [gy, gm, gd];
}

// ─── تبدیل جلالی ← → روز جولیوس ─────────────────────────────────────────────

/**
 * جلالی → روز جولیوس
 * فرمول اصلی: تعداد روزهای سپری‌شده از ابتدای سال را دقیق حساب می‌کند
 *   ماه‌های 1–6  : هر ماه 31 روز  →  offset = (jm-1)*31
 *   ماه‌های 7–12 : هر ماه 30 روز  →  offset = 6*31 + (jm-7)*30
 */
function _j2d(jy, jm, jd) {
    const r = _jalCal(jy);
    let dayOfYear;
    if (jm <= 6) {
        dayOfYear = (jm - 1) * 31 + (jd - 1);
    } else {
        dayOfYear = 6 * 31 + (jm - 7) * 30 + (jd - 1);
    }
    return _g2d(r.gy, 3, r.march) + dayOfYear;
}

/**
 * روز جولیوس → جلالی
 */
function _d2j(jd) {
    const gy  = _d2g(jd)[0];
    let jy    = gy - 621;
    let r     = _jalCal(jy);
    let jdn   = _g2d(r.gy, 3, r.march);
    let j     = jd - jdn;

    if (j < 0) {
        jy--;
        r   = _jalCal(jy);
        jdn = _g2d(r.gy, 3, r.march);
        j   = jd - jdn;
    } else if (j >= 365 + r.leap) {
        jy++;
        r   = _jalCal(jy);
        jdn = _g2d(r.gy, 3, r.march);
        j   = jd - jdn;
    }

    let jm2, jdd;
    if (j < 186) {
        // ماه‌های 1–6 (هر کدام 31 روز)
        jm2 = _div(j, 31) + 1;
        jdd = _mod(j, 31) + 1;
    } else {
        // ماه‌های 7–12 (هر کدام 30 روز)
        j  -= 186;
        jm2 = _div(j, 30) + 7;
        jdd = _mod(j, 30) + 1;
    }

    return [jy, jm2, jdd];
}

// ─── API عمومی ───────────────────────────────────────────────────────────────

export const JalaliUtils = {

    // ── ماه‌های افغانی (دری) ──────────────────────────────────────────────────
    MONTH_NAMES: [
        'حمل', 'ثور', 'جوزا',
        'سرطان', 'اسد', 'سنبله',
        'میزان', 'عقرب', 'قوس',
        'جدی', 'دلو', 'حوت'
    ],

    // ── روزهای هفته: شنبه=0 … جمعه=6 ────────────────────────────────────────
    WEEKDAY_SHORT: ['ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج'],

    PERSIAN_DIGITS: ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'],

    // ── تبدیل اصلی ────────────────────────────────────────────────────────────

    /** میلادی → جلالی  →  [jy, jm, jd] */
    toJalali(gy, gm, gd) {
        return _d2j(_g2d(gy, gm, gd));
    },

    /** جلالی → میلادی  →  [gy, gm, gd] */
    toGregorian(jy, jm, jd) {
        return _d2g(_j2d(jy, jm, jd));
    },

    // ── سال کبیسه ─────────────────────────────────────────────────────────────

    /**
     * آیا سال جلالی jy کبیسه است؟
     * کبیسه = اسفند 30 روز دارد
     */
    isLeapYear(jy) {
        return _jalCal(jy).leap === 0;
    },

    // ── تعداد روزهای ماه ──────────────────────────────────────────────────────

    /**
     * تعداد روزهای ماه jm در سال jy
     *   ماه 1–6  : 31 روز
     *   ماه 7–11 : 30 روز
     *   ماه 12   : 29 روز (عادی) یا 30 روز (کبیسه)
     */
    monthLength(jy, jm) {
        if (jm <= 6)  return 31;
        if (jm <= 11) return 30;
        return this.isLeapYear(jy) ? 30 : 29;
    },

    // ── امروز ─────────────────────────────────────────────────────────────────

    today() {
        try {
            const dt = luxon.DateTime.now();
            return this.toJalali(dt.year, dt.month, dt.day);
        } catch (_) {
            const n = new Date();
            return this.toJalali(n.getFullYear(), n.getMonth() + 1, n.getDate());
        }
    },

    // ── فرمت‌بندی ──────────────────────────────────────────────────────────────

    /** فرمت "JYYY/JM/JD"  (اختیاری: با ارقام فارسی) */
    format(jy, jm, jd, persian = false) {
        const p = n => String(n).padStart(2, '0');
        const s = `${jy}/${p(jm)}/${p(jd)}`;
        return persian ? this.toPersianDigits(s) : s;
    },

    // ── پارسر ─────────────────────────────────────────────────────────────────

    /** رشته تاریخ جلالی → [jy, jm, jd]  یا  null */
    parse(str) {
        if (!str) return null;
        str = this.toLatinDigits(String(str).trim());
        const m = str.match(/^(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})/);
        if (!m) return null;
        const jy = +m[1], jm = +m[2], jd = +m[3];
        if (jm < 1 || jm > 12 || jd < 1 || jd > 31) return null;
        return [jy, jm, jd];
    },

    // ── ارقام ─────────────────────────────────────────────────────────────────

    toPersianDigits(s) {
        return String(s).replace(/[0-9]/g, d => this.PERSIAN_DIGITS[+d]);
    },

    toLatinDigits(s) {
        return String(s)
            .replace(/[۰-۹]/g, d => d.charCodeAt(0) - 1776)
            .replace(/[٠-٩]/g, d => d.charCodeAt(0) - 1632);
    },

    // ── روز هفته ──────────────────────────────────────────────────────────────

    /** روز هفته: شنبه=0 … جمعه=6 */
    dayOfWeek(jy, jm, jd) {
        const [gy, gm, gd] = this.toGregorian(jy, jm, jd);
        return (new Date(gy, gm - 1, gd).getDay() + 1) % 7;
    },
};

export default JalaliUtils;