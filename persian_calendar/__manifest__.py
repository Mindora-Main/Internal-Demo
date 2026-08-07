# -*- coding: utf-8 -*-
{
    'name': 'Persian Calendar',
    'version': '18.0.13.0.0',
    'category': 'Tools',
    'summary': 'shamsi_calendar',
    'author': 'Mohsen Alizadeh',
    'depends': ['web', 'base_setup'],
    'data': [
        'views/assets.xml',
        'views/res_config_settings_views.xml',
    ],
    'assets': {
        # Always loaded — loader checks locale
        'web.assets_backend': [
            'persian_date_picker/static/src/js/loader.js',
        ],
        # Loaded only when locale = fa-IR
        'persian_date_picker.assets_jalali': [
            # 1. farvardin global FIRST
            'persian_date_picker/static/src/js/farvardin.js',
            # 2. Replace native datetime picker service (shows jalali in native picker)
            'persian_date_picker/static/src/js/datetimepicker_service.js',
            # 3. Format utils for list view
            'persian_date_picker/static/src/js/format_utils.js',
            # 4. Patch DateTimeField display
            'persian_date_picker/static/src/components/datetime_field_patch.js',
            # 5. Patch ListRenderer display
            'persian_date_picker/static/src/components/list_patch.js',
            # 6. CSS for our custom picker widget
            'persian_date_picker/static/src/css/persian_datepicker.css',
            # 7. Our custom Jalali popup widget (optional standalone)
            'persian_date_picker/static/src/js/jalali.js',
            'persian_date_picker/static/src/xml/persian_date_picker.xml',
            'persian_date_picker/static/src/components/persian_date_picker.js',
        ],
    },
    'installable': True,
    'application': False,
    'auto_install': False,
    'license': 'LGPL-3',
}
