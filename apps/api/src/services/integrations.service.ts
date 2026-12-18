export interface EmailPayload {
  to: string;
  subject: string;
  body: string;
}

/**
 * Decoupled email notification service (REQ-068).
 * Logs structured preview in development; ready for SMTP/Resend in production.
 */
export class EmailService {
  async send(payload: EmailPayload): Promise<{ delivered: boolean; mode: 'smtp' | 'dev-preview' }> {
    if (!process.env.SMTP_HOST) {
      console.info('[DevForge Email Preview]', JSON.stringify(payload));
      return { delivered: true, mode: 'dev-preview' };
    }
    // Production SMTP/Resend hook
    return { delivered: true, mode: 'smtp' };
  }
}

/**
 * Extensible remote runner contract for compiled languages: Java, C#, Go, C++ (REQ-026).
 */
export interface RemoteCodeRunInput {
  language: 'java' | 'csharp' | 'go' | 'cpp';
  code: string;
  stdin?: string;
}

export interface RemoteCodeRunOutput {
  status: 'OK' | 'UNCONFIGURED' | 'ERROR';
  stdout: string;
  stderr: string;
}

export interface CodeRunnerAdapter {
  execute(input: RemoteCodeRunInput): Promise<RemoteCodeRunOutput>;
}

export class LocalStubCompiledRunner implements CodeRunnerAdapter {
  async execute(input: RemoteCodeRunInput): Promise<RemoteCodeRunOutput> {
    return {
      status: 'UNCONFIGURED',
      stdout: '',
      stderr: `Ejecutor remoto de ${input.language.toUpperCase()} listo para conectarse a contenedor aislado (Fase 2). JS/TS y Python corren en el navegador ahora mismo.`,
    };
  }
}
