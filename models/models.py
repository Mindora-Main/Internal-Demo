from odoo import models, fields, api


class DemoModel(models.Model):
    _name = 'demo.model'
    _description = 'Demo Model'

    name = fields.Char(string='Name', required=True)
    description = fields.Text(string='Description')
    created_at = fields.Datetime(string='Created At', default=fields.Datetime.now)

    @api.constrains('name')
    def _check_name(self):
        for record in self:
            if not record.name:
                raise ValueError('Name cannot be empty')
