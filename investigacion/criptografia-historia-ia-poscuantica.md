# Investigación: criptografía, historia, IA y poscuántica

Consulta: **2026-12-12**. Entrega editorial de trabajo, no publicada. La investigación cubre un único tema y se ejecutó directamente, sin nuevas delegaciones. Se leyeron requirements.md, architecture.md y las guías deep-research, writing y research-report. No se abrieron las imágenes prohibidas ni se modificaron catálogo, generador, prototipos, otros artículos, Git o infraestructura.

## Resultado y alcance

El capítulo contiene 6.021 unidades separadas por espacios antes de la bibliografía y 6.213 incluyendo referencias. Es una medida reproducible, no un cómputo lingüístico exacto de palabras. Incluye 18 hitos en la primera tabla, situada bajo el primer h2 con «Cronología». Tiene 18 referencias numéricas, glosario y cinco actividades. Sus cuatro ejemplos originales cubren César, XOR de dos bytes, un acuerdo modular deliberadamente inseguro y SHA-256. Todos se comprobaron con Python.

La parte central explica qué significa «romper» en seis situaciones diferentes. Distingue estructura lingüística de cifrados clásicos, adivinación de contraseñas, canales laterales, distinguidor de rondas reducidas, exposición de claves y ruptura matemática general. La IA clásica no se equipara a computación cuántica. No se presenta una demostración universal de ruptura de AES-256, RSA-2048 o ECC bien utilizados, ni una prueba de imposibilidad futura.

El capítulo no sustituye los capítulos de IA o cuántica. El juego y la imagen corresponden al padre. Se dejó exactamente un marcador `<!-- ILUSTRACION_CRIPTO -->` junto a la explicación de los modelos de amenaza. No se inventó un enlace interno ni se afirmó que el ejercicio local ejecuta IA real.

## Investigación y apertura real de fuentes

La primera ronda localizó y abrió las publicaciones originales y las fichas oficiales. La segunda resolvió las lagunas que cambiaban la explicación: estado de IR 8547 en diciembre de 2026, condiciones experimentales de Gohr y ASCAD, edición vigente de la guía de contraseñas y significado de los estándares poscuánticos. Se usaron búsquedas web reales y fetch de páginas y PDF, no sólo snippets. Para documentos extensos se leyeron las secciones pertinentes de las extracciones completas guardadas por fetch. No se descargaron bases de contraseñas ni se ejecutaron ataques.

Las URL y títulos de las 18 entradas siguientes son idénticos a los de las definiciones Markdown y el JSON. Las fichas y los PDF del mismo estándar se tratan como un documento bibliográfico, no como fuentes independientes para aumentar el recuento.

| ID | Fuente abierta | Evidencia y decisión editorial |
| --- | --- | --- |
| 1 | Communication Theory of Secrecy Systems — https://pages.cs.wisc.edu/~rist/642-spring-2014/shannon-secrecy.pdf | Texto original de Shannon. Se leyeron introducción, secreto perfecto, redundancia y supuestos sobre conocimiento del sistema. Se explica seguridad teórica y práctica sin trasladar cifras de inglés al español. |
| 2 | New Directions in Cryptography — https://ee.stanford.edu/~hellman/publications/24.pdf | Original de noviembre de 1976. Distribución de claves, firmas y contribución reconocida de Merkle. La cuenta modular del capítulo es propia y no se presenta como protocolo seguro. |
| 3 | A Method for Obtaining Digital Signatures and Public-Key Cryptosystems — https://people.csail.mit.edu/rivest/Rsapaper.pdf | Original de RSA. Exponenciación modular, módulo producto de primos y usos históricos. No se presenta RSA escolar sin padding como receta actual. Se usa 1978, año de publicación del artículo, sin afirmar prioridad histórica exclusiva. |
| 4 | Advanced Encryption Standard — https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.197-upd1.pdf | Publicación original de 2001, selección de 2000 y revisión de 2023 sin cambio técnico. Bloques, claves, rondas y advertencias de implementación. Nombres de Daemen/Rijmen y referencia al informe cofirmado por Elaine Barker. |
| 5 | Secure Hash Standard — https://csrc.nist.gov/pubs/fips/180-4/upd1/final | Ficha de agosto de 2015 y PDF completo abierto. SHA-256 produce 256 bits. Se distinguen modificación, autenticación, preimagen y colisión. No se recomienda SHA-1. |
| 6 | The Transport Layer Security Protocol Version 1.3 — https://www.rfc-editor.org/rfc/rfc8446 | Se leyeron establecimiento, CertificateVerify, Finished, registros AEAD, nonces y KeyUpdate. Se explican autenticación del servidor y límites de la protección entre extremos. No se supone que todo TLS utiliza certificados o proporciona idénticas propiedades. |
| 7 | Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode and GMAC — https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-38d.pdf | Secciones de AEAD, unicidad de IV, consideraciones operativas y apéndice A. La condición se formula por clave y a través de instancias, incluidos reinicios. La etiqueta compartida no se confunde con firma pública. |
| 8 | Digital Identity Guidelines: Authentication and Authenticator Management — https://pages.nist.gov/800-63-4/sp800-63b.html | Texto vigente SP 800-63B-4 y ficha oficial abierta. Final de 2025-07-31. Sal, esquema de hash de contraseñas, coste, límites de intentos y diferencias entre ataques conectados y fuera de línea. No se aconseja rotación arbitraria periódica de contraseñas. |
| 9 | Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms on a Quantum Computer — https://arxiv.org/abs/quant-ph/9508027 | Versión ampliada de Shor subida en 1995; el resultado de 1994 también está reconocido en Grover. Se explican condiciones físicas y amenaza a problemas concretos, sin fecha de ruptura. |
| 10 | A fast quantum mechanical algorithm for database search — https://arxiv.org/abs/quant-ph/9605043 | Original de Grover de 1996. Se explica raíz de N como orden de consultas, no como segundos. Costes y condiciones se contextualizan con NIST y no se declara roto AES-128. |
| 11 | Improving Attacks on Round-Reduced Speck32/64 using Deep Learning — https://eprint.iacr.org/2019/037 | Ficha y PDF abiertos. Autor correcto: Aron Gohr, no Arthur. El PDF identifica once de veintidós rondas y textos claros elegidos en un resultado central. También distingue clasificación, rango de clave y recuperación. Se evita extrapolar a AES completo o presentar tiempos experimentales como universales. |
| 12 | PassGAN: A Deep Learning Approach for Password Guessing — https://arxiv.org/abs/1709.00440 | Primera versión 2017-09-01; se abrió el texto ampliado v3 de 2019-02-14. Aprende distribución de contraseñas y genera candidatos. No descifra AES ni invierte hashes de forma universal. Se omiten porcentajes para no mezclar versiones, conjuntos y presupuestos. |
| 13 | Study of Deep Learning Techniques for Side-Channel Analysis and Introduction to ASCAD Database — https://eprint.iacr.org/2018/053 | Ficha y PDF abiertos. Autores de ANSSI y CEA: Benadjila, Prouff, Strullu, Eleonora Cagli y Cécile Dumas. Trazas electromagnéticas de AES enmascarado en microcontrolador. Los experimentos citados estudian una variable sensible concreta; no se afirman recuperación universal de clave completa ni transferencia automática entre dispositivos. |
| 14 | Module-Lattice-Based Key-Encapsulation Mechanism Standard — https://csrc.nist.gov/pubs/fips/203/final | Ficha y PDF abiertos. ML-KEM deriva de CRYSTALS-Kyber y establece un secreto compartido. La ficha muestra estado final de 2024-08-13 y nota de posibles correcciones de 2025-11-17. El PDF advierte que la conformidad no garantiza seguridad del sistema. |
| 15 | Module-Lattice-Based Digital Signature Standard — https://csrc.nist.gov/pubs/fips/204/final | Ficha y PDF abiertos. ML-DSA deriva de CRYSTALS-Dilithium. Final de 2024-08-13, con nota de cuestiones menores actualizada en 2026-07-31. No se confunde aviso de corrección con ruptura criptográfica. |
| 16 | Stateless Hash-Based Digital Signature Standard — https://csrc.nist.gov/pubs/fips/205/final | Ficha y PDF abiertos. SLH-DSA deriva de SPHINCS+, con claves y estructura completa de firma basada en hashes. «Sin estado» se refiere a estado persistente de uso entre firmas, no ausencia de claves o de cálculo. |
| 17 | Transition to Post-Quantum Cryptography Standards — https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf | PDF final de octubre de 2026 y ficha oficial de historial abiertos. La fecha final es 2026-10-27; no se conserva el estado obsoleto de borrador. Autores incluyen Angela Robinson. Se verificaron HNDL, algoritmos simétricos, claves públicas, híbridos, inventario y ámbito de plazos 2030/2035. |
| 18 | Post-Quantum Cryptography PQC — https://csrc.nist.gov/projects/post-quantum-cryptography | Página actualizada el 2026-12-10. Conserva los tres FIPS como base de despliegues y describe Falcon y HQC como seleccionados con estandarización en desarrollo. Se diferencia selección de estándar final. No se inventa fecha de publicación original de la página; published queda vacío. |

## Aperturas auxiliares y enlaces a PDF

Las siguientes aperturas completan el contexto o son representaciones oficiales del mismo documento. No añaden entradas bibliográficas duplicadas al capítulo.

https://csrc.nist.gov/pubs/ir/8547/final confirma el historial: borrador 2024-11-12 y final 2026-10-27. https://csrc.nist.gov/news/2024/postquantum-cryptography-fips-approved confirma la aprobación conjunta de los tres FIPS y sus derivaciones. https://csrc.nist.gov/pubs/fips/197/final confirma que la actualización de 2023 no introdujo cambios técnicos.

https://csrc.nist.gov/pubs/sp/800/63/b/4/final confirma la fecha final 2025-07-31 de la edición de autenticación utilizada. https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.180-4.pdf se abrió para comprobar longitud del resumen y propiedades de SHA-256. https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.203.pdf, https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.204.pdf y https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.205.pdf se abrieron para verificar los mecanismos más allá de sus fichas.

https://csrc.nist.gov/Projects/post-quantum-cryptography/faqs se abrió para contrastar el tratamiento de Grover y las condiciones prácticas de ataque a AES. https://www.nist.gov/cybersecurity/what-post-quantum-cryptography se abrió para contrastar PQC frente a criptografía cuántica; no se trasladaron sus analogías divulgativas de «probar todas las soluciones» al capítulo. La distinción PQC/QKD se explica de forma literal y breve.

La evidencia sobre IA se atribuye a los trabajos primarios PassGAN, Gohr y ASCAD. Los estándares NIST se utilizan para límites de implementación, autenticación y amenaza cuántica. No se atribuye a NIST un veredicto universal sobre las capacidades futuras de IA.

## Extractos completos preservados automáticamente por fetch

Los archivos siguientes son extracciones producidas por la herramienta, no nuevos artefactos editoriales escritos fuera del alcance. Los hallazgos necesarios quedan también resumidos arriba y en supports del JSON, por si esos archivos temporales dejan de estar disponibles.

| Documento | Ruta de extracción |
| --- | --- |
| Shannon | /home/ubuntu/upload/pages.cs.wisc.edu__rist_642-spring-2014_shannon-secrecy.pdf_4c9277fa-9b95-42bf-850f-5553e63a3e11.md |
| Diffie–Hellman | /home/ubuntu/upload/ee.stanford.edu__hellman_publications_24.pdf_caca6489-11cc-43a2-aced-217ea2873981.md |
| RSA | /home/ubuntu/upload/people.csail.mit.edu_rivest_Rsapaper.pdf_b3649ee6-1d43-485e-b856-918cbf923220.md |
| AES | /home/ubuntu/upload/nvlpubs.nist.gov_nistpubs_FIPS_NIST.FIPS.197-upd1.pdf_b7d3fd9e-6da3-404b-a007-af182fa75fc8.md |
| SHA | /home/ubuntu/upload/nvlpubs.nist.gov_nistpubs_FIPS_NIST.FIPS.180-4.pdf_6c5dedb0-83d1-4b4d-a18c-8ec189b6645e.md |
| TLS | /home/ubuntu/upload/www.rfc-editor.org_rfc_rfc8446_0613d7e6-ff69-440a-9b6b-6596bd6c0901.md |
| GCM | /home/ubuntu/upload/nvlpubs.nist.gov_nistpubs_Legacy_SP_nistspecialpublication800-38d.pdf_6b44034e-b1ea-4ea3-99fd-61017850ce7d.md |
| Contraseñas | /home/ubuntu/upload/pages.nist.gov_800-63-4_sp800-63b.html_c776de70-0672-447e-9456-9d4573633f11.md |
| Shor | /home/ubuntu/upload/arxiv.org_abs_quant-ph_9508027_ccb28adf-f537-42c4-9e2e-d1cc34bf9594.md |
| Grover | /home/ubuntu/upload/arxiv.org_abs_quant-ph_9605043_9234dc47-54a1-4441-a6f9-2cf711addef8.md |
| Gohr | /home/ubuntu/upload/eprint.iacr.org_2019_037.pdf_30528173-2c36-4491-95b4-afb9fcf2ea36.md |
| PassGAN | /home/ubuntu/upload/arxiv.org_abs_1709.00440_7dbc92c6-f5b0-4dd3-a790-a4108dc6406a.md |
| ASCAD | /home/ubuntu/upload/eprint.iacr.org_2018_053.pdf_e69f90f7-5ad1-4fa5-b2cc-bcfc035fd210.md |
| ML-KEM | /home/ubuntu/upload/nvlpubs.nist.gov_nistpubs_FIPS_NIST.FIPS.203.pdf_23b5defb-20aa-492e-9501-5775a28ef01b.md |
| ML-DSA | /home/ubuntu/upload/nvlpubs.nist.gov_nistpubs_FIPS_NIST.FIPS.204.pdf_de981324-e62b-4688-9b22-76f6b2121903.md |
| SLH-DSA | /home/ubuntu/upload/nvlpubs.nist.gov_nistpubs_FIPS_NIST.FIPS.205.pdf_b5b579d1-57a3-4be1-aab4-6612c118363a.md |
| IR 8547, transición | /home/ubuntu/upload/nvlpubs.nist.gov_nistpubs_ir_2026_NIST.IR.8547.pdf_602ae82e-05d9-425b-bb5a-c76fa9f74eea.md |
| IR 8547, simétricos | /home/ubuntu/upload/nvlpubs.nist.gov_nistpubs_ir_2026_NIST.IR.8547.pdf_ce85f608-0ea2-458e-ba3b-e8abe7e8b38d.md |

## Cálculos comprobados

Se usó Python 3 de forma local en una llamada puntual, sin guardar un programa de ataque. César: `LA LUNA SALE` con desplazamiento 3 produce `OD OXQD VDOH`; el inverso devuelve el original. `(25+3)%26=2` y `(2-3)%26=25`.

XOR: `48 49 ⊕ A6 3C = EE 75`; `48 4F ⊕ A6 3C = EE 73`; la reversión devuelve `48 49`; ambos XOR entre mensajes y entre cifrados producen `00 06`. Las cadenas HI/HO y el material de dos bytes son públicos y didácticos.

Acuerdo modular: `pow(2,5,29)=3`, `pow(2,9,29)=19`, `pow(19,5,29)=pow(3,9,29)=21`. El capítulo indica expresamente que los parámetros, el resultado y el protocolo de juguete son inseguros y que falta autenticación.

SHA-256: los bytes ASCII sin salto de línea de `LUNA` producen `66f7c3f38607d52236f747252c8feba4866900d6c174ecfd2e0dffbc608b1623`. Los de `LUNA.` producen `8249d05680f7aeb85aabf2986e1c661fd07293b14585d46f983c2b728283fe45`. Son cálculos propios, no vectores copiados de fuentes.

## Comprobaciones y límites de integración

La validación puntual terminó con status ok. Verificó JSON válido, exactamente los diez campos requeridos por entrada, 18 URL únicas completas, fecha accessed uniforme, igualdad exacta de URL y título con cada definición, todos los ID citados y ninguna definición huérfana. Comprobó 18 filas cronológicas, un único marcador de ilustración, ausencia de enlaces Markdown internos o relativos y bloques de código equilibrados. Las aserciones de todos los cálculos pasaron.

No se ejecutó el generador ni las pruebas globales para no interferir con la integración del padre. No se modificó la salida HTML y no se afirmó publicación. El padre debe insertar la imagen conceptual con alternativa y pie, añadir el enlace real del juego y registrar el artículo en sus catálogos cuando proceda.

Para la imagen, la relación conceptual debe conservar tres casos separados: texto clásico con regularidades; contraseñas o implementación que aportan información adicional; y amenaza cuántica a funciones concretas de clave pública. Una GPU o una red neuronal no debe dibujarse como si ejecutara Shor. El juego debe quedar descrito como práctica de criptografía clásica local, no como demostración de IA remota ni ruptura de cifrado moderno.

No se fija una fecha de aparición de una computadora cuántica relevante ni se compara longitud de clave RSA, AES y ECC como si fueran métricas equivalentes. Se omite una historia antigua detallada y no se asignan prioridades de invención no verificadas. Los capítulos existentes de IA y cuántica se conservan sin modificación.
