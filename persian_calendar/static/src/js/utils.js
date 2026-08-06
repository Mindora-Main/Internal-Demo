/** @odoo-module **/

export function normalizePersianDigits(value) {
    if (value === null || value === undefined) {
        return value;
    }
    return String(value)
        .replace(/[۰-۹]/g, (digit) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit)))
        .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)));
}
