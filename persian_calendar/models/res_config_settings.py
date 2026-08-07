# -*- coding: utf-8 -*-
from odoo import fields, models

class ResConfigSettings(models.TransientModel):
    _inherit = 'res.config.settings'

    use_jalali_calendar = fields.Boolean(
        string='تقویم جلالی',
        config_parameter='persian_date_picker.use_jalali',
    )
