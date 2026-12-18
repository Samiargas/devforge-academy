import type { DifficultyLevel } from './schemas.js';

export interface PlacementQuestion {
  id: string;
  level: DifficultyLevel;
  promptEs: string;
  promptEn: string;
  optionsEs: string[];
  optionsEn: string[];
  correctAnswer: string;
}

export const PLACEMENT_QUESTIONS: PlacementQuestion[] = [
  {
    id: 'pt-1',
    level: 'BEGINNER',
    promptEs: '¿Qué valor tiene `x` después de `let x = 5; x = x + 3;`?',
    promptEn: 'What is the value of `x` after `let x = 5; x = x + 3;`?',
    optionsEs: ['5', '8', '53', 'undefined'],
    optionsEn: ['5', '8', '53', 'undefined'],
    correctAnswer: '8',
  },
  {
    id: 'pt-2',
    level: 'BEGINNER',
    promptEs: '¿Cuál estructura se usa para repetir una acción mientras una condición sea verdadera?',
    promptEn: 'Which structure repeats an action while a condition remains true?',
    optionsEs: ['if / else', 'while', 'switch', 'return'],
    optionsEn: ['if / else', 'while', 'switch', 'return'],
    correctAnswer: 'while',
  },
  {
    id: 'pt-3',
    level: 'BEGINNER',
    promptEs: '¿Qué devuelve una función en JavaScript si no tiene sentencia `return`?',
    promptEn: 'What does a JavaScript function return if it has no `return` statement?',
    optionsEs: ['0', 'null', 'undefined', 'false'],
    optionsEn: ['0', 'null', 'undefined', 'false'],
    correctAnswer: 'undefined',
  },
  {
    id: 'pt-4',
    level: 'INTERMEDIATE',
    promptEs: 'En HTTP, ¿qué código de estado indica que un recurso fue creado correctamente?',
    promptEn: 'In HTTP, which status code indicates a resource was successfully created?',
    optionsEs: ['200 OK', '201 Created', '204 No Content', '403 Forbidden'],
    optionsEn: ['200 OK', '201 Created', '204 No Content', '403 Forbidden'],
    correctAnswer: '201 Created',
  },
  {
    id: 'pt-5',
    level: 'INTERMEDIATE',
    promptEs: '¿Qué comando de Git crea una nueva rama y cambia inmediatamente a ella?',
    promptEn: 'Which Git command creates a new branch and immediately switches to it?',
    optionsEs: ['git branch nueva', 'git switch -c nueva', 'git merge nueva', 'git pull nueva'],
    optionsEn: ['git branch nueva', 'git switch -c nueva', 'git merge nueva', 'git pull nueva'],
    correctAnswer: 'git switch -c nueva',
  },
  {
    id: 'pt-6',
    level: 'INTERMEDIATE',
    promptEs: '¿Qué cláusula SQL filtra filas ANTES de agrupar con `GROUP BY`?',
    promptEn: 'Which SQL clause filters rows BEFORE grouping with `GROUP BY`?',
    optionsEs: ['HAVING', 'WHERE', 'ORDER BY', 'LIMIT'],
    optionsEn: ['HAVING', 'WHERE', 'ORDER BY', 'LIMIT'],
    correctAnswer: 'WHERE',
  },
  {
    id: 'pt-7',
    level: 'INTERMEDIATE',
    promptEs: 'En React, ¿para qué sirve el hook `useEffect`?',
    promptEn: 'In React, what is the `useEffect` hook used for?',
    optionsEs: [
      'Definir estilos CSS',
      'Sincronizar efectos secundarios con sistemas externos',
      'Compilar TypeScript',
      'Crear rutas de servidor',
    ],
    optionsEn: [
      'Defining CSS styles',
      'Synchronizing side effects with external systems',
      'Compiling TypeScript',
      'Creating server routes',
    ],
    correctAnswer: 'Sincronizar efectos secundarios con sistemas externos',
  },
  {
    id: 'pt-8',
    level: 'ADVANCED',
    promptEs: '¿Cuál es la complejidad temporal promedio de buscar una clave en una Hash Table?',
    promptEn: 'What is the average time complexity of looking up a key in a Hash Table?',
    optionsEs: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    optionsEn: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correctAnswer: 'O(1)',
  },
  {
    id: 'pt-9',
    level: 'ADVANCED',
    promptEs: 'En los principios SOLID, ¿qué establece la "D" (Dependency Inversion)?',
    promptEn: 'In SOLID principles, what does "D" (Dependency Inversion) state?',
    optionsEs: [
      'Eliminar todas las bases de datos',
      'Depender de abstracciones, no de implementaciones concretas',
      'Duplicar lógica en cada módulo',
      'Evitar el uso de interfaces',
    ],
    optionsEn: [
      'Remove all databases',
      'Depend on abstractions, not concrete implementations',
      'Duplicate logic across modules',
      'Avoid using interfaces',
    ],
    correctAnswer: 'Depender de abstracciones, no de implementaciones concretas',
  },
  {
    id: 'pt-10',
    level: 'ADVANCED',
    promptEs: '¿Cuál es el artefacto central en Spec-Driven Development (SDD) antes de codificar?',
    promptEn: 'What is the central artifact in Spec-Driven Development (SDD) before coding?',
    optionsEs: [
      'El archivo CSS final',
      'La especificación formal y criterios de aceptación verificables',
      'El bundle minificado',
      'Una captura de pantalla sin requisitos',
    ],
    optionsEn: [
      'The final CSS file',
      'The formal specification and verifiable acceptance criteria',
      'The minified bundle',
      'A screenshot without requirements',
    ],
    correctAnswer: 'La especificación formal y criterios de aceptación verificables',
  },
];

export interface PlacementEvaluation {
  score: number;
  total: number;
  level: DifficultyLevel;
  recommendedPathSlug: string;
  recommendedLessonSlug: string;
}

export function evaluatePlacementTest(
  answers: Array<{ questionId: string; answer: string }>,
): PlacementEvaluation {
  const answerMap = new Map(answers.map((a) => [a.questionId, a.answer.trim().toLowerCase()]));
  let score = 0;

  for (const q of PLACEMENT_QUESTIONS) {
    const userAns = answerMap.get(q.id);
    if (!userAns) continue;
    const esIdx = q.optionsEs.findIndex((o) => o.toLowerCase() === userAns);
    const enIdx = q.optionsEn.findIndex((o) => o.toLowerCase() === userAns);
    const correctIdx = q.optionsEs.findIndex(
      (o) => o.toLowerCase() === q.correctAnswer.toLowerCase(),
    );
    if (
      userAns === q.correctAnswer.toLowerCase() ||
      (correctIdx >= 0 && (esIdx === correctIdx || enIdx === correctIdx))
    ) {
      score += 1;
    }
  }

  if (score <= 4) {
    return {
      score,
      total: PLACEMENT_QUESTIONS.length,
      level: 'BEGINNER',
      recommendedPathSlug: 'fundamentals',
      recommendedLessonSlug: 'variables-y-tipos',
    };
  }
  if (score <= 7) {
    return {
      score,
      total: PLACEMENT_QUESTIONS.length,
      level: 'INTERMEDIATE',
      recommendedPathSlug: 'frontend',
      recommendedLessonSlug: 'dom-y-eventos',
    };
  }
  return {
    score,
    total: PLACEMENT_QUESTIONS.length,
    level: 'ADVANCED',
    recommendedPathSlug: 'clean-architecture',
    recommendedLessonSlug: 'principios-solid-y-sdd',
  };
}
