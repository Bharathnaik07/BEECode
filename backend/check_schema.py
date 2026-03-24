#!/usr/bin/env python3
"""Check database schema"""

from app.database import engine
from sqlalchemy import inspect

inspector = inspect(engine)

print('ACTUAL DATABASE SCHEMA:')
print('=' * 60)

for table_name in inspector.get_table_names():
    print(f'\nTable: {table_name}')
    columns = inspector.get_columns(table_name)
    for col in columns:
        col_type = str(col['type'])
        nullable = 'NULL' if col['nullable'] else 'NOT NULL'
        print(f'  - {col["name"]}: {col_type} ({nullable})')

print('\n' + '=' * 60)
