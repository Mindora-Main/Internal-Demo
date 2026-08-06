import { patch } from "@web/core/utils/patch";
import { registry } from "@web/core/registry";
import { normalizePersianDigits } from "./utils";
import { session } from "@web/session";

async function patchDateFields() {
    const fieldRegistry = registry.category("fields");
    
    let DateField, DateTimeField;
    const checkWidgets = () => {
        DateField = fieldRegistry.get("date", null);
        DateTimeField = fieldRegistry.get("datetime", null);
        return DateField && DateTimeField;
    };

    if (!checkWidgets()) {
        setTimeout(patchDateFields, 100);
        return;
    }

    patch(DateField.prototype, {
        parse(value) {
            return super.parse(normalizePersianDigits(value));
        }
    });

    patch(DateTimeField.prototype, {
        parse(value) {
            return super.parse(normalizePersianDigits(value));
        }
    });
}

patchDateFields();
