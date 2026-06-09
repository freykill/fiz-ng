import { Component, EventEmitter, inject, Input, input, Output } from '@angular/core';
import { CategoriesModel } from '../../../../models/categories.mode';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TooltipModule } from 'primeng/tooltip';
import { FizEmptyState } from '../../../../../../shared/components';

@Component({
  selector: 'app-categories-list',
  imports: [CommonModule, ButtonModule, MenuModule, TooltipModule, FizEmptyState],
  templateUrl: './categories-list.html',
  styleUrl: './categories-list.css',
})
export class CategoriesList {
  @Input() visibleCount: number = 10;
  confirmationService = inject(ConfirmationService);
  messageService = inject(MessageService);
  @Input() categories: CategoriesModel[]  = [];
  @Input() isLoading: boolean = false;
  @Output() acciones = new EventEmitter<{ key: string; value: any }>();
  selectedCategory!: CategoriesModel;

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
    if (!this.selectedCategory) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Seleccione una categoría',
        detail: 'Por favor, seleccione una categoría para editar.',
      });
    }

    this.acciones.emit({ key: 'edit', value: this.selectedCategory });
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
      message: '¿Está seguro de que desea eliminar esta categoría?',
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
        this.acciones.emit({ key: 'delete', value: this.selectedCategory });
      },
      // reject: () => {
      //   this.messageService.add({
      //     severity: 'info',
      //     summary: 'Eliminación cancelada',
      //     detail: 'La categoría no ha sido eliminada.',
      //   });
      // },
    });
  }
}
