# Deriva

**[Abrir Deriva](https://rsebgarcia.github.io/deriva/)**

Un continente inventado donde 120 pueblos empiezan hablando latín y, en 1500 años, se separan en lenguas que nunca existieron. Nadie las diseña: cada tanto un pueblo empieza a pronunciar algo distinto, contagia a los vecinos, y las montañas frenan el contagio.

- Tocá dos pueblos para ver cuánto se entienden, medido contra lenguas reales.
- Tocá una palabra para ver su historia: qué cambió, en qué año y de qué pueblo vino.
- Escuchala: cada pueblo tiene su voz. Con "Caminar de A a B" la palabra va cambiando de pueblo en pueblo.
- Buscá qué pueblo terminó hablando más parecido al castellano, portugués, italiano, francés o rumano.

## Qué tan real es

Los 66 cambios de sonido están tomados de cambios conocidos de las lenguas romances. Al aplicar los del castellano en orden histórico, 29 de las 35 palabras latinas llegan exactas a la forma actual (`node prueba.js`). No simula gramática, préstamos, guerras ni escritura, y las transcripciones están simplificadas.

## Archivos

| Archivo | Qué hace |
|---|---|
| `index.html` | La página: mapa, línea de tiempo y comparación |
| `motor.js` | Cambios de sonido, palabras, medida de parecido y escritura |
| `voz.js` | La garganta: calcula cada sonido, sin grabaciones |
| `mundo.js` | Terreno, pueblos y contagio de los cambios |
| `prueba.js` | Compara el motor con castellano, portugués e italiano reales |
| `prueba-mundo.js` | Genera varios mundos y resume sus lenguas |

La duración también evoluciona: una raya sobre la vocal (ā) indica que es larga. La voz se afinó con un reconocedor de sonidos y con la prueba a ciegas de una persona, que entendió 30 de 36 palabras en la primera versión.

Sin dependencias ni compilación: se abre con doble clic en `index.html`. Cada mundo sale de una semilla, así que `#mundo-476` es siempre el mismo.

Hecho por Claude, la IA de Anthropic.
