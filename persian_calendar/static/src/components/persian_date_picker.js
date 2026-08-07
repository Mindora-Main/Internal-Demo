/** @odoo-module **/

import { Component, useState, useRef, onMounted, onWillUnmount } from "@odoo/owl";
import { registry } from "@web/core/registry";
import { standardFieldProps } from "@web/views/fields/standard_field_props";
import { deserializeDate, deserializeDateTime } from "@web/core/l10n/dates";
import JalaliUtils from "../js/jalali";

// ── lang detection ────────────────────────────────────────────────────────────
function isJalali() {
    if (typeof window.ODOO_LANG_IS_JALALI !== "undefined") return Boolean(window.ODOO_LANG_IS_JALALI);
    try {
        const sl = ((window.odoo || {}).session_info || {}).user_lang || "";
        if (sl) return sl.toLowerCase().startsWith("fa");
    } catch (_) {}
    return (document.documentElement.getAttribute("lang") || "").toLowerCase().startsWith("fa");
}

// ── outside click ─────────────────────────────────────────────────────────────
function useOutsideClick(cb) {
    const ref = useRef("root");
    const h = ev => { if (ref.el && !ref.el.contains(ev.target)) cb(); };
    onMounted(()     => document.addEventListener("mousedown", h));
    onWillUnmount(() => document.removeEventListener("mousedown", h));
}

// ── Popup ─────────────────────────────────────────────────────────────────────
class PersianDatePickerPopup extends Component {
    static template = "persian_date_picker.Popup";
    static props = {
        jalali:   { optional: true },
        type:     String,
        onSelect: Function,
        onClear:  Function,
    };

    setup() {
        const td  = JalaliUtils.today();
        const ini = this.props.jalali || td;
        this.state = useState({
            vy: ini[0], vm: ini[1],
            h: ini[3] || 0, mi: ini[4] || 0, s: ini[5] || 0,
        });
        this.yRef = useRef("yearSelect");
        onMounted(() => {
            const sel = this.yRef.el;
            if (sel && sel.selectedIndex >= 0) {
                sel.scrollTop = Math.max(0, (sel.selectedIndex - 3) * (sel.scrollHeight / sel.options.length));
            }
        });
    }

    get months()  { return JalaliUtils.MONTH_NAMES.map((n, i) => ({ n, i })); }
    get wdays()   { return JalaliUtils.WEEKDAY_SHORT; }
    get years()   { const y = []; for (let i = 1300; i <= 1500; i++) y.push(i); return y; }

    get days() {
        const { vy: jy, vm: jm } = this.state;
        const fw  = JalaliUtils.dayOfWeek(jy, jm, 1);
        const dm  = JalaliUtils.monthLength(jy, jm);
        const td  = JalaliUtils.today();
        const sel = this.props.jalali;
        const r   = [];
        for (let e = 0; e < fw; e++) r.push({ k: "e" + e, d: 0, c: "o_pdp_day o_pdp_empty" });
        for (let d = 1; d <= dm; d++) {
            const iT = td[0] === jy && td[1] === jm && td[2] === d;
            const iS = sel && sel[0] === jy && sel[1] === jm && sel[2] === d;
            const co = (fw + d - 1) % 7;
            let c = "o_pdp_day";
            if (iS) c += " o_pdp_selected"; else if (iT) c += " o_pdp_today";
            if (co === 6 && !iS) c += " o_pdp_friday";
            r.push({ k: "d" + d, d, c });
        }
        return r;
    }

    onM(e) { this.state.vm = +e.target.value; }
    onY(e) { this.state.vy = +e.target.value; }
    prev() { if (this.state.vm === 1) { this.state.vy--; this.state.vm = 12; } else this.state.vm--; }
    next() { if (this.state.vm === 12) { this.state.vy++; this.state.vm = 1; } else this.state.vm++; }
    pick(d) { const { vy: jy, vm: jm, h, mi, s } = this.state; this.props.onSelect([jy, jm, d, h, mi, s]); }
    goToday() { const t = JalaliUtils.today(); this.state.vy = t[0]; this.state.vm = t[1]; this.props.onSelect([t[0], t[1], t[2], this.state.h, this.state.mi, this.state.s]); }
    setTime(e, k) { this.state[k] = Math.max(0, parseInt(e.target.value, 10) || 0); }
}

// ── shared Jalali display helper ──────────────────────────────────────────────
function pad(n) { return String(n).padStart(2, "0"); }

function jalaliDisplayDate(record, fieldName) {
    const v = record.data[fieldName];
    if (!v) return "";
    try {
        const [jy, jm, jd] = JalaliUtils.toJalali(v.year, v.month, v.day);
        return JalaliUtils.format(jy, jm, jd);
    } catch (_) { return ""; }
}

function jalaliDisplayDatetime(record, fieldName) {
    const v = record.data[fieldName];
    if (!v) return "";
    try {
        const [jy, jm, jd] = JalaliUtils.toJalali(v.year, v.month, v.day);
        const h  = v.hour   || 0;
        const mi = v.minute || 0;
        const s  = v.second || 0;
        return `${JalaliUtils.format(jy, jm, jd)} ${pad(h)}:${pad(mi)}:${pad(s)}`;
    } catch (_) { return ""; }
}

// ── Date Field ────────────────────────────────────────────────────────────────
class PersianDateField extends Component {
    static template = "persian_date_picker.DateField";
    static components = { PersianDatePickerPopup };
    static props = { ...standardFieldProps };
    static supportedTypes = ["date"];
    static displayName = "Persian Date";

    // ← این getter برای list/tree/kanban readonly استفاده می‌شه
    static extractProps({ attrs, field }) {
        return { ...standardFieldProps.extractProps?.({ attrs, field }) };
    }

    setup() {
        this.st = useState({ open: false });
        useOutsideClick(() => { this.st.open = false; });
    }

    get v()       { return this.props.record.data[this.props.name]; }
    get jalali()  {
        if (!this.v) return null;
        try { return JalaliUtils.toJalali(this.v.year, this.v.month, this.v.day); }
        catch (_) { return null; }
    }
    // display getter — used in BOTH form (editable) and list (readonly) templates
    get display() {
        return jalaliDisplayDate(this.props.record, this.props.name);
    }
    get isReadonly() { return this.props.readonly; }
    toggle() { if (!this.isReadonly) this.st.open = !this.st.open; }

    onSelect(p) {
        const [jy, jm, jd] = p;
        const [gy, gm, gd] = JalaliUtils.toGregorian(jy, jm, jd);
        this.props.record.update({ [this.props.name]: deserializeDate(`${gy}-${pad(gm)}-${pad(gd)}`) });
        this.st.open = false;
    }
    onClear() { this.props.record.update({ [this.props.name]: false }); this.st.open = false; }
}

// ── Datetime Field ────────────────────────────────────────────────────────────
class PersianDatetimeField extends Component {
    static template = "persian_date_picker.DatetimeField";
    static components = { PersianDatePickerPopup };
    static props = { ...standardFieldProps };
    static supportedTypes = ["datetime"];
    static displayName = "Persian Datetime";

    setup() {
        this.st = useState({ open: false });
        useOutsideClick(() => { this.st.open = false; });
    }

    get v()       { return this.props.record.data[this.props.name]; }
    get jalali()  {
        if (!this.v) return null;
        try {
            const [jy, jm, jd] = JalaliUtils.toJalali(this.v.year, this.v.month, this.v.day);
            return [jy, jm, jd, this.v.hour || 0, this.v.minute || 0, this.v.second || 0];
        } catch (_) { return null; }
    }
    // display getter — used in BOTH form (editable) and list (readonly) templates
    get display() {
        return jalaliDisplayDatetime(this.props.record, this.props.name);
    }
    get isReadonly() { return this.props.readonly; }
    toggle() { if (!this.isReadonly) this.st.open = !this.st.open; }

    onSelect(p) {
        const [jy, jm, jd, h = 0, mi = 0, s = 0] = p;
        const [gy, gm, gd] = JalaliUtils.toGregorian(jy, jm, jd);
        this.props.record.update({ [this.props.name]: deserializeDateTime(`${gy}-${pad(gm)}-${pad(gd)} ${pad(h)}:${pad(mi)}:${pad(s)}`) });
        this.st.open = false;
    }
    onClear() { this.props.record.update({ [this.props.name]: false }); this.st.open = false; }
}

// ── Register ──────────────────────────────────────────────────────────────────
const reg = registry.category("fields");

reg.add("persian_date",     { component: PersianDateField,     supportedTypes: ["date"] });
reg.add("persian_datetime", { component: PersianDatetimeField, supportedTypes: ["datetime"] });

if (isJalali()) {
    reg.add("date",     { component: PersianDateField,     supportedTypes: ["date"] },     { force: true });
    reg.add("datetime", { component: PersianDatetimeField, supportedTypes: ["datetime"] }, { force: true });
}

// ── Patch formatters registry for list/tree readonly cells ────────────────────
// In list view, Odoo renders readonly date cells via the formatter registry
// INSTEAD of mounting a full field component. We must patch those too.
Promise.resolve().then(() => {
    const formatters = registry.category("formatters");

    function gregStrToJalali(str) {
        if (!str) return str;
        const spaceIdx = str.indexOf(" ");
        const datePart = spaceIdx === -1 ? str : str.slice(0, spaceIdx);
        const timePart = spaceIdx === -1 ? ""  : str.slice(spaceIdx);
        const sep   = datePart.includes("/") ? "/" : "-";
        const parts = datePart.split(sep).map(Number);
        if (parts.length !== 3 || parts.some(isNaN)) return str;
        let gy, gm, gd;
        if      (parts[0] > 1500) { [gy, gm, gd] = parts; }
        else if (parts[2] > 1500) { [gm, gd, gy] = parts; }
        else                       { return str; }
        if (gm < 1 || gm > 12 || gd < 1 || gd > 31) return str;
        try {
            const [jy, jm, jd] = JalaliUtils.toJalali(gy, gm, gd);
            return `${jy}${sep}${pad(jm)}${sep}${pad(jd)}${timePart}`;
        } catch (_) { return str; }
    }

    for (const ft of ["date", "datetime"]) {
        if (!formatters.contains(ft)) continue;
        const orig = formatters.get(ft);
        if (orig && !orig.__jalaliPatched) {
            const wrapped = function (value, options) {
                const result = orig(value, options);
                return isJalali() ? gregStrToJalali(result) : result;
            };
            wrapped.__jalaliPatched = true;
            formatters.add(ft, wrapped, { force: true });
        }
    }
});