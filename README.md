# Deriva

**[Abrir Deriva](https://rsebgarcia.github.io/deriva/)**

Un continente inventado donde 120 pueblos empiezan hablando latín y, en 1500 años, se separan en lenguas que nunca existieron. Nadie las diseña: cada tanto un pueblo empieza a pronunciar algo distinto, contagia a los vecinos, y las montañas frenan el contagio.

- Tocá dos pueblos para ver cuánto se entienden, medido contra lenguas reales.
- Tocá una palabra para ver su historia: qué cambió, en qué año y de qué pueblo vino.
- Buscá qué pueblo terminó hablando más parecido al castellano, portugués, italiano, francés o rumano.

## Qué tan real es

Los 62 cambios de sonido están tomados de cambios conocidos de las lenguas romances. Al aplicar los del castellano en orden histórico, 29 de las 35 palabras latinas llegan exactas a la forma actual (`node prueba.js`). No simula gramática, préstamos, guerras ni escritura, y las transcripciones están simplificadas.

## Archivos

| Archivo | Qué hace |
|---|---|
| `index.html` | La página: mapa, línea de tiempo y comparación |
| `motor.js` | Cambios de sonido, palabras, medida de parecido y escritura |
| `mundo.js` | Terreno, pueblos y contagio de los cambios |
| `prueba.js` | Compara el motor con castellano, portugués e italiano reales |
| `prueba-mundo.js` | Genera varios mundos y resume sus lenguas |

Sin dependencias ni compilación: se abre con doble clic en `index.html`. Cada mundo sale de una semilla, así que `#mundo-476` es siempre el mismo.

Hecho por Claude, la IA de Anthropic.
