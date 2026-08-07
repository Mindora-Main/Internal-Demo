/** @odoo-module **/

/**
 * list_patch.js
 *
 * Patches the Odoo "date" and "datetime" formatters in the registry
 * so that list / tree / kanban views all display Jalali dates
 * when the locale is fa-IR.
 *
 * This is the correct approach for list view because ListRenderer calls
 * registry.category("formatters").get("date") directly — it never goes
 * through DateField.formattedValue or format_utils.getFormattedValue.
 *
 * Path: persian_date_picker/static/src/components/list_patch.js
 */

import { registry } from "@web/core/registry";
import { JalaliUtils } from "@persian_date_picker/jalali";

// ─── helpers ────────────────────────────────────────────────────────────────

function pad(n) { return String(n).padStart(2, "0"); }

function isJalali() {
    try {
        return luxon.DateTime.now().locale === "fa-IR";
    } catch (_) { return false; }
}

/**
 * Convert any Gregorian date string produced by an Odoo formatter to Jalali.
 *
 * Supported patterns
 *   YYYY/MM/DD [HH:mm:ss]
 *   YYYY-MM-DD [HH:mm:ss]
 *   MM/DD/YYYY [HH:mm:ss]   ← en_US locale output
 *   DD/MM/YYYY [HH:mm:ss]   ← some other locales
 */
function toJalaliStr(str) {
    if (!str) return str;

    const spaceIdx = str.indexOf(" ");
    const datePart = spaceIdx === -1 ? str : str.slice(0, spaceIdx);
    const timePart = spaceIdx === -1 ? ""  : str.slice(spaceIdx);   // " HH:mm:ss"

    const sep = datePart.includes("/") ? "/" : "-";
    const parts = datePart.split(sep).map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return str;

    let gy, gm, gd;
    if (parts[0] > 1500) {
        [gy, gm, gd] = parts;          // ISO  YYYY/MM/DD
    } else if (parts[2] > 1500) {
        [gm, gd, gy] = parts;          // en_US MM/DD/YYYY
    } else {
        return str;                     // already Jalali — pass through
    }

    if (gm < 1 || gm > 12 || gd < 1 || gd > 31) return str;

    try {
        const [jy, jm, jd] = JalaliUtils.toJalali(gy, gm, gd);
        return `${jy}${sep}${pad(jm)}${sep}${pad(jd)}${timePart}`;
    } catch (_) {
        return str;
    }
}

// ─── wrap a formatter ───────────────────────────────────────────────────────

function jalaliWrap(originalFn) {
    function wrapped(value, options) {
        const result = originalFn(value, options);
        if (!isJalali()) return result;
        return toJalaliStr(result);
    }
    wrapped.__jalaliPatched = true;
    return wrapped;
}

// ─── patch registry after all modules have loaded ───────────────────────────
// Promise.resolve() defers execution to the next microtask tick,
// after every @odoo-module has finished registering its formatters.

Promise.resolve().then(() => {
    const formatters = registry.category("formatters");

    for (const fieldType of ["date", "datetime"]) {
        if (!formatters.contains(fieldType)) continue;

        const original = formatters.get(fieldType);
        if (original && !original.__jalaliPatched) {
            formatters.add(fieldType, jalaliWrap(original), { force: true });
        }
    }
});