import { Component, EventEmitter, inject, Input, input, Output } from '@angular/core';
import { CategoriesModel } from '../../../../models/categories.mode';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-categories-list',
  imports: [CommonModule, ButtonModule, MenuModule, TooltipModule],
  templateUrl: './categories-list.html',
  styleUrl: './categories-list.css',
})
export class CategoriesList {

  @Input() visibleCount:number = 10;
  confirmationService = inject(ConfirmationService);
  messageService = inject(MessageService);
  @Input() categories: CategoriesModel[] = [];
  @Output() acciones = new EventEmitter<{key:string, value: any}>();
  selectedCategory!: CategoriesModel

  text: any;

  items = [
    {
      label: 'Editar',
      icon: 'pi pi-pencil',
      command: () => {
        this.editMode();
      },
    },
    { label: 'Eliminar', icon: 'pi pi-trash', command: () => {this.deleteMode()}},
  ];

  editMode() {
    if(!this.selectedCategory){
      this.messageService.add({ severity: 'warn', summary: 'Seleccione una categoría', detail: 'Por favor, seleccione una categoría para editar.' });
    }

    this.acciones.emit({key: 'edit', value: this.selectedCategory})
  }

  viewMore(){
    this.acciones.emit({key: 'viewMore', value: null})
  }

  deleteMode(){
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
