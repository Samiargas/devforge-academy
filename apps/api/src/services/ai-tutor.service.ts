import { GoogleGenAI } from '@google/genai';
import type { AiTutorRequest, CodeLanguage, DifficultyLevel, Locale } from '@devforge/shared';
import { getLessonBySlug } from '@devforge/shared';

export interface AiStatus {
  available: boolean;
  mode: 'gemini' | 'local-fallback';
  model: string;
  dailyQuota: number;
}

export interface AiReply {
  content: string;
  providerMode: 'gemini' | 'local-fallback';
  model: string;
}

export class AiTutorService {
  private readonly apiKey: string | undefined;
  private readonly model: string;
  private readonly dailyQuota: number;

  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY?.trim() || undefined;
    this.model = process.env.GEMINI_MODEL?.trim() || 'gemini-4-hydrogen';
    this.dailyQuota = Number(process.env.AI_DAILY_QUOTA || 30);
  }

  getStatus(): AiStatus {
    return {
      available: Boolean(this.apiKey),
      mode: this.apiKey ? 'gemini' : 'local-fallback',
      model: this.model,
      dailyQuota: this.dailyQuota,
    };
  }

  private getClient(): GoogleGenAI | null {
    if (!this.apiKey) return null;
    return new GoogleGenAI({ apiKey: this.apiKey });
  }

  async respond(req: AiTutorRequest): Promise<AiReply> {
    const client = this.getClient();
    if (!client) {
      return {
        content: this.buildLocalFallbackReply(req),
        providerMode: 'local-fallback',
        model: 'local-pedagogical-engine',
      };
    }

    const langInstruction =
      req.locale === 'es'
        ? 'Responde en español claro, conciso y alentador.'
        : 'Respond in clear, concise, encouraging English.';

    const modePrompt =
      req.mode === 'ERROR_EXPLAIN'
        ? 'Explica la causa raíz del error de forma didáctica y sugiere 1 paso concreto de depuración sin entregar la solución final completa.'
        : req.mode === 'INTERVIEW'
          ? 'Actúa como entrevistador técnico senior. Haz una pregunta de seguimiento o evalúa la respuesta del candidato con una rúbrica breve (Claridad, Complejidad, Casos Borde).'
          : 'Actúa como tutor socrático de desarrollo de software. Da pistas progresivas y haz preguntas guía sin regalar el código resuelto completo.';

    const systemInstruction = `${modePrompt} ${langInstruction} Lección actual: ${req.lessonTitle} (${req.lessonSlug}).`;
    const historyBlock = req.history
      .map((m) => `${m.role === 'user' ? 'Estudiante' : 'Tutor'}: ${m.content}`)
      .join('\n');

    const inputParts = [
      historyBlock ? `Historial:\n${historyBlock}\n` : '',
      req.code ? `Código del estudiante:\n\`\`\`\n${req.code}\n\`\`\`\n` : '',
      req.errorOutput ? `Error observado:\n${req.errorOutput}\n` : '',
      `Consulta: ${req.question}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const interaction = await client.interactions.create({
        model: this.model,
        system_instruction: systemInstruction,
        input: inputParts,
        store: false,
      });

      const text = interaction.output_text?.trim();
      if (text) {
        return { content: text, providerMode: 'gemini', model: this.model };
      }
    } catch {
      // Graceful degradation on API/network failure (REQ-036)
    }

    return {
      content: this.buildLocalFallbackReply(req),
      providerMode: 'local-fallback',
      model: 'local-pedagogical-engine',
    };
  }

  async generateExtraExercise(input: {
    topic: string;
    language: CodeLanguage;
    difficulty: DifficultyLevel;
    locale: Locale;
  }) {
    const client = this.getClient();
    if (client) {
      try {
        const prompt =
          input.locale === 'es'
            ? `Crea 1 ejercicio práctico breve de programación sobre "${input.topic}" en ${input.language} (nivel ${input.difficulty}). Responde en JSON con claves: title, prompt, starterCode, hint.`
            : `Create 1 short coding exercise on "${input.topic}" in ${input.language} (${input.difficulty}). Return JSON with keys: title, prompt, starterCode, hint.`;

        const interaction = await client.interactions.create({
          model: this.model,
          input: prompt,
          store: false,
        });
        const raw = interaction.output_text ?? '';
        const match = raw.match(/\{[\s\S]*\}/);
        if (match) {
          const parsed = JSON.parse(match[0]);
          if (parsed.title && parsed.prompt) {
            return { ...parsed, providerMode: 'gemini' as const };
          }
        }
      } catch {
        // Fallback below
      }
    }

    return {
      title:
        input.locale === 'es'
          ? `Práctica guiada: ${input.topic}`
          : `Guided Practice: ${input.topic}`,
      prompt:
        input.locale === 'es'
          ? `Escribe una función pura en ${input.language} que resuelva un caso práctico de "${input.topic}" manejando al menos un caso borde (entrada vacía o valor límite).`
          : `Write a pure ${input.language} function solving a practical "${input.topic}" case while handling at least one edge case.`,
      starterCode:
        input.language === 'python'
          ? `def resolver(entrada):\n    # Practica: ${input.topic}\n    return entrada\n`
          : `function resolver(entrada) {\n  // Practica: ${input.topic}\n  return entrada;\n}\n`,
      hint:
        input.locale === 'es'
          ? 'Define primero los casos borde (guard clauses) y prueba con 2 ejemplos pequeños.'
          : 'Handle edge cases with guard clauses first and test with 2 small examples.',
      providerMode: 'local-fallback' as const,
    };
  }

  async generateFlashcards(lessonSlug: string, locale: Locale) {
    const lesson = getLessonBySlug(lessonSlug);
    const fallbackCards =
      lesson?.flashcards.map((fc) => ({
        front: locale === 'es' ? fc.frontEs : fc.frontEn,
        back: locale === 'es' ? fc.backEs : fc.backEn,
      })) ?? [
        {
          front:
            locale === 'es'
              ? `¿Cuál es la idea principal de ${lessonSlug}?`
              : `What is the core concept of ${lessonSlug}?`,
          back:
            locale === 'es'
              ? 'Aplica descomposición en pasos pequeños, valida casos borde y verifica con pruebas unitarias.'
              : 'Break problems into small pure steps, validate edge cases, and verify with unit tests.',
        },
      ];

    const client = this.getClient();
    if (!client || !lesson) {
      return { flashcards: fallbackCards, providerMode: 'local-fallback' as const };
    }

    try {
      const interaction = await client.interactions.create({
        model: this.model,
        input: `Genera 3 flashcards en ${locale === 'es' ? 'español' : 'inglés'} sobre la lección "${lesson.titleEs}". Devuelve solo un JSON array de objetos {"front":"...","back":"..."}.`,
        store: false,
      });
      const raw = interaction.output_text ?? '';
      const match = raw.match(/\[[\s\S]*\]/);
      if (match) {
        const parsed = JSON.parse(match[0]);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return { flashcards: parsed, providerMode: 'gemini' as const };
        }
      }
    } catch {
      // Fallback below
    }

    return { flashcards: fallbackCards, providerMode: 'local-fallback' as const };
  }

  private buildLocalFallbackReply(req: AiTutorRequest): string {
    const lesson = getLessonBySlug(req.lessonSlug);
    const isEs = req.locale === 'es';

    if (req.mode === 'ERROR_EXPLAIN' && req.errorOutput) {
      const err = req.errorOutput;
      let diagnosis = isEs
        ? 'Revisa los tipos de datos retornados y asegúrate de no omitir la sentencia `return`.'
        : 'Check the returned data types and ensure your function includes a `return` statement.';

      if (/ReferenceError/i.test(err)) {
        diagnosis = isEs
          ? 'Un `ReferenceError` indica que usaste una variable o función no declarada o con diferente ortografía.'
          : 'A `ReferenceError` means a variable or function name is undeclared or misspelled.';
      } else if (/TypeError/i.test(err)) {
        diagnosis = isEs
          ? 'Un `TypeError` suele ocurrir al invocar un método sobre `undefined`/`null` o un tipo inesperado.'
          : 'A `TypeError` happens when accessing a property/method on `undefined`/`null` or the wrong type.';
      } else if (/SyntaxError|IndentationError/i.test(err)) {
        diagnosis = isEs
          ? 'Hay un error de sintaxis o indentación: revisa paréntesis, llaves, comillas o espacios.'
          : 'There is a syntax or indentation error: inspect brackets, quotes, colons, or spacing.';
      } else if (/TIMEOUT|Tiempo límite/i.test(err)) {
        diagnosis = isEs
          ? 'El código tardó demasiado: verifica que tus ciclos `while`/`for` avancen hacia una condición de salida.'
          : 'Execution timed out: verify that your loops advance toward a terminating condition.';
      }

      return isEs
        ? `**[Modo Tutor Local — Sin GEMINI_API_KEY]**\n\n**Diagnóstico del error:** ${diagnosis}\n\n**Siguiente paso sugerido:** Agrega un \`console.log\` temporal con las entradas para comprobar qué valor llega antes del fallo.`
        : `**[Local Tutor Mode — No GEMINI_API_KEY]**\n\n**Error diagnosis:** ${diagnosis}\n\n**Next step:** Log the input values to inspect the state right before failure.`;
    }

    if (req.mode === 'INTERVIEW') {
      return isEs
        ? `**[Entrevistador Local — Modo Offline]**\n\nBuena base en tu respuesta sobre "${req.lessonTitle}". Para llevarla a nivel Senior:\n1. Especifica la **complejidad temporal y espacial (Big-O)**.\n2. Menciona al menos **2 casos borde** (entrada vacía, nulos o duplicados).\n3. Explica cómo escribirías una **prueba unitaria** para verificarla.\n\n*(Configura \`GEMINI_API_KEY\` en \`apps/api\` para entrevistas adaptativas con Gemini).*`
        : `**[Local Interviewer — Offline Mode]**\n\nSolid start on "${req.lessonTitle}". To reach Senior depth, cover Big-O complexity, 2 edge cases, and unit-testing strategy.`;
    }

    const hint = lesson?.exercise
      ? isEs
        ? lesson.exercise.hintsEs[0]
        : lesson.exercise.hintsEn[0]
      : undefined;

    return isEs
      ? `**[Tutor Local — Degradación Elegante sin GEMINI_API_KEY]**\n\nSobre **${req.lessonTitle}**:\n${hint ? `- **Pista pedagógica:** ${hint}\n` : ''}- Divide el problema en: 1) validar casos borde, 2) transformar los datos, 3) retornar el tipo exacto esperado por las pruebas.\n\n*(Para habilitar respuestas generativas con Gemini \`${this.model}\`, define \`GEMINI_API_KEY\` en tu \`.env\`).*`
      : `**[Local Tutor — Graceful Fallback without GEMINI_API_KEY]**\n\nFor **${req.lessonTitle}**:\n${hint ? `- **Pedagogical hint:** ${hint}\n` : ''}- Break the task into: 1) edge-case guard clauses, 2) core transformation, 3) exact return type verification.`;
  }
}
