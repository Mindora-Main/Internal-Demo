import { patch } from "@web/core/utils/patch";
import { registry } from "@web/core/registry";
import { normalizePersianDigits } from "./utils";

const fieldRegistry = registry.category("fields");
const DateField = fieldRegistry.get("date");
const DateTimeField = fieldRegistry.get("datetime");

function isJalaliEnabled(props) {
    return true; 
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
