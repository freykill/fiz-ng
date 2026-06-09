import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { AccountModel } from '../../../models/account.model';
import { Menu } from "primeng/menu";
import { CommonModule } from '@angular/common';
import { ButtonDirective } from 'primeng/button';
import { FizEmptyState } from '../../../../../shared/components';

@Component({
  selector: 'app-cuenta-list',
  imports: [Menu, CommonModule, ButtonDirective, FizEmptyState],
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

  /** Tarjetas fantasma para el esqueleto de carga. */
  skeletons = Array.from({ length: 4 });

  text: any;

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

  getBackgroundColor(hex: string): string {
    // Convierte #RRGGBB a rgba con opacidad baja
    const rgb = hex.replace('#', '').match(/.{1,2}/g);
    if (!rgb) return hex;
    return `rgba(${parseInt(rgb[0], 16)},${parseInt(rgb[1], 16)},${parseInt(rgb[2], 16)},0.15)`;
  }

  getTextColor(hex: string): string {
    const rgb = hex.replace('#', '').match(/.{1,2}/g);
    if (!rgb) return hex;
    return `rgba(${parseInt(rgb[0], 16)},${parseInt(rgb[1], 16)},${parseInt(rgb[2], 16)},1)`;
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
