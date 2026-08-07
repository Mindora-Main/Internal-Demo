/** @odoo-module **/

/**
 * datetime_field_patch.js
 *
 * Patches the DateTimeField and DateField widgets so that
 * form-view / kanban date displays are shown in Jalali when locale = fa-IR.
 *
 * Path: persian_date_picker/static/src/components/datetime_field_patch.js
 */

import { patch } from "@web/core/utils/patch";
import { DateField, DateTimeField } from "@web/views/fields/datetime/datetime_field";
import { JalaliUtils } from "@persian_date_picker/jalali";

function pad(n) { return String(n).padStart(2, "0"); }

/**
 * Convert any formatted Gregorian date-string produced by Odoo
 * to a Jalali string. Handles:
 *   "YYYY/MM/DD"          →  "JYYY/JM/JD"
 *   "YYYY-MM-DD"          →  "JYYY-JM-JD"
 *   "MM/DD/YYYY HH:mm:ss" →  "JYYY/JM/JD HH:mm:ss"
 */
function gregStrToJalali(str) {
    if (!str) return str;

    // Split off optional time part
    const spaceIdx = str.indexOf(" ");
    const datePart = spaceIdx === -1 ? str : str.slice(0, spaceIdx);
    const timePart = spaceIdx === -1 ? ""  : str.slice(spaceIdx);   // " HH:mm:ss"

    const sep = datePart.includes("/") ? "/" : "-";
    const parts = datePart.split(sep).map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return str;

    let gy, gm, gd;
    if (parts[0] > 1500) {
        [gy, gm, gd] = parts;                  // YYYY/MM/DD
    } else if (parts[2] > 1500) {
        [gm, gd, gy] = parts;                  // MM/DD/YYYY  (en_US Odoo)
    } else {
        return str;                             // already Jalali or unknown
    }

    if (gm < 1 || gm > 12 || gd < 1 || gd > 31) return str;

    try {
        const [jy, jm, jd] = JalaliUtils.toJalali(gy, gm, gd);
        return `${jy}${sep}${pad(jm)}${sep}${pad(jd)}${timePart}`;
    } catch (_) {
        return str;
    }
}

function isJalali() {
    try {
        return luxon.DateTime.now().locale === "fa-IR";
    } catch (_) { return false; }
}

// ── Patch DateField ──────────────────────────────────────────────────────────
patch(DateField.prototype, {
    get formattedValue() {
        const original = super.formattedValue;
        return isJalali() ? gregStrToJalali(original) : original;
    },
});

// ── Patch DateTimeField ──────────────────────────────────────────────────────
patch(DateTimeField.prototype, {
    get formattedValue() {
        const original = super.formattedValue;
        return isJalali() ? gregStrToJalali(original) : original;
    },
});