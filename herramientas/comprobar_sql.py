"""Comprueba los ejemplos originales de SQL sin servidor ni archivos de datos.

Autor de los ejemplos docentes: Roberto para computo.org.
Ejecutar con python3 -m herramientas.comprobar_sql.
"""
from pathlib import Path
import json
import re
import sqlite3

ROOT = Path(__file__).resolve().parents[1]
ARTICLE = ROOT / 'contenidos/bases-datos-modelos-informacion.md'
BLOCK_NAMES = [
    'esquema', 'datos', 'abiertos', 'titulos_por_ejemplar', 'contar',
    'resumen', 'disponibles', 'indices', 'plan', 'cancelar', 'confirmar',
]


def extract_blocks(raw):
    """Extrae todos los bloques publicados, no copias independientes del SQL."""
    found = re.findall(r'```sql\n-- bloque: ([a-z_]+)\n(.*?)```', raw, re.DOTALL)
    names = [name for name, _ in found]
    if names != BLOCK_NAMES or len(found) != raw.count('```sql\n'):
        raise AssertionError(f'Bloques inesperados o no identificados: {names}')
    return dict(found)


def run_block(connection, sql):
    """Ejecuta instrucciones completas conservando transacciones explícitas."""
    pending = ''
    results = []
    for line in sql.splitlines(keepends=True):
        pending += line
        if sqlite3.complete_statement(pending):
            cursor = connection.execute(pending)
            if cursor.description:
                results.append(cursor.fetchall())
            pending = ''
    if pending.strip():
        raise AssertionError('Instrucción SQL incompleta')
    return results


def check_examples():
    blocks = extract_blocks(ARTICLE.read_text(encoding='utf-8'))
    cases = []

    def equal(name, actual, expected):
        if actual != expected:
            raise AssertionError(f'{name}: {actual!r} != {expected!r}')
        cases.append(name)

    with sqlite3.connect(':memory:', isolation_level=None) as connection:
        run_block(connection, blocks['esquema'])
        equal('claves externas activadas', connection.execute('PRAGMA foreign_keys').fetchall(), [(1,)])
        run_block(connection, blocks['datos'])
        equal('datos confirmados', connection.in_transaction, False)
        for table in ('obras', 'ejemplares', 'prestamos'):
            equal(f'filas de {table}', connection.execute(f'SELECT COUNT(*) FROM {table}').fetchall(), [(3,)])
        original_open = [(1, 'A-01', 'Maquinas y memoria'), (3, 'B-01', 'Redes compartidas')]
        equal('prestamos abiertos', run_block(connection, blocks['abiertos']), [original_open])
        equal('duplicados con significado', run_block(connection, blocks['titulos_por_ejemplar']), [
            [('Maquinas y memoria',), ('Maquinas y memoria',), ('Redes compartidas',)]])
        equal('COUNT y NULL', run_block(connection, blocks['contar']), [[(3, 1)]])
        equal('LEFT JOIN conserva obra sin ejemplares', run_block(connection, blocks['resumen']), [[
            (1, 'Maquinas y memoria', 2, 1), (2, 'Redes compartidas', 1, 0),
            (3, 'Archivo sin ejemplares', 0, 0)]])
        equal('disponibilidad inicial', run_block(connection, blocks['disponibles']), [[(102, 'A-02')]])
        equal('igualdad ordinaria con NULL no es verdadera', connection.execute(
            'SELECT prestamo_id FROM prestamos WHERE devolucion = NULL ORDER BY prestamo_id').fetchall(), [])

        failures = [
            ('obra inexistente', "INSERT INTO ejemplares VALUES (900, 999, 'Z-01')", 'FOREIGN KEY'),
            ('signatura repetida', "INSERT INTO ejemplares VALUES (900, 1, 'A-01')", 'UNIQUE'),
            ('titulo ausente', 'INSERT INTO obras VALUES (900, NULL)', 'NOT NULL'),
            ('prestamo abierto duplicado', "INSERT INTO prestamos VALUES (900, 101, '2026-10-04', NULL)", 'UNIQUE'),
            ('referencia obligatoria ausente', "INSERT INTO ejemplares VALUES (900, NULL, 'Z-01')", 'NOT NULL'),
            ('clave primaria repetida', "INSERT INTO obras VALUES (1, 'Otra obra')", 'UNIQUE'),
            ('borrar obra referenciada', 'DELETE FROM obras WHERE obra_id = 1', 'FOREIGN KEY'),
        ]
        for name, statement, expected_error in failures:
            try:
                connection.execute(statement)
            except sqlite3.IntegrityError as exc:
                if expected_error not in str(exc):
                    raise AssertionError(f'{name}: restricción inesperada: {exc}') from exc
                cases.append(name)
            else:
                raise AssertionError(f'No se rechazó: {name}')
        equal('errores no cambian prestamos', run_block(connection, blocks['abiertos']), [original_open])

        run_block(connection, blocks['indices'])
        equal('indices conservan resultado', run_block(connection, blocks['abiertos']), [original_open])
        plans = run_block(connection, blocks['plan'])
        if not plans or not plans[0] or any(len(row) != 4 for row in plans[0]):
            raise AssertionError(f'Plan de SQLite inválido: {plans!r}')
        cases.append('EXPLAIN QUERY PLAN ejecutado')

        run_block(connection, blocks['cancelar'])
        equal('ROLLBACK conserva devolucion ausente', connection.execute(
            'SELECT devolucion FROM prestamos WHERE prestamo_id = 1').fetchall(), [(None,)])
        equal('ROLLBACK conserva abiertos', run_block(connection, blocks['abiertos']), [original_open])
        equal('ROLLBACK termina transaccion', connection.in_transaction, False)
        run_block(connection, blocks['confirmar'])
        equal('COMMIT registra devolucion', connection.execute(
            'SELECT devolucion FROM prestamos WHERE prestamo_id = 1').fetchall(), [('2026-10-12',)])
        equal('COMMIT cambia abiertos', run_block(connection, blocks['abiertos']), [[(3, 'B-01', 'Redes compartidas')]])
        equal('COMMIT libera ejemplar', run_block(connection, blocks['disponibles']), [[(101, 'A-01'), (102, 'A-02')]])
        equal('COMMIT termina transaccion', connection.in_transaction, False)
        equal('integridad referencial final', connection.execute('PRAGMA foreign_key_check').fetchall(), [])
        equal('integridad SQLite final', connection.execute('PRAGMA integrity_check').fetchall(), [('ok',)])
    return {'source_blocks': len(blocks), 'execution_cases': len(cases),
            'sqlite_version': sqlite3.sqlite_version, 'storage': ':memory:', 'cases': cases}


if __name__ == '__main__':
    print(json.dumps(check_examples(), ensure_ascii=False, indent=2))
