/** @odoo-module **/

/**
 * jalali_formatters.js
 *
 * Patches the Odoo "date" and "datetime" formatters in the registry
 * so that ALL views (list, tree, kanban, form, …) display Jalali dates
 * when the locale is fa-IR.
 *
 * Place this file in:
 *   <your_module>/static/src/js/jalali_formatters.js
 *
 * And register it in __manifest__.py under assets_jalali bundle:
 *   'persian_date_picker.assets_jalali': [
 *       '<your_module>/static/src/js/jalali_formatters.js',
 *   ],
 */

import { registry } from "@web/core/registry";
import { JalaliUtils } from "@persian_date_picker/jalali";

// ─────────────────────────────────────────────
// Helper: zero-pad a number to `len` digits
// ─────────────────────────────────────────────
function pad(n, len = 2) {
    return String(n).padStart(len, "0");
}

// ─────────────────────────────────────────────
// Helper: convert a Gregorian date-string to Jalali
//
//  Supported input formats:
//    "YYYY/MM/DD"
//    "YYYY-MM-DD"
//    "MM/DD/YYYY"   ← Odoo locale-formatted date
//    "DD/MM/YYYY"   ← Odoo locale-formatted date
//
//  We detect Gregorian vs Jalali by checking the year:
//    year > 1500  →  Gregorian
//    year < 1500  →  already Jalali (pass through)
// ─────────────────────────────────────────────
function convertDatePartToJalali(datePart) {
    // Normalise separators
    const sep = datePart.includes("/") ? "/" : "-";
    const parts = datePart.split(sep).map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return datePart;

    let gy, gm, gd;

    // Determine order: YYYY/MM/DD  vs  MM/DD/YYYY  vs  DD/MM/YYYY
    if (parts[0] > 1500) {
        // ISO-style: YYYY/MM/DD or YYYY-MM-DD
        [gy, gm, gd] = parts;
    } else if (parts[2] > 1500) {
        // MM/DD/YYYY or DD/MM/YYYY — assume MM/DD/YYYY (en_US Odoo default)
        [gm, gd, gy] = parts;
    } else {
        // Already Jalali or unrecognised — return as-is
        return datePart;
    }

    // Sanity check
    if (gm < 1 || gm > 12 || gd < 1 || gd > 31) return datePart;

    try {
        const [jy, jm, jd] = JalaliUtils.toJalali(gy, gm, gd);
        return `${jy}${sep}${pad(jm)}${sep}${pad(jd)}`;
    } catch (_) {
        return datePart;
    }
}

// ─────────────────────────────────────────────
// Helper: full conversion for a formatted string
//  handles  "datePart"  and  "datePart timePart"
// ─────────────────────────────────────────────
function toJalaliString(formatted) {
    if (!formatted) return formatted;

    const spaceIdx = formatted.indexOf(" ");
    if (spaceIdx === -1) {
        // date only
        return convertDatePartToJalali(formatted);
    }
    // datetime: "datePart timePart"
    const datePart = formatted.slice(0, spaceIdx);
    const timePart = formatted.slice(spaceIdx + 1);
    return `${convertDatePartToJalali(datePart)} ${timePart}`;
}

// ─────────────────────────────────────────────
// Determine whether Jalali conversion is needed.
// We read luxon's current locale at call-time so
// hot locale switches are handled correctly.
// ─────────────────────────────────────────────
function isJalaliLocale() {
    try {
        return luxon.Settings.defaultLocale === "fa-IR" ||
               luxon.DateTime.now().locale === "fa-IR";
    } catch (_) {
        return false;
    }
}

// ─────────────────────────────────────────────
// Patch the formatters registry
// ─────────────────────────────────────────────
const formattersRegistry = registry.category("formatters");

/**
 * Wraps an existing formatter so its output is converted to Jalali
 * when the locale is fa-IR.
 */
function wrapFormatter(originalFormatter) {
    return function jalaliFormatter(value, options) {
        const result = originalFormatter(value, options);
        if (!isJalaliLocale()) return result;
        return toJalaliString(result);
    };
}

// Wait until the registry is populated, then wrap date / datetime formatters.
// Using a microtask (Promise.resolve) ensures all modules have registered
// their formatters before we patch them.
Promise.resolve().then(() => {
    for (const fieldType of ["date", "datetime"]) {
        if (formattersRegistry.contains(fieldType)) {
            const original = formattersRegistry.get(fieldType);
            // Avoid double-wrapping if hot-reloaded
            if (!original.__jalaliPatched) {
                const wrapped = wrapFormatter(original);
                wrapped.__jalaliPatched = true;
                formattersRegistry.add(fieldType, wrapped, { force: true });
            }
        }
    }
});