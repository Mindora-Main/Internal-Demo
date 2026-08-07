/** @odoo-module **/

import { onWillStart } from "@odoo/owl";
import { loadBundle } from "@web/core/assets";
import { patch } from "@web/core/utils/patch";
import { WebClient } from "@web/webclient/webclient";

patch(WebClient.prototype, {
    setup() {
        super.setup();
        onWillStart(async () => {
            if (luxon.DateTime.now().locale == 'fa-IR') {
                await loadBundle("persian_date_picker.assets_jalali");
            }
        });
    }
});
