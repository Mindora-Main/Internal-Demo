{
    "name": "Persian Calendar",
    "version": "19.0.1.0.0",
    "category": "Localization",
    "depends": ["base", "web"],
    "data": ["views/res_users_views.xml"],
    "assets": {
        "web.assets_backend": [
            "persian_calendar/static/lib/jalaali-js/jalaali.js",
            "persian_calendar/static/src/js/utils.js",
            "persian_calendar/static/src/js/date_patch.js",
            "persian_calendar/static/src/scss/persian_calendar.scss",
        ],
    },
    "license": "LGPL-3",
    "installable": True,
}
