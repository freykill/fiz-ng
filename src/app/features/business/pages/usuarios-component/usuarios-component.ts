import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ButtonDirective } from 'primeng/button';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { MenuItem, MessageService } from 'primeng/api';
import { FizDataPanel, FizPageHeader } from '../../../../shared/components';
import { UserService } from '../../../../core/services/user.service';
import { UpdateUserRequest, UserModel } from '../../../auth/models/user.model';
import { PerfilForm } from './perfil-form/perfil-form';

@Component({
  selector: 'app-usuarios-component',
  imports: [
    CommonModule,
    ButtonDirective,
    ProgressSpinnerModule,
    FizPageHeader,
    FizDataPanel,
    PerfilForm,
  ],
  templateUrl: './usuarios-component.html',
  styleUrl: './usuarios-component.css',
})
export class UsuariosComponent implements OnInit {
  private userService = inject(UserService);
  private messageService = inject(MessageService);

  breadcrumbHome: MenuItem = { icon: 'pi pi-home', routerLink: '/principal/dashboard' };
  breadcrumbItems: MenuItem[] = [{ label: 'Configuracion' }, { label: 'Perfil' }];

  user = signal<UserModel | null>(null);
  isLoading = signal(false);
  isSaving = signal(false);
  viewDialogForm = signal(false);

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile() {
    this.isLoading.set(true);
    this.userService.getMe().subscribe({
      next: (res) => {
        this.isLoading.set(false);
        if (res.data) this.user.set(res.data);
      },
      error: (err) => {
        this.isLoading.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: err.error?.message || err.message || 'No se pudo cargar el perfil',
        });
      },
    });
  }

  openEdit() {
    this.viewDialogForm.set(true);
  }

  acciones($event: { key: string; value: UpdateUserRequest }) {
    if ($event.key === 'save') {
      this.save($event.value);
    }
  }

  save(payload: UpdateUserRequest) {
    this.isSaving.set(true);
    this.userService.updateMe(payload).subscribe({
      next: (res) => {
        this.isSaving.set(false);
        this.viewDialogForm.set(false);
        if (res.data) this.user.set(res.data);
        this.messageService.add({
          severity: 'success',
          summary: 'Perfil actualizado',
          detail: 'Tus datos se han actualizado exitosamente',
        });
      },
      error: (err) => {
        this.isSaving.set(false);
        this.messageService.add({
          severity: 'error',
          summary: 'Error al actualizar',
          detail: err.error?.message || err.message || 'No se pudo actualizar el perfil',
        });
      },
    });
  }
}
