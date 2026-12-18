import type { LearningPathDefinition, LessonDefinition, FlashcardItem } from './schemas.js';

export const SEED_LEARNING_PATHS: LearningPathDefinition[] = [
  {
    id: 'path-fundamentals',
    slug: 'fundamentals',
    order: 1,
    titleEs: 'Fundamentos de Programación',
    titleEn: 'Programming Fundamentals',
    descriptionEs:
      'Empieza desde cero absoluto: variables, lógica condicional, ciclos, funciones, estructuras básicas y tus primeros programas en JavaScript y Python.',
    descriptionEn:
      'Start from zero: variables, conditional logic, loops, functions, core data structures, and your first programs in JavaScript and Python.',
    level: 'BEGINNER',
    icon: 'terminal',
    estimatedHours: 12,
    isPremium: false,
    modules: [
      {
        id: 'mod-fund-1',
        slug: 'logica-y-variables',
        pathSlug: 'fundamentals',
        order: 1,
        titleEs: 'Lógica, Variables y Decisiones',
        titleEn: 'Logic, Variables & Decisions',
        descriptionEs: 'Domina cómo piensa un programa, almacena datos y toma decisiones.',
        descriptionEn: 'Master how programs store data and make decisions.',
        lessons: [
          {
            id: 'les-variables-tipos',
            slug: 'variables-y-tipos',
            moduleSlug: 'logica-y-variables',
            pathSlug: 'fundamentals',
            order: 1,
            titleEs: 'Variables, Constantes y Tipos de Datos',
            titleEn: 'Variables, Constants & Data Types',
            summaryEs: 'Aprende a declarar datos con const/let y transformar valores de forma segura.',
            summaryEn: 'Learn to declare data with const/let and transform values safely.',
            videoUrl: 'https://www.youtube.com/embed/W6NZfCO5SIk',
            xpReward: 60,
            estimatedMinutes: 15,
            bodyEs: `# Variables, Constantes y Tipos de Datos

Una **variable** es un contenedor con nombre que guarda un valor en memoria durante la ejecución de tu programa.

## Regla de oro en JavaScript moderno
- Usa \`const\` por defecto cuando el valor no necesite reasignarse.
- Usa \`let\` únicamente cuando la variable deba cambiar (por ejemplo, un contador).
- Evita \`var\` en código moderno por su alcance confuso.

\`\`\`javascript
const nombre = "Program-Academy";
let puntos = 100;
puntos = puntos + 50; // 150
\`\`\`

## Tipos primitivos esenciales
1. **string**: texto (\`"Hola"\`)
2. **number**: enteros y decimales (\`42\`, \`3.14\`)
3. **boolean**: verdadero o falso (\`true\`, \`false\`)
4. **null / undefined**: ausencia de valor

> **Reto práctico:** En el editor de la derecha implementa \`calcularTotal(precio, cantidad)\` devolviendo el subtotal multiplicado con 2 decimales numéricos.`,
            bodyEn: `# Variables, Constants & Data Types

A **variable** is a named container holding a value in memory while your program runs.

## Modern JavaScript rule of thumb
- Prefer \`const\` by default whenever a binding will not be reassigned.
- Use \`let\` only when the value needs to change (e.g., a counter).

\`\`\`javascript
const name = "Program-Academy";
let points = 100;
points = points + 50; // 150
\`\`\`

> **Hands-on challenge:** Implement \`calcularTotal(precio, cantidad)\` in the editor to return the multiplied total.`,
            quiz: [
              {
                id: 'q-var-1',
                type: 'multiple_choice',
                promptEs: '¿Qué palabra clave debes preferir por defecto cuando un valor no cambiará?',
                promptEn: 'Which keyword should you prefer by default when a binding will not change?',
                optionsEs: ['var', 'const', 'let', 'static'],
                optionsEn: ['var', 'const', 'let', 'static'],
                correctAnswer: 'const',
                explanationEs: '`const` previene reasignaciones accidentales y hace el código más predecible.',
                explanationEn: '`const` prevents accidental reassignments and makes code predictable.',
              },
              {
                id: 'q-var-2',
                type: 'true_false',
                promptEs: 'En JavaScript, `typeof "42"` devuelve `"number"`.',
                promptEn: 'In JavaScript, `typeof "42"` returns `"number"`.',
                optionsEs: ['Verdadero', 'Falso'],
                optionsEn: ['True', 'False'],
                correctAnswer: 'Falso',
                explanationEs: 'Al estar entre comillas, `"42"` es un `string`, no un `number`.',
                explanationEn: 'Because it is wrapped in quotes, `"42"` is a `string`, not a `number`.',
              },
            ],
            exercise: {
              id: 'ex-variables-tipos',
              language: 'javascript',
              functionName: 'calcularTotal',
              promptEs:
                'Implementa `calcularTotal(precio, cantidad)` que reciba el precio unitario y la cantidad, y retorne el total redondeado a 2 decimales (como número).',
              promptEn:
                'Implement `calcularTotal(precio, cantidad)` returning unit price multiplied by quantity rounded to 2 decimal places (as a number).',
              starterCode: `function calcularTotal(precio, cantidad) {\n  // Escribe tu solución aquí\n  return 0;\n}\n`,
              solutionCode: `function calcularTotal(precio, cantidad) {\n  return Number((precio * cantidad).toFixed(2));\n}\n`,
              hintsEs: [
                'Multiplica `precio * cantidad`.',
                'Para evitar imprecisiones como `0.30000000000000004`, usa `.toFixed(2)`.',
                'Envuelve el resultado en `Number(...)` para retornar un número y no texto.',
              ],
              hintsEn: [
                'Multiply `precio * cantidad`.',
                'Use `.toFixed(2)` to avoid floating-point drift.',
                'Wrap with `Number(...)` so the return value is numeric.',
              ],
              tests: [
                {
                  id: 't1',
                  nameEs: 'Calcula enteros simples (10 * 3 = 30)',
                  nameEn: 'Calculates simple integers (10 * 3 = 30)',
                  callExpression: 'calcularTotal(10, 3)',
                  expected: 30,
                },
                {
                  id: 't2',
                  nameEs: 'Maneja decimales con precisión (19.99 * 2 = 39.98)',
                  nameEn: 'Handles decimals accurately (19.99 * 2 = 39.98)',
                  callExpression: 'calcularTotal(19.99, 2)',
                  expected: 39.98,
                },
                {
                  id: 't3',
                  nameEs: 'Retorna 0 si la cantidad es 0',
                  nameEn: 'Returns 0 when quantity is 0',
                  callExpression: 'calcularTotal(45.5, 0)',
                  expected: 0,
                },
              ],
              xpReward: 100,
            },
            flashcards: [
              {
                id: 'fc-var-1',
                lessonSlug: 'variables-y-tipos',
                frontEs: '¿Cuál es la diferencia principal entre `const` y `let`?',
                backEs: '`const` impide reasignar el identificador; `let` permite reasignar su valor.',
                frontEn: 'What is the main difference between `const` and `let`?',
                backEn: '`const` prevents reassigning the identifier; `let` allows reassignment.',
                source: 'CURRICULUM',
              },
              {
                id: 'fc-var-2',
                lessonSlug: 'variables-y-tipos',
                frontEs: '¿Por qué `0.1 + 0.2 === 0.3` es `false` en IEEE-754?',
                backEs: 'Porque los números binarios de punto flotante no representan exactamente algunas fracciones decimales.',
                frontEn: 'Why is `0.1 + 0.2 === 0.3` `false` in IEEE-754?',
                backEn: 'Binary floating-point cannot exactly represent certain base-10 fractions.',
                source: 'CURRICULUM',
              },
            ],
          },
          {
            id: 'les-condicionales',
            slug: 'condicionales-y-logica',
            moduleSlug: 'logica-y-variables',
            pathSlug: 'fundamentals',
            order: 2,
            titleEs: 'Condicionales y Operadores Lógicos',
            titleEn: 'Conditionals & Logical Operators',
            summaryEs: 'Controla el flujo del programa con if/else, retornos tempranos y operadores booleanos.',
            summaryEn: 'Control program flow using if/else, early returns, and boolean operators.',
            xpReward: 60,
            estimatedMinutes: 15,
            bodyEs: `# Condicionales y Operadores Lógicos

Las sentencias condicionales permiten que tu programa tome rutas distintas según los datos de entrada.

## Retornos tempranos (Guard Clauses)
En lugar de anidar múltiples \`if\` profundos, valida los casos límite primero y retorna de inmediato:

\`\`\`javascript
function clasificarNota(puntaje) {
  if (puntaje < 0 || puntaje > 100) return "invalido";
  if (puntaje >= 90) return "excelente";
  if (puntaje >= 70) return "aprobado";
  return "reprobado";
}
\`\`\`

## Operadores clave
- \`===\` igualdad estricta (compara valor y tipo)
- \`&&\` (AND) ambas condiciones deben cumplirse
- \`||\` (OR) al menos una condición debe cumplirse`,
            bodyEn: `# Conditionals & Logical Operators

Conditionals let your code branch based on runtime values. Prefer guard clauses (early returns) to keep logic flat and readable.`,
            quiz: [
              {
                id: 'q-cond-1',
                type: 'fill_code',
                promptEs: 'Completa el operador de igualdad estricta en JS: `5 ___ 5`',
                promptEn: 'Fill in the strict equality operator in JS: `5 ___ 5`',
                codeSnippet: 'if (edad ___ 18) { ... }',
                correctAnswer: '===',
                explanationEs: '`===` compara tanto el valor como el tipo sin conversiones implícitas peligrosas.',
                explanationEn: '`===` compares both value and type without implicit coercion.',
              },
            ],
            exercise: {
              id: 'ex-condicionales',
              language: 'javascript',
              functionName: 'clasificarEdad',
              promptEs:
                'Implementa `clasificarEdad(edad)`: retorna `"invalida"` si es menor a 0, `"menor"` si es menor a 18, `"adulto"` si está entre 18 y 64, y `"mayor"` si es 65 o más.',
              promptEn:
                'Implement `clasificarEdad(edad)`: return `"invalida"` if < 0, `"menor"` if < 18, `"adulto"` for 18..64, and `"mayor"` for >= 65.',
              starterCode: `function clasificarEdad(edad) {\n  // Implementa usando guard clauses\n  return "";\n}\n`,
              solutionCode: `function clasificarEdad(edad) {\n  if (edad < 0) return "invalida";\n  if (edad < 18) return "menor";\n  if (edad < 65) return "adulto";\n  return "mayor";\n}\n`,
              hintsEs: [
                'Empieza validando el caso borde: `if (edad < 0) return "invalida";`.',
                'El siguiente umbral es `edad < 18`.',
                'Si no es `< 65`, entonces necesariamente es 65 o mayor.',
              ],
              hintsEn: [
                'Start with the edge case `if (edad < 0) return "invalida";`.',
                'Next threshold is `edad < 18`.',
                'Anything >= 65 falls through to `"mayor"`.',
              ],
              tests: [
                { id: 't1', nameEs: 'Edad negativa -> "invalida"', nameEn: 'Negative age -> "invalida"', callExpression: 'clasificarEdad(-1)', expected: 'invalida' },
                { id: 't2', nameEs: 'Edad 12 -> "menor"', nameEn: 'Age 12 -> "menor"', callExpression: 'clasificarEdad(12)', expected: 'menor' },
                { id: 't3', nameEs: 'Edad 30 -> "adulto"', nameEn: 'Age 30 -> "adulto"', callExpression: 'clasificarEdad(30)', expected: 'adulto' },
                { id: 't4', nameEs: 'Edad 65 -> "mayor"', nameEn: 'Age 65 -> "mayor"', callExpression: 'clasificarEdad(65)', expected: 'mayor' },
              ],
              xpReward: 100,
            },
            flashcards: [
              {
                id: 'fc-cond-1',
                lessonSlug: 'condicionales-y-logica',
                frontEs: '¿Qué es una Guard Clause (cláusula de guarda)?',
                backEs: 'Una comprobación al inicio de una función que retorna pronto ante casos inválidos o simples, evitando anidación excesiva.',
                frontEn: 'What is a Guard Clause?',
                backEn: 'An early check at the top of a function that returns immediately for edge cases to avoid deep nesting.',
                source: 'CURRICULUM',
              },
            ],
          },
          {
            id: 'les-ciclos-python',
            slug: 'ciclos-y-funciones-python',
            moduleSlug: 'logica-y-variables',
            pathSlug: 'fundamentals',
            order: 3,
            titleEs: 'Ciclos y Funciones en Python (WASM Sandbox)',
            titleEn: 'Loops & Functions in Python (WASM Sandbox)',
            summaryEs: 'Practica bucles, listas y funciones escribiendo Python real ejecutado directamente en tu navegador.',
            summaryEn: 'Practice loops, lists, and functions by running real Python directly inside your browser.',
            xpReward: 80,
            estimatedMinutes: 20,
            bodyEs: `# Ciclos y Funciones en Python

Python destaca por su sintaxis limpia basada en indentación. Es uno de los lenguajes más usados en backend, datos e inteligencia artificial.

\`\`\`python
def sumar_pares(numeros):
    total = 0
    for n in numeros:
        if n % 2 == 0:
            total += n
    return total
\`\`\`

## Ejecución real en el navegador
Este ejercicio corre **Python real** en un sandbox WebAssembly (Pyodide) sin instalar nada en tu equipo.`,
            bodyEn: `# Loops & Functions in Python

Python uses clean indentation-based blocks and runs right in your browser via our isolated Pyodide WebAssembly sandbox.`,
            quiz: [
              {
                id: 'q-py-1',
                type: 'multiple_choice',
                promptEs: '¿Qué operador calcula el residuo (módulo) de una división en Python?',
                promptEn: 'Which operator computes the division remainder (modulo) in Python?',
                optionsEs: ['/', '//', '%', '**'],
                optionsEn: ['/', '//', '%', '**'],
                correctAnswer: '%',
                explanationEs: '`n % 2 == 0` verifica si `n` es divisible entre 2 sin residuo.',
                explanationEn: '`n % 2 == 0` checks whether `n` is evenly divisible by 2.',
              },
            ],
            exercise: {
              id: 'ex-ciclos-python',
              language: 'python',
              functionName: 'sumar_pares',
              promptEs:
                'Implementa `sumar_pares(numeros)` en Python que reciba una lista de enteros y retorne la suma únicamente de los números pares.',
              promptEn:
                'Implement `sumar_pares(numeros)` in Python returning the sum of only the even numbers in the list.',
              starterCode: `def sumar_pares(numeros):\n    # Escribe tu solución en Python\n    return 0\n`,
              solutionCode: `def sumar_pares(numeros):\n    return sum(n for n in numeros if n % 2 == 0)\n`,
              hintsEs: [
                'Recorre la lista con `for n in numeros:`.',
                'Un número es par cuando `n % 2 == 0`.',
                'También puedes usar una comprensión: `sum(n for n in numeros if n % 2 == 0)`.',
              ],
              hintsEn: [
                'Loop through `for n in numeros:`.',
                'Check parity with `n % 2 == 0`.',
                'Or use `sum(n for n in numeros if n % 2 == 0)`.',
              ],
              tests: [
                { id: 't1', nameEs: 'Suma pares de [1, 2, 3, 4, 6] = 12', nameEn: 'Sums evens of [1, 2, 3, 4, 6] = 12', callExpression: 'sumar_pares([1, 2, 3, 4, 6])', expected: 12 },
                { id: 't2', nameEs: 'Solo impares [1, 3, 5] = 0', nameEn: 'Odds only [1, 3, 5] = 0', callExpression: 'sumar_pares([1, 3, 5])', expected: 0 },
                { id: 't3', nameEs: 'Lista vacía [] = 0', nameEn: 'Empty list [] = 0', callExpression: 'sumar_pares([])', expected: 0 },
              ],
              xpReward: 120,
            },
            flashcards: [
              {
                id: 'fc-py-1',
                lessonSlug: 'ciclos-y-funciones-python',
                frontEs: '¿Qué ventaja ofrece una list comprehension en Python?',
                backEs: 'Permite filtrar y transformar colecciones en una expresión concisa, legible y eficiente.',
                frontEn: 'What advantage does a Python comprehension offer?',
                backEn: 'It filters and transforms iterables concisely, clearly, and efficiently.',
                source: 'CURRICULUM',
              },
            ],
          },
          {
            id: 'les-arreglos-objetos',
            slug: 'arreglos-y-objetos',
            moduleSlug: 'logica-y-variables',
            pathSlug: 'fundamentals',
            order: 4,
            titleEs: 'Arreglos, Objetos y Transformación de Datos',
            titleEn: 'Arrays, Objects & Data Transformation',
            summaryEs: 'Manipula colecciones reales con map, filter y reduce sin mutar el estado original.',
            summaryEn: 'Transform real-world collections with map, filter, and reduce immutably.',
            xpReward: 70,
            estimatedMinutes: 20,
            bodyEs: `# Arreglos, Objetos y Transformación de Datos

En aplicaciones reales casi siempre trabajas con **listas de objetos** (usuarios, productos, tareas).

## Métodos declarativos inmutables
- \`filter\`: selecciona elementos que cumplen una condición.
- \`map\`: transforma cada elemento en uno nuevo.
- \`reduce\`: acumula toda la colección en un solo valor.

\`\`\`javascript
const completadas = tareas
  .filter((t) => t.hecha)
  .map((t) => t.titulo);
\`\`\``,
            bodyEn: `# Arrays, Objects & Data Transformation

Use immutable array methods (\`filter\`, \`map\`, \`reduce\`) to transform collections cleanly without side effects.`,
            quiz: [
              {
                id: 'q-arr-1',
                type: 'true_false',
                promptEs: '`Array.prototype.map()` modifica el arreglo original en lugar de crear uno nuevo.',
                promptEn: '`Array.prototype.map()` mutates the original array instead of returning a new one.',
                optionsEs: ['Verdadero', 'Falso'],
                optionsEn: ['True', 'False'],
                correctAnswer: 'Falso',
                explanationEs: '`map()` siempre devuelve un nuevo arreglo de la misma longitud sin mutar el original.',
                explanationEn: '`map()` always returns a brand new array of the same length.',
              },
            ],
            exercise: {
              id: 'ex-arreglos-objetos',
              language: 'javascript',
              functionName: 'resumenCompletadas',
              promptEs:
                'Implementa `resumenCompletadas(tareas)` que reciba un arreglo de `{ titulo, hecha, puntos }` y retorne el total de `puntos` de las tareas con `hecha === true`.',
              promptEn:
                'Implement `resumenCompletadas(tareas)` taking an array of `{ titulo, hecha, puntos }` and returning the total `puntos` for items where `hecha === true`.',
              starterCode: `function resumenCompletadas(tareas) {\n  // Usa filter y reduce\n  return 0;\n}\n`,
              solutionCode: `function resumenCompletadas(tareas) {\n  return tareas\n    .filter((t) => t.hecha)\n    .reduce((acc, t) => acc + t.puntos, 0);\n}\n`,
              hintsEs: [
                'Filtra primero con `tareas.filter(t => t.hecha)`.',
                'Acumula los puntos con `.reduce((acc, t) => acc + t.puntos, 0)`.',
                'Asegúrate de pasar `0` como valor inicial de `reduce`.',
              ],
              hintsEn: [
                'Filter first using `tareas.filter(t => t.hecha)`.',
                'Sum points with `.reduce((acc, t) => acc + t.puntos, 0)`.',
                'Pass `0` as the initial accumulator.',
              ],
              tests: [
                {
                  id: 't1',
                  nameEs: 'Suma solo tareas completadas',
                  nameEn: 'Sums only completed tasks',
                  callExpression:
                    'resumenCompletadas([{titulo:"A",hecha:true,puntos:50},{titulo:"B",hecha:false,puntos:30},{titulo:"C",hecha:true,puntos:70}])',
                  expected: 120,
                },
                {
                  id: 't2',
                  nameEs: 'Lista vacía retorna 0',
                  nameEn: 'Empty list returns 0',
                  callExpression: 'resumenCompletadas([])',
                  expected: 0,
                },
              ],
              xpReward: 120,
            },
            flashcards: [
              {
                id: 'fc-arr-1',
                lessonSlug: 'arreglos-y-objetos',
                frontEs: '¿Por qué es importante pasar un valor inicial a `Array.reduce()`?',
                backEs: 'Evita errores en arreglos vacíos y garantiza el tipo de dato del acumulador.',
                frontEn: 'Why should you always pass an initial value to `Array.reduce()`?',
                backEn: 'It prevents runtime errors on empty arrays and guarantees the accumulator type.',
                source: 'CURRICULUM',
              },
            ],
          },
        ],
        miniProject: {
          id: 'mp-fund-1',
          titleEs: 'Mini-Proyecto: Calculadora de Presupuesto Mensual',
          titleEn: 'Mini-Project: Monthly Budget Calculator',
          summaryEs: 'Integra variables, condicionales, ciclos y arreglos construyendo un analizador de gastos.',
          summaryEn: 'Combine variables, conditionals, loops, and arrays in a real expense analyzer.',
          xpReward: 200,
          steps: [
            {
              id: 's1',
              titleEs: 'Modelar transacciones',
              titleEn: 'Model transactions',
              descriptionEs: 'Define objetos `{ concepto, categoria, monto, tipo: "ingreso" | "gasto" }`.',
              descriptionEn: 'Define `{ concept, category, amount, type: "income" | "expense" }` objects.',
            },
            {
              id: 's2',
              titleEs: 'Calcular balance neto',
              titleEn: 'Compute net balance',
              descriptionEs: 'Usa `reduce` para sumar ingresos y restar gastos sin mutar el arreglo.',
              descriptionEn: 'Use `reduce` to sum incomes and subtract expenses immutably.',
            },
            {
              id: 's3',
              titleEs: 'Generar alerta de ahorro',
              titleEn: 'Generate savings alert',
              descriptionEs: 'Aplica guard clauses para clasificar el mes como Saludable, Ajustado o En Déficit.',
              descriptionEn: 'Use guard clauses to classify the month as Healthy, Tight, or Deficit.',
            },
          ],
        },
      },
    ],
  },
  {
    id: 'path-frontend',
    slug: 'frontend',
    order: 2,
    titleEs: 'Desarrollo Frontend Moderno',
    titleEn: 'Modern Frontend Development',
    descriptionEs: 'HTML semántico, CSS moderno, DOM, TypeScript, React, accesibilidad WCAG y rendimiento web.',
    descriptionEn: 'Semantic HTML, modern CSS, DOM, TypeScript, React, WCAG accessibility, and web performance.',
    level: 'INTERMEDIATE',
    icon: 'layout',
    estimatedHours: 18,
    isPremium: false,
    modules: [
      {
        id: 'mod-fe-1',
        slug: 'dom-estado-react',
        pathSlug: 'frontend',
        order: 1,
        titleEs: 'DOM, Eventos y Estado Reactivo',
        titleEn: 'DOM, Events & Reactive State',
        descriptionEs: 'Aprende cómo las interfaces modernas derivan vistas a partir de estado inmutable.',
        descriptionEn: 'Learn how modern UIs derive views from immutable state.',
        lessons: [
          {
            id: 'les-dom-eventos',
            slug: 'dom-y-eventos',
            moduleSlug: 'dom-estado-react',
            pathSlug: 'frontend',
            order: 1,
            titleEs: 'Estado Inmutable y Renderizado Declarativo',
            titleEn: 'Immutable State & Declarative Rendering',
            summaryEs: 'Entiende el principio `UI = f(state)` que impulsa React y Next.js.',
            summaryEn: 'Understand the `UI = f(state)` principle powering React and Next.js.',
            xpReward: 70,
            estimatedMinutes: 18,
            bodyEs: `# Estado Inmutable y Renderizado Declarativo

En frameworks modernos como React, nunca manipulas el DOM manualmente paso a paso: describes **qué debe verse** para un estado dado.

\`\`\`typescript
type Todo = { id: string; text: string; done: boolean };

function toggleTodo(todos: Todo[], id: string): Todo[] {
  return todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}
\`\`\``,
            bodyEn: `# Immutable State & Declarative Rendering

In React and Next.js, UI is a pure function of state. Always produce new references instead of mutating state directly.`,
            quiz: [
              {
                id: 'q-fe-1',
                type: 'multiple_choice',
                promptEs: '¿Por qué no debes mutar directamente un array de estado en React (`items.push(x)`)?',
                promptEn: 'Why must you avoid mutating a React state array directly (`items.push(x)`)?',
                optionsEs: [
                  'Porque push no existe en JS',
                  'Porque React compara referencias y puede no detectar el cambio para re-renderizar',
                  'Porque borra la base de datos',
                  'Porque desactiva Tailwind',
                ],
                optionsEn: [
                  'Because push does not exist in JS',
                  'Because React compares references and may skip re-rendering',
                  'Because it wipes the database',
                  'Because it disables Tailwind',
                ],
                correctAnswer: 'Porque React compara referencias y puede no detectar el cambio para re-renderizar',
                explanationEs: 'Crear un nuevo arreglo (`[...items, x]`) cambia la referencia y dispara el render reactivo.',
                explanationEn: 'Creating a new array reference (`[...items, x]`) triggers React reconciliation.',
              },
            ],
            exercise: {
              id: 'ex-dom-eventos',
              language: 'javascript',
              functionName: 'alternarTarea',
              promptEs:
                'Implementa `alternarTarea(lista, id)` devolviendo una NUEVA lista donde la tarea con ese `id` invierte su propiedad `hecha`, sin mutar la lista original.',
              promptEn:
                'Implement `alternarTarea(lista, id)` returning a NEW array with the matching item `hecha` flipped without mutating the original array.',
              starterCode: `function alternarTarea(lista, id) {\n  // Retorna un nuevo arreglo inmutable\n  return lista;\n}\n`,
              solutionCode: `function alternarTarea(lista, id) {\n  return lista.map((item) => (item.id === id ? { ...item, hecha: !item.hecha } : item));\n}\n`,
              hintsEs: [
                'Usa `lista.map(...)` para producir un nuevo arreglo.',
                'Copia el objeto modificado con `{ ...item, hecha: !item.hecha }`.',
              ],
              hintsEn: [
                'Use `lista.map(...)` to return a new array.',
                'Clone the updated object with `{ ...item, hecha: !item.hecha }`.',
              ],
              tests: [
                {
                  id: 't1',
                  nameEs: 'Invierte el estado de la tarea objetivo',
                  nameEn: 'Flips target task state',
                  callExpression: 'alternarTarea([{id:1,hecha:false},{id:2,hecha:true}], 1)[0].hecha',
                  expected: true,
                },
                {
                  id: 't2',
                  nameEs: 'Mantiene intactas las demás tareas',
                  nameEn: 'Keeps other tasks intact',
                  callExpression: 'alternarTarea([{id:1,hecha:false},{id:2,hecha:true}], 1)[1].hecha',
                  expected: true,
                },
              ],
              xpReward: 110,
            },
            flashcards: [
              {
                id: 'fc-fe-1',
                lessonSlug: 'dom-y-eventos',
                frontEs: '¿Qué significa `UI = f(state)`?',
                backEs: 'Que la interfaz visual es una proyección declarativa y predecible del estado actual de la aplicación.',
                frontEn: 'What does `UI = f(state)` mean?',
                backEn: 'The user interface is a predictable declarative projection of application state.',
                source: 'CURRICULUM',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'path-backend',
    slug: 'backend',
    order: 3,
    titleEs: 'Desarrollo Backend y APIs REST',
    titleEn: 'Backend & REST API Engineering',
    descriptionEs: 'Diseño de APIs REST, validación de contratos, autenticación con cookies HttpOnly y seguridad.',
    descriptionEn: 'REST API design, contract validation, HttpOnly cookie auth, and backend security.',
    level: 'INTERMEDIATE',
    icon: 'server',
    estimatedHours: 16,
    isPremium: false,
    modules: [
      {
        id: 'mod-be-1',
        slug: 'apis-rest-seguras',
        pathSlug: 'backend',
        order: 1,
        titleEs: 'Diseño de Endpoints y Validación',
        titleEn: 'Endpoint Design & Validation',
        descriptionEs: 'Construye APIs predecibles con códigos HTTP correctos y validación estricta.',
        descriptionEn: 'Build predictable APIs with proper HTTP codes and strict validation.',
        lessons: [
          {
            id: 'les-rest-contratos',
            slug: 'contratos-rest-y-http',
            moduleSlug: 'apis-rest-seguras',
            pathSlug: 'backend',
            order: 1,
            titleEs: 'Semántica HTTP, Códigos de Estado y Validación',
            titleEn: 'HTTP Semantics, Status Codes & Validation',
            summaryEs: 'Diseña respuestas HTTP consistentes y valida payloads antes de tocar tu base de datos.',
            summaryEn: 'Design consistent HTTP responses and validate payloads before touching your database.',
            xpReward: 75,
            estimatedMinutes: 18,
            bodyEs: `# Semántica HTTP y Validación de Contratos

Una API profesional nunca confía en los datos entrantes del cliente:
- **200 OK / 201 Created**: operación exitosa.
- **400 Bad Request**: error de validación del cliente.
- **401 Unauthorized**: no autenticado.
- **403 Forbidden**: autenticado pero sin permisos (RBAC).
- **429 Too Many Requests**: límite de tasa (rate limit) excedido.`,
            bodyEn: `# HTTP Semantics & Contract Validation

Never trust client input. Validate schemas strictly and return accurate HTTP status codes (201, 400, 401, 403, 429).`,
            quiz: [
              {
                id: 'q-be-1',
                type: 'multiple_choice',
                promptEs: 'Un estudiante autenticado intenta borrar un curso reservado a administradores. ¿Qué código HTTP corresponde?',
                promptEn: 'An authenticated student tries to delete an admin-only course. Which HTTP code applies?',
                optionsEs: ['401 Unauthorized', '403 Forbidden', '404 Not Found', '500 Internal Server Error'],
                optionsEn: ['401 Unauthorized', '403 Forbidden', '404 Not Found', '500 Internal Server Error'],
                correctAnswer: '403 Forbidden',
                explanationEs: '401 indica falta de identidad; 403 indica identidad conocida pero sin autorización suficiente.',
                explanationEn: '401 means unauthenticated; 403 means authenticated but lacking permission.',
              },
            ],
            exercise: {
              id: 'ex-rest-contratos',
              language: 'javascript',
              functionName: 'resolverCodigoHttp',
              promptEs:
                'Implementa `resolverCodigoHttp({ autenticado, rol, valido })`: retorna `401` si no está autenticado, `403` si el rol no es `"ADMIN"`, `400` si `valido` es falso, o `201` si todo es correcto.',
              promptEn:
                'Implement `resolverCodigoHttp({ autenticado, rol, valido })`: return 401 if unauthenticated, 403 if role is not `"ADMIN"`, 400 if invalid, else 201.',
              starterCode: `function resolverCodigoHttp(ctx) {\n  // Valida en orden: auth -> rbac -> schema -> 201\n  return 500;\n}\n`,
              solutionCode: `function resolverCodigoHttp(ctx) {\n  if (!ctx.autenticado) return 401;\n  if (ctx.rol !== "ADMIN") return 403;\n  if (!ctx.valido) return 400;\n  return 201;\n}\n`,
              hintsEs: ['Verifica primero `!ctx.autenticado` -> `401`.', 'Luego `ctx.rol !== "ADMIN"` -> `403`.'],
              hintsEn: ['Check `!ctx.autenticado` -> `401` first.', 'Then check `ctx.rol !== "ADMIN"` -> `403`.'],
              tests: [
                { id: 't1', nameEs: 'No autenticado -> 401', nameEn: 'Unauthenticated -> 401', callExpression: 'resolverCodigoHttp({autenticado:false,rol:"ADMIN",valido:true})', expected: 401 },
                { id: 't2', nameEs: 'Estudiante -> 403', nameEn: 'Student -> 403', callExpression: 'resolverCodigoHttp({autenticado:true,rol:"STUDENT",valido:true})', expected: 403 },
                { id: 't3', nameEs: 'Admin con payload inválido -> 400', nameEn: 'Admin invalid payload -> 400', callExpression: 'resolverCodigoHttp({autenticado:true,rol:"ADMIN",valido:false})', expected: 400 },
                { id: 't4', nameEs: 'Admin válido -> 201', nameEn: 'Valid admin -> 201', callExpression: 'resolverCodigoHttp({autenticado:true,rol:"ADMIN",valido:true})', expected: 201 },
              ],
              xpReward: 110,
            },
            flashcards: [
              {
                id: 'fc-be-1',
                lessonSlug: 'contratos-rest-y-http',
                frontEs: '¿Por qué almacenar tokens de sesión en cookies `HttpOnly`?',
                backEs: 'Impide que scripts maliciosos (XSS) lean el token mediante `document.cookie`.',
                frontEn: 'Why store session tokens in `HttpOnly` cookies?',
                backEn: 'It prevents malicious JavaScript (XSS) from reading the token via `document.cookie`.',
                source: 'CURRICULUM',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'path-algorithms',
    slug: 'algorithms',
    order: 4,
    titleEs: 'Estructuras de Datos y Algoritmos',
    titleEn: 'Data Structures & Algorithms',
    descriptionEs: 'Notación Big-O, hash maps, búsqueda binaria, árboles, grafos y preparación para entrevistas técnicas.',
    descriptionEn: 'Big-O complexity, hash maps, binary search, trees, graphs, and technical interview mastery.',
    level: 'ADVANCED',
    icon: 'cpu',
    estimatedHours: 20,
    isPremium: false,
    modules: [
      {
        id: 'mod-alg-1',
        slug: 'complejidad-y-hashmap',
        pathSlug: 'algorithms',
        order: 1,
        titleEs: 'Big-O y Optimización con Tablas Hash',
        titleEn: 'Big-O & Hash Map Optimization',
        descriptionEs: 'Reduce soluciones cuadráticas O(n^2) a tiempo lineal O(n).',
        descriptionEn: 'Optimize quadratic O(n^2) solutions down to linear O(n).',
        lessons: [
          {
            id: 'les-two-sum',
            slug: 'two-sum-hashmap',
            moduleSlug: 'complejidad-y-hashmap',
            pathSlug: 'algorithms',
            order: 1,
            titleEs: 'De O(n²) a O(n): Patrón Two-Sum con Hash Map',
            titleEn: 'From O(n²) to O(n): Two-Sum with Hash Maps',
            summaryEs: 'Resuelve el clásico problema de entrevistas técnicas en tiempo lineal usando un Map.',
            summaryEn: 'Solve the classic interview problem in linear time with a Map.',
            xpReward: 90,
            estimatedMinutes: 20,
            bodyEs: `# De O(n²) a O(n) con Hash Maps

En lugar de usar dos ciclos anidados para buscar un par que sume \`objetivo\`, almacena cada número visitado y su índice en un \`Map\`. Para cada número \`x\`, busca en \`O(1)\` si ya viste \`objetivo - x\`.`,
            bodyEn: `# From O(n²) to O(n) with Hash Maps

Store seen numbers and their indices in a \`Map\` so each complement lookup takes \`O(1)\` average time.`,
            quiz: [
              {
                id: 'q-alg-1',
                type: 'multiple_choice',
                promptEs: '¿Cuál es la complejidad temporal de Two-Sum usando un Hash Map?',
                promptEn: 'What is the time complexity of Two-Sum using a Hash Map?',
                optionsEs: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
                optionsEn: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'],
                correctAnswer: 'O(n)',
                explanationEs: 'Recorremos el arreglo una sola vez con búsquedas promedio O(1) en el Map.',
                explanationEn: 'We traverse the array once with O(1) average lookups.',
              },
            ],
            exercise: {
              id: 'ex-two-sum',
              language: 'javascript',
              functionName: 'twoSum',
              promptEs:
                'Implementa `twoSum(nums, target)` que devuelva los dos índices `[i, j]` cuyos valores suman `target` en tiempo O(n).',
              promptEn:
                'Implement `twoSum(nums, target)` returning the two indices `[i, j]` whose values sum to `target` in O(n) time.',
              starterCode: `function twoSum(nums, target) {\n  const vistos = new Map();\n  // Completa la solución O(n)\n  return [];\n}\n`,
              solutionCode: `function twoSum(nums, target) {\n  const vistos = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const complemento = target - nums[i];\n    if (vistos.has(complemento)) return [vistos.get(complemento), i];\n    vistos.set(nums[i], i);\n  }\n  return [];\n}\n`,
              hintsEs: ['Calcula `complemento = target - nums[i]`.', 'Si `vistos.has(complemento)`, retorna `[vistos.get(complemento), i]`.'],
              hintsEn: ['Compute `complement = target - nums[i]`.', 'If `vistos.has(complement)`, return `[vistos.get(complement), i]`.'],
              tests: [
                { id: 't1', nameEs: '[2, 7, 11, 15], target 9 -> [0, 1]', nameEn: '[2, 7, 11, 15], target 9 -> [0, 1]', callExpression: 'twoSum([2, 7, 11, 15], 9)', expected: [0, 1] },
                { id: 't2', nameEs: '[3, 2, 4], target 6 -> [1, 2]', nameEn: '[3, 2, 4], target 6 -> [1, 2]', callExpression: 'twoSum([3, 2, 4], 6)', expected: [1, 2] },
              ],
              xpReward: 150,
            },
            flashcards: [
              {
                id: 'fc-alg-1',
                lessonSlug: 'two-sum-hashmap',
                frontEs: '¿Cuál es el compromiso (trade-off) clásico al usar un Hash Map?',
                backEs: 'Aumentas el uso de memoria a O(n) para reducir el tiempo de ejecución de O(n²) a O(n).',
                frontEn: 'What is the classic trade-off when using a Hash Map?',
                backEn: 'You trade O(n) extra space to speed up runtime from O(n²) to O(n).',
                source: 'CURRICULUM',
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'path-git',
    slug: 'git',
    order: 5,
    titleEs: 'Git y Flujo de Trabajo Profesional',
    titleEn: 'Git & Professional Workflows',
    descriptionEs: 'Commits atómicos, ramas, Pull Requests, resolución de conflictos y Conventional Commits.',
    descriptionEn: 'Atomic commits, branching, Pull Requests, conflict resolution, and Conventional Commits.',
    level: 'BEGINNER',
    icon: 'git-branch',
    estimatedHours: 6,
    isPremium: false,
    modules: [
      {
        id: 'mod-git-1',
        slug: 'flujo-git-ramas',
        pathSlug: 'git',
        order: 1,
        titleEs: 'Ramas, Commits Atómicos y PRs',
        titleEn: 'Branches, Atomic Commits & PRs',
        descriptionEs: 'Colabora en equipo sin romper la rama principal.',
        descriptionEn: 'Collaborate safely without breaking main.',
        lessons: [
          {
            id: 'les-git-conventional',
            slug: 'conventional-commits',
            moduleSlug: 'flujo-git-ramas',
            pathSlug: 'git',
            order: 1,
            titleEs: 'Conventional Commits y Ramas Limpias',
            titleEn: 'Conventional Commits & Clean Branches',
            summaryEs: 'Escribe historial legible y automatizable con prefijos feat, fix, docs y test.',
            summaryEn: 'Write clean, automatable history with feat, fix, docs, and test prefixes.',
            xpReward: 60,
            estimatedMinutes: 12,
            bodyEs: `# Conventional Commits

Un commit atómico describe **un único cambio lógico**:
- \`feat(auth): agregar inicio de sesión con cookies HttpOnly\`
- \`fix(sandbox): terminar worker tras 3 segundos\`
- \`docs(specs): actualizar criterios Gherkin\``,
            bodyEn: `# Conventional Commits

Keep each commit atomic with semantic prefixes like \`feat:\`, \`fix:\`, \`test:\`, and \`docs:\`.`,
            quiz: [
              {
                id: 'q-git-1',
                type: 'multiple_choice',
                promptEs: '¿Qué prefijo de Conventional Commits corresponde a la corrección de un bug?',
                promptEn: 'Which Conventional Commits prefix denotes a bug fix?',
                optionsEs: ['feat:', 'fix:', 'chore:', 'style:'],
                optionsEn: ['feat:', 'fix:', 'chore:', 'style:'],
                correctAnswer: 'fix:',
                explanationEs: '`fix:` señala una corrección de fallo (incrementa versión PATCH en SemVer).',
                explanationEn: '`fix:` marks a bug fix (triggers a SemVer PATCH bump).',
              },
            ],
            exercise: {
              id: 'ex-git-conventional',
              language: 'javascript',
              functionName: 'esCommitValido',
              promptEs:
                'Implementa `esCommitValido(mensaje)` que retorne `true` si el mensaje inicia con `feat:`, `fix:`, `docs:`, `test:` o `refactor:` seguido de un espacio y al menos 3 caracteres.',
              promptEn:
                'Implement `esCommitValido(mensaje)` returning `true` if the message starts with `feat:`, `fix:`, `docs:`, `test:`, or `refactor:` followed by a space and at least 3 chars.',
              starterCode: `function esCommitValido(mensaje) {\n  return false;\n}\n`,
              solutionCode: `function esCommitValido(mensaje) {\n  return /^(feat|fix|docs|test|refactor): .{3,}$/.test(mensaje.trim());\n}\n`,
              hintsEs: ['Puedes usar una expresión regular `^(feat|fix|docs|test|refactor): .{3,}$`.'],
              hintsEn: ['Use a regex like `^(feat|fix|docs|test|refactor): .{3,}$`.'],
              tests: [
                { id: 't1', nameEs: 'Acepta "feat: agregar sandbox"', nameEn: 'Accepts "feat: agregar sandbox"', callExpression: 'esCommitValido("feat: agregar sandbox")', expected: true },
                { id: 't2', nameEs: 'Rechaza "cambios varios"', nameEn: 'Rejects "cambios varios"', callExpression: 'esCommitValido("cambios varios")', expected: false },
              ],
              xpReward: 90,
            },
            flashcards: [],
          },
        ],
      },
    ],
  },
  {
    id: 'path-databases',
    slug: 'databases',
    order: 6,
    titleEs: 'Bases de Datos SQL y NoSQL',
    titleEn: 'SQL & NoSQL Databases',
    descriptionEs: 'Modelado relacional, normalización, índices, transacciones ACID y patrones NoSQL.',
    descriptionEn: 'Relational modeling, normalization, indexes, ACID transactions, and NoSQL patterns.',
    level: 'INTERMEDIATE',
    icon: 'database',
    estimatedHours: 14,
    isPremium: false,
    modules: [
      {
        id: 'mod-db-1',
        slug: 'modelado-e-indices',
        pathSlug: 'databases',
        order: 1,
        titleEs: 'Modelado Relacional, Claves e Índices',
        titleEn: 'Relational Modeling, Keys & Indexes',
        descriptionEs: 'Diseña esquemas íntegros y consultas rápidas desde el principio.',
        descriptionEn: 'Design sound schemas and fast queries from day one.',
        lessons: [
          {
            id: 'les-sql-indices',
            slug: 'claves-relaciones-indices',
            moduleSlug: 'modelado-e-indices',
            pathSlug: 'databases',
            order: 1,
            titleEs: 'Claves Primarias, Foráneas e Índices B-Tree',
            titleEn: 'Primary Keys, Foreign Keys & B-Tree Indexes',
            summaryEs: 'Comprende cómo los índices aceleran búsquedas y cómo las claves garantizan integridad.',
            summaryEn: 'Understand how indexes speed up queries and how keys enforce integrity.',
            xpReward: 75,
            estimatedMinutes: 15,
            bodyEs: `# Claves e Índices en SQL

- **PRIMARY KEY**: identifica unívocamente cada fila.
- **FOREIGN KEY**: garantiza integridad referencial entre tablas.
- **INDEX**: acelera búsquedas (\`WHERE\`, \`JOIN\`) a cambio de un pequeño costo adicional en escrituras.`,
            bodyEn: `# Keys & Indexes in SQL

Primary keys uniquely identify rows, foreign keys maintain referential integrity, and indexes speed up read queries.`,
            quiz: [
              {
                id: 'q-db-1',
                type: 'true_false',
                promptEs: 'Agregar índices en todas las columnas de una tabla siempre mejora la velocidad de inserción (`INSERT`).',
                promptEn: 'Indexing every column on a table always improves `INSERT` speed.',
                optionsEs: ['Verdadero', 'Falso'],
                optionsEn: ['True', 'False'],
                correctAnswer: 'Falso',
                explanationEs: 'Cada índice adicional debe actualizarse en cada `INSERT`/`UPDATE`, haciendo más lentas las escrituras.',
                explanationEn: 'Every extra index must be maintained on writes, slowing down inserts and updates.',
              },
            ],
            exercise: {
              id: 'ex-sql-builder',
              language: 'javascript',
              functionName: 'construirWhereSeguro',
              promptEs:
                'Implementa `construirWhereSeguro(campos)` que reciba un arreglo de nombres de columna (ej. `["email", "role"]`) y retorne una cláusula SQL parametrizada `"email = $1 AND role = $2"` para prevenir SQL Injection.',
              promptEn:
                'Implement `construirWhereSeguro(campos)` returning a parameterized SQL clause like `"email = $1 AND role = $2"` to prevent SQL injection.',
              starterCode: `function construirWhereSeguro(campos) {\n  return "";\n}\n`,
              solutionCode: `function construirWhereSeguro(campos) {\n  return campos.map((c, idx) => \`\${c} = $\${idx + 1}\`).join(" AND ");\n}\n`,
              hintsEs: ['Mapea cada campo con su índice `+ 1` y únelos con `.join(" AND ")`.'],
              hintsEn: ['Map each column with `idx + 1` and join with `" AND "`.'],
              tests: [
                { id: 't1', nameEs: 'Dos columnas parametrizadas', nameEn: 'Two parameterized columns', callExpression: 'construirWhereSeguro(["email", "role"])', expected: 'email = $1 AND role = $2' },
                { id: 't2', nameEs: 'Una columna', nameEn: 'Single column', callExpression: 'construirWhereSeguro(["id"])', expected: 'id = $1' },
              ],
              xpReward: 110,
            },
            flashcards: [],
          },
        ],
      },
    ],
  },
  {
    id: 'path-clean-arch',
    slug: 'clean-architecture',
    order: 7,
    titleEs: 'Testing, Arquitectura Limpia y SDD',
    titleEn: 'Testing, Clean Architecture & SDD',
    descriptionEs: 'Principios SOLID, pirámide de pruebas, TDD y Spec-Driven Development aplicado a sistemas reales.',
    descriptionEn: 'SOLID principles, testing pyramid, TDD, and Spec-Driven Development in real systems.',
    level: 'ADVANCED',
    icon: 'shield-check',
    estimatedHours: 16,
    isPremium: true,
    modules: [
      {
        id: 'mod-arch-1',
        slug: 'solid-tdd-sdd',
        pathSlug: 'clean-architecture',
        order: 1,
        titleEs: 'SOLID, TDD y Spec-Driven Development',
        titleEn: 'SOLID, TDD & Spec-Driven Development',
        descriptionEs: 'Aprende a diseñar software verificable partiendo de especificaciones claras.',
        descriptionEn: 'Design verifiable software starting from crisp specifications.',
        lessons: [
          {
            id: 'les-solid-sdd',
            slug: 'principios-solid-y-sdd',
            moduleSlug: 'solid-tdd-sdd',
            pathSlug: 'clean-architecture',
            order: 1,
            titleEs: 'Spec-Driven Development (SDD) y Principios SOLID',
            titleEn: 'Spec-Driven Development (SDD) & SOLID Principles',
            summaryEs: 'Convierte requisitos ambiguos en contratos verificables con criterios Dado/Cuando/Entonces.',
            summaryEn: 'Turn ambiguous ideas into verifiable contracts with Given/When/Then criteria.',
            xpReward: 100,
            estimatedMinutes: 20,
            bodyEs: `# Spec-Driven Development (SDD) y SOLID

En **SDD**, la especificación (\`SPEC.md\`, \`ARCHITECTURE.md\`, \`DATA_MODEL.md\`) es la **fuente única de verdad**:
1. Primero defines el **qué** y los criterios verificables (\`Dado / Cuando / Entonces\`).
2. Luego congelas contratos de datos e interfaces.
3. Finalmente implementas y validas con pruebas automatizadas contra el spec.

> De hecho, ¡la propia plataforma Program-Academy que estás usando ahora fue diseñada y construida siguiendo este proceso SDD!`,
            bodyEn: `# Spec-Driven Development (SDD) & SOLID

In SDD, the formal specification (\`SPEC.md\`, \`ARCHITECTURE.md\`, \`DATA_MODEL.md\`) is the Single Source of Truth that drives design, implementation, and automated tests.`,
            quiz: [
              {
                id: 'q-sdd-1',
                type: 'multiple_choice',
                promptEs: '¿Qué busca evitar principalmente Spec-Driven Development (SDD)?',
                promptEn: 'What does Spec-Driven Development (SDD) primarily prevent?',
                optionsEs: [
                  'Escribir pruebas unitarias',
                  'Construir código sin requisitos claros, contratos ni criterios de aceptación',
                  'Usar control de versiones',
                  'Documentar APIs',
                ],
                optionsEn: [
                  'Writing unit tests',
                  'Writing code without clear requirements, contracts, or acceptance criteria',
                  'Using version control',
                  'Documenting APIs',
                ],
                correctAnswer: 'Construir código sin requisitos claros, contratos ni criterios de aceptación',
                explanationEs: 'SDD alinea a humanos y agentes sobre qué construir y cómo verificarlo antes de codificar.',
                explanationEn: 'SDD aligns humans and agents on what to build and how to verify it before coding.',
              },
            ],
            exercise: {
              id: 'ex-sdd-coverage',
              language: 'javascript',
              functionName: 'calcularCoberturaSpec',
              promptEs:
                'Implementa `calcularCoberturaSpec(requisitos)` que reciba `{ id, verificado }[]` y devuelva el porcentaje entero (redondeado) de requisitos verificados (0 si está vacío).',
              promptEn:
                'Implement `calcularCoberturaSpec(requisitos)` taking `{ id, verificado }[]` and returning the rounded integer percentage of verified requirements (0 if empty).',
              starterCode: `function calcularCoberturaSpec(requisitos) {\n  return 0;\n}\n`,
              solutionCode: `function calcularCoberturaSpec(requisitos) {\n  if (!requisitos.length) return 0;\n  const ok = requisitos.filter((r) => r.verificado).length;\n  return Math.round((ok / requisitos.length) * 100);\n}\n`,
              hintsEs: ['Maneja primero `requisitos.length === 0` devolviendo `0`.', 'Usa `Math.round((ok / total) * 100)`.'],
              hintsEn: ['Handle empty array first returning `0`.', 'Use `Math.round((ok / total) * 100)`.'],
              tests: [
                { id: 't1', nameEs: '3 de 4 verificados = 75%', nameEn: '3 of 4 verified = 75%', callExpression: 'calcularCoberturaSpec([{id:"1",verificado:true},{id:"2",verificado:true},{id:"3",verificado:true},{id:"4",verificado:false}])', expected: 75 },
                { id: 't2', nameEs: 'Vacío = 0%', nameEn: 'Empty = 0%', callExpression: 'calcularCoberturaSpec([])', expected: 0 },
              ],
              xpReward: 130,
            },
            flashcards: [
              {
                id: 'fc-sdd-1',
                lessonSlug: 'principios-solid-y-sdd',
                frontEs: '¿Qué estructura tienen los criterios de aceptación Gherkin?',
                backEs: 'Dado (contexto inicial), Cuando (acción del usuario o sistema), Entonces (resultado observable verificable).',
                frontEn: 'What structure do Gherkin acceptance criteria follow?',
                backEn: 'Given (initial context), When (action), Then (verifiable observable outcome).',
                source: 'CURRICULUM',
              },
            ],
          },
        ],
      },
    ],
  },
];

export function getAllLessons(): LessonDefinition[] {
  return SEED_LEARNING_PATHS.flatMap((p) => p.modules.flatMap((m) => m.lessons));
}

export function getLessonBySlug(slug: string): LessonDefinition | undefined {
  return getAllLessons().find((l) => l.slug === slug);
}

export function getPathBySlug(slug: string): LearningPathDefinition | undefined {
  return SEED_LEARNING_PATHS.find((p) => p.slug === slug);
}

export function getAllFlashcards(): FlashcardItem[] {
  return getAllLessons().flatMap((l) => l.flashcards);
}
