"""Extrae, compila y ejecuta los ejemplos originales C17 en un directorio temporal.

No acepta código de visitantes, no escribe archivos del usuario y no ejecuta
operaciones indefinidas ni pruebas de interrupción de energía.
"""
from pathlib import Path
import json
import os
import re
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'contenidos/lenguaje-c-historia-practica.md'
FLAGS = ['-std=c17', '-Wall', '-Wextra', '-Wpedantic', '-Werror']
EXPECTED_FILES = {
    'hola.c', 'tipos.c', 'bucles.c', 'funciones.c', 'arreglos.c',
    'cadenas.c', 'entrada.c', 'dinamica.c', 'estructuras.c',
    'archivos.c', 'medida.h', 'medida.c', 'modulo.c',
}
EXPECTED = {
    'hola': 'Hola, computo.org\n',
    'bucles': 'total=10\n',
    'funciones': 'puntos=6\n',
    'arreglos': 'cantidad=3 suma=12\n',
    'cadenas': 'nombre=HDD longitud=3\n',
    'dinamica': 'total=6\n',
    'estructuras': '1973: Unix reescrito en C\n',
    'archivos': 'RAM y HDD\n',
    'modulo': 'doble=14\n',
}


def run_checked(command, directory, *, input_text=None):
    environment = dict(os.environ, LC_ALL='C', LANG='C')
    return subprocess.run(command, cwd=directory, input=input_text,
                          text=True, capture_output=True, timeout=15,
                          env=environment, check=False)


def check_examples():
    compiler = shutil.which('gcc')
    if compiler is None:
        raise RuntimeError('Se necesita GCC instalado para comprobar los ejemplos C17.')
    blocks = re.findall(r'^```c\n(.*?)^```\s*$', SOURCE.read_text(), re.M | re.S)
    files = {}
    for block in blocks:
        match = re.match(r'/\* archivo: ([a-z]+\.[ch]) \*/\n', block)
        if match is None:
            raise AssertionError('Un bloque C no tiene identificador de archivo.')
        name = match.group(1)
        if name in files:
            raise AssertionError('Archivo C duplicado: ' + name)
        files[name] = block.rstrip() + '\n'
    if set(files) != EXPECTED_FILES:
        raise AssertionError('El inventario de ejemplos C cambió: ' + str(set(files)))
    cases = 0
    with tempfile.TemporaryDirectory(prefix='computo-c17-') as temporary:
        directory = Path(temporary)
        for name, content in files.items():
            (directory / name).write_text(content)
        programs = sorted(name.removesuffix('.c') for name in files
                          if name.endswith('.c') and name != 'medida.c')
        for program in programs:
            inputs = [program + '.c']
            if program == 'modulo':
                inputs.append('medida.c')
            compiled = run_checked([compiler, *FLAGS, *inputs, '-o', program], directory)
            if compiled.returncode or compiled.stderr:
                raise AssertionError(f'No compila sin advertencias {program}: {compiled.stderr}')
            if program == 'entrada':
                continue
            result = run_checked([str(directory / program)], directory)
            if result.returncode != 0 or result.stderr:
                raise AssertionError(f'Fallo de ejecución {program}: {result.stderr}')
            if program == 'tipos':
                lines = result.stdout.splitlines()
                if len(lines) != 2 or lines[0] != 'contador=3 promedio=2.5':
                    raise AssertionError('Salida de tipos incorrecta: ' + result.stdout)
                match = re.fullmatch(r'char=1 int=(\d+) bits_por_byte=(\d+)', lines[1])
                if match is None or int(match.group(1)) < 1 or int(match.group(2)) < 8:
                    raise AssertionError('Propiedades de tipos inválidas: ' + result.stdout)
            elif result.stdout != EXPECTED[program]:
                raise AssertionError(f'Salida distinta {program}: {result.stdout!r}')
            cases += 1
        for text, output in [('42\n', 'valor=42\n'), ('0\n', 'valor=0\n'),
                             ('100\n', 'valor=100\n'), ('  42 \n', 'valor=42\n'),
                             ('42', 'valor=42\n')]:
            result = run_checked([str(directory / 'entrada')], directory, input_text=text)
            if result.returncode or result.stderr or result.stdout != output:
                raise AssertionError('Entrada válida rechazada: ' + repr(text))
            cases += 1
        for text in ['42x\n', '-1\n', '101\n', '\n', '', '9' * 40 + '\n',
                     '1' * 100 + '\n']:
            result = run_checked([str(directory / 'entrada')], directory, input_text=text)
            if result.returncode != 1 or result.stdout or not result.stderr:
                raise AssertionError('Entrada inválida aceptada: ' + repr(text))
            cases += 1
        # Verifica además las etapas objeto/enlace descritas en el texto.
        for source in ['medida.c', 'modulo.c']:
            result = run_checked([compiler, *FLAGS, '-c', source,
                                  '-o', source.removesuffix('.c') + '.o'], directory)
            if result.returncode or result.stderr:
                raise AssertionError('Error al generar objeto: ' + result.stderr)
        linked = run_checked([compiler, 'medida.o', 'modulo.o', '-o', 'modulo-objetos'], directory)
        if linked.returncode:
            raise AssertionError('Error de enlace: ' + linked.stderr)
        result = run_checked([str(directory / 'modulo-objetos')], directory)
        if result.returncode or result.stdout != EXPECTED['modulo']:
            raise AssertionError('El enlace de objetos no produce el resultado indicado.')
        cases += 1
        version = run_checked([compiler, '--version'], directory).stdout.splitlines()[0]
    return {'compiler': version, 'dialect': 'c17', 'source_blocks': len(files),
            'programs': len(programs), 'execution_cases': cases,
            'warnings': 0, 'temporary_files_only': True}


if __name__ == '__main__':
    print(json.dumps(check_examples(), ensure_ascii=False, indent=2))
