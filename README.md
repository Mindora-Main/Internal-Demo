# Internal Demo Module

Odoo module for internal demonstrations.

## Installation

1. Clone the repository into your Odoo addons directory
2. Restart Odoo
3. Go to Apps and search for "Internal Demo"
4. Click Install

## Structure

- `__manifest__.py` - Module manifest
- `__init__.py` - Module initialization
- `models/` - Business logic models
- `views/` - UI views and templates
- `security/` - Access control rules

## Features

- Demo model with basic fields
- Tree and form views
- Menu integration

## Development

To develop this module:

1. Make changes to the code
2. Restart Odoo with `-d your_database --dev=all` to reload changes
3. Update views in the UI if needed

## License

LGPL-3
