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
import { BehaviorSubject, catchError, combineLatest, finalize, map, Observable, of, shareReplay, startWith, Subject, switchMap, tap } from 'rxjs';
import { emptyPaginated } from '../../../../core/common/response.model';

import { TooltipModule } from 'primeng/tooltip';
import { InputText } from "primeng/inputtext";
import { BlockUIModule } from 'primeng/blockui';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { IconField } from "primeng/iconfield";
import { InputIcon } from "primeng/inputicon";
import { MenuItem } from 'primeng/api';
import { FizDataPanel, FizPageHeader } from '../../../../shared/components';



@Component({
  selector: 'app-categories',
  imports: [
    SelectButtonModule,
    CommonModule,
    FormsModule,
    ButtonDirective,
    CategoriesFormComponent,
    CategoriesList,
    TooltipModule,
    InputText,
    BlockUIModule,
    ProgressSpinnerModule,
    IconField,
    InputIcon,
    FizPageHeader,
    FizDataPanel,
],
  templateUrl: './categories.html',
  styleUrl: './categories.css',
})
export class CategoriesComponent implements OnInit {
  businessService = inject(BusinessService);
  messageService = inject(MessageService);
  breadcrumbHome: MenuItem = { icon: 'pi pi-home', routerLink: '/principal/dashboard' };
  breadcrumbItems: MenuItem[] = [{ label: 'Finanzas' }, { label: 'Categorias' }];
  visibleCount: number = 10;
  currentType: string = 'INCOME';
  viewDialogForm = false;

  categorieSelected: CategoriesModel | null = null;
  isLoading$ = new BehaviorSubject<boolean>(true);
  isLoading: boolean = false;

  stateOptions: any[] = [
    { label: 'Ingresos', value: 'INCOME', icon: 'pi pi-arrow-up-right' },
    { label: 'Gastos', value: 'EXPENSE', icon: 'pi pi-arrow-down-left' },
    { label: 'Todas', value: '', icon: 'pi pi-list' },
  ];

  categories$: Observable<CategoriesModel[]> = of([]);
  private refreshTrigger$ = new BehaviorSubject<void>(undefined);
  private typeFilter$ = new BehaviorSubject<string>(this.currentType);
  private searchTerm$ = new BehaviorSubject<string>('');

  newCategoria() {
    this.viewDialogForm = true;
    this.categorieSelected = null;
  }

  changeType() {
    this.visibleCount = 10;
    this.typeFilter$.next(this.currentType);
  }

  ngOnInit(): void {
    // Consulta a la BD solo cuando refresca o cambia el tipo
    const categoriesSource$ = combineLatest([this.refreshTrigger$, this.typeFilter$]).pipe(
      tap(() => this.isLoading$.next(true)),
      switchMap(([_, type]) => {
        return this.businessService.getCategories({ type, limit: 100 }).pipe(
          catchError((err) => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'No se pudieron cargar las categorías',
            });
            return of({ data: emptyPaginated<CategoriesModel>() }); // Paginado vacío para no romper la lista
          }),
        );
      }),
      map((resp) => resp?.data?.items ?? []),
      tap(() => this.isLoading$.next(false)),
    );

    // Filtrado local por searchTerm
    this.categories$ = combineLatest([categoriesSource$, this.searchTerm$]).pipe(
      map(([categories, search]) => categories.filter((cat) => cat.name.toLowerCase().includes(search.toLowerCase()))),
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
    } else if ($event.key === 'create') {
      this.newCategoria();
    }
  }

  filter(eve: Event) {
    this.searchTerm$.next((eve.target as HTMLInputElement).value);
  }

  saveCategorie(categorie: CategoriesModel) {
    this.isLoading = true;
    this.businessService.createCategory(categorie).subscribe({
      next: (resp) => {
        this.messageService.add({
          severity: 'success',
          summary: 'Categoría creada',
          detail: 'La categoría se ha creado exitosamente',
        });
        this.isLoading = false;

        this.viewDialogForm = false;
        this.refreshTrigger$.next();
      },
      error: (err) => {
        this.isLoading = false;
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
    this.isLoading = true;
    this.businessService.deleteCategory(categorie.idCategory!).subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'Categoría eliminada',
          detail: 'La categoría se ha eliminado exitosamente',
        });
        this.isLoading = false;
        this.viewDialogForm = false;
        this.refreshTrigger$.next();
      },
      error: (err) => {
        this.isLoading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error al eliminar categoría',
          detail: err.error.message || err.message || 'Ocurrió un error al eliminar la categoría',
        });
      },
    });
  }
}
