import { Injectable, signal } from '@angular/core';

export type SessionEventKind = 'ok' | 'warn' | 'error' | 'info';

export interface SessionEvent {
  id: number;
  time: Date;
  kind: SessionEventKind;
  text: string;
}

const MAX_EVENTS = 40;

/**
 * Bitácora en memoria de lo que pasa con la sesión, para mostrarla en el panel de seguridad.
 * No se persiste: al recargar la página empieza de cero.
 */
@Injectable({ providedIn: 'root' })
export class SessionMonitorService {
  private nextId = 0;

  readonly events = signal<SessionEvent[]>([]);
  /** Último access token emitido, para que la interfaz reaccione a las renovaciones. */
  readonly accessToken = signal<string | null>(null);
  readonly renewals = signal(0);
  /** Refresh token ya rotado: solo sirve para demostrar que el backend lo rechaza. */
  readonly usedRefreshToken = signal<string | null>(null);

  log(kind: SessionEventKind, text: string): void {
    const event = { id: ++this.nextId, time: new Date(), kind, text };
    this.events.update((list) => [event, ...list].slice(0, MAX_EVENTS));
  }

  reset(): void {
    this.events.set([]);
    this.accessToken.set(null);
    this.renewals.set(0);
    this.usedRefreshToken.set(null);
  }
}
