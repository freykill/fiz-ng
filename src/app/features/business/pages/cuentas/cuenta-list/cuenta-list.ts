import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { AccountModel, accountTypeLabel } from '../../../models/account.model';
import { Menu } from 'primeng/menu';
import { CommonModule } from '@angular/common';
import { ButtonDirective } from 'primeng/button';
import { FizAccountIcon, FizEmptyState } from '../../../../../shared/components';

@Component({
  selector: 'app-cuenta-list',
  imports: [Menu, CommonModule, ButtonDirective, FizEmptyState, FizAccountIcon],
  templateUrl: './cuenta-list.html',
  styleUrl: './cuenta-list.css',
})
export class CuentaList {
  confirmationService = inject(ConfirmationService);
  messageService = inject(MessageService);
  @Input() accounts: AccountModel[] = [];
  @Input() isLoading: boolean = false;
  @Output() acciones = new EventEmitter<{ key: string; value: any }>();
  selectedAccount!: AccountModel;

  accountTypeLabel = accountTypeLabel;

  /** Tarjetas fantasma para el esqueleto de carga. */
  skeletons = Array.from({ length: 4 });

  items = [
    {
      label: 'Editar',
      icon: 'pi pi-pencil',
      command: () => {
        this.editMode();
      },
    },
    {
      label: 'Eliminar',
      icon: 'pi pi-trash',
      command: () => {
        this.deleteMode();
      },
    },
  ];

  editMode() {
    if (!this.selectedAccount) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Seleccione una cuenta',
        detail: 'Por favor, seleccione una cuenta para editar.',
      });
    }

    this.acciones.emit({ key: 'edit', value: this.selectedAccount });
  }

  viewLess() {
    this.acciones.emit({ key: 'viewLess', value: null });
  }

  create() {
    this.acciones.emit({ key: 'create', value: null });
  }

  deleteMode() {
    this.confirmationService.confirm({
      message: '¿Está seguro de que desea eliminar esta cuenta?',
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: {
        label: 'Cancelar',
        severity: 'secondary',
        outlined: true,
      },
      acceptButtonProps: {
        label: 'Eliminar',
        severity: 'danger',
      },
      accept: () => {
        this.acciones.emit({ key: 'delete', value: this.selectedAccount });
      },
      // reject: () => {
      //   this.messageService.add({
      //     severity: 'info',
      //     summary: 'Eliminación cancelada',
      //     detail: 'La cuenta no ha sido eliminada.',
      //   });
      // },
    });
  }
}
