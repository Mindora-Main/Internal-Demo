/** @odoo-module **/

import { patch } from "@web/core/utils/patch";
import { DateField } from "@web/views/fields/date/date_field";
import { DateTimeField } from "@web/views/fields/datetime/datetime_field";
import { normalizePersianDigits } from "./utils";

function isJalaliEnabled(props) {
    return Boolean(props?.record?.context?.use_jalali_calendar || props?.record?.data?.use_jalali_calendar);
}

patch(DateField.prototype, {
    parse(value) {
        return super.parse(normalizePersianDigits(value));
    },
    get formattedValue() {
        return super.formattedValue;
    },
});

patch(DateTimeField.prototype, {
    parse(value) {
        return super.parse(normalizePersianDigits(value));
    },
    get formattedValue() {
        return super.formattedValue;
    },
});
