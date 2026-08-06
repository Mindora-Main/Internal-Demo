# -*- coding: utf-8 -*-
from odoo import fields, models


class ResUsers(models.Model):
    _inherit = 'res.users'

    use_jalali_calendar = fields.Boolean(
        string='Use Jalali Calendar',
        default=True,
        help='Display dates in Jalali format in the web client when enabled.',
    )
