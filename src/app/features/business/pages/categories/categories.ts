import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { SelectButtonModule } from 'primeng/selectbutton';
import { FormsModule } from '@angular/forms';
import { ButtonDirective } from 'primeng/button';
import { CategoriesFormComponent } from './components/categories-form/categories-form';
import { CategoriesModel } from '../../models/categories.mode';
import { BusinessService } from '../../../../core/services/business.service';
import { MessageService } from 'primeng/api';
import { CategoriesList } from "./components/categories-list/categories-list";
import { BehaviorSubject, catchError, combineLatest, map, Observable, of, shareReplay, startWith, Subject, switchMap } from 'rxjs';

import { TooltipModule } from 'primeng/tooltip';
import { InputText } from "primeng/inputtext";



@Component({
  selector: 'app-categories',
  imports: [SelectButtonModule, CommonModule, FormsModule, ButtonDirective, CategoriesFormComponent, CategoriesList, TooltipModule, InputText],
  templateUrl: './categories.html',
  styleUrl: './categories.css',
})
export class CategoriesComponent implements OnInit {
  businessService = inject(BusinessService);
  messageService = inject(MessageService);
  visibleCount: number = 10;
  currentType: string = 'INCOME';
  viewDialogForm = false;

  categories$!: Observable<CategoriesModel[]>;
  categorieSelected: CategoriesModel | null = null;

  stateOptions: any[] = [
    { label: 'Ingresos', value: 'INCOME', icon: 'pi pi-arrow-up-right' },
    { label: 'Gastos', value: 'EXPENSE', icon: 'pi pi-arrow-down-left' },
    { label: 'Todos', value: '', icon: 'pi pi-list' },
  ];

  private refreshTrigger$ = new BehaviorSubject<void>(undefined);
  private typeFilter$ = new BehaviorSubject<string>(this.currentType);

  newCategoria() {
    this.viewDialogForm = true;
    this.categorieSelected = null;
  }

  changeType() {
    this.visibleCount = 10;
    this.typeFilter$.next(this.currentType);
  }

  ngOnInit(): void {
    this.categories$ = combineLatest([this.refreshTrigger$, this.typeFilter$]).pipe(
      switchMap(([_, type]) => this.businessService.getCategories(type)),
      map((resp) => resp.data || []),
      catchError((err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron cargar las categorías',
        });
        return of([]);
      }),
      startWith([]),
    );

    this.refreshTrigger$.next();
  }

  accionesCategories($event: { key: string; value?: CategoriesModel }) {
    if ($event.key === 'save') {
      if (!$event.value) return;

      if ($event.value?.idCategory) {
        this.updateCategorie($event.value);
      } else {
        this.saveCategorie($event.value!);
      }
    }
  }

  accionesCategoriesList($event: { key: string; value?: any }) {
    if ($event.key === 'edit') {
      const category: CategoriesModel = $event.value;
      this.categorieSelected = category;
      this.viewDialogForm = true;
    } else if ($event.key === 'delete') {
      const category: CategoriesModel = $event.value;
      this.deleteCategorie(category);
    }else if ($event.key === 'viewMore'){
      this.visibleCount += 10;
    }
  }

  filter(eve: Event){
      console.log((eve.target as HTMLInputElement).value)
  }

  saveCategorie(categorie: CategoriesModel) {
    this.businessService.createCategory(categorie).subscribe({
      next: (resp) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Categoría creada',
          detail: 'La categoría se ha creado exitosamente',
        });
        this.viewDialogForm = false;
        this.refreshTrigger$.next();
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error al crear categoría',
          detail: err.error.message || err.message || 'Ocurrió un error al crear la categoría',
        });
      },
    });
  }

  updateCategorie(categorie: CategoriesModel) {
    this.businessService.updateCategory(categorie.idCategory!, categorie).subscribe({
      next: (resp) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Categoría creada',
          detail: 'La categoría se ha creado exitosamente',
        });
        this.viewDialogForm = false;
        this.refreshTrigger$.next();
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error al crear categoría',
          detail: err.error.message || err.message || 'Ocurrió un error al crear la categoría',
        });
      },
    });
  }

  deleteCategorie(categorie: CategoriesModel) {
    this.businessService.deleteCategory(categorie.idCategory!).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Categoría eliminada',
          detail: 'La categoría se ha eliminado exitosamente',
        });
        this.viewDialogForm = false;
        this.refreshTrigger$.next();
      },
      error: (err) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error al eliminar categoría',
          detail: err.error.message || err.message || 'Ocurrió un error al eliminar la categoría',
        });
      },
    });
  }
}
