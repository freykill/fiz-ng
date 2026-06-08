import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';

/**
 * Bus ligero para notificar que se creó/cambió una transacción desde cualquier
 * parte de la app (p. ej. el registro rápido flotante). Las páginas que muestran
 * datos derivados (dashboard, listado de transacciones) se suscriben para refrescar.
 */
@Injectable({ providedIn: 'root' })
export class TransactionEventsService {
  private readonly createdSubject = new Subject<void>();

  /** Se emite cada vez que se registra una transacción. */
  readonly created$: Observable<void> = this.createdSubject.asObservable();

  notifyCreated(): void {
    this.createdSubject.next();
  }
}
