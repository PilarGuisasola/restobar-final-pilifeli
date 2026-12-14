import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MenuService } from '../../services/menu-service';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../services/categories-service';
import { Spinner } from '../../components/spinner/spinner';
import { BackButton } from '../../components/back-button/back-button';
import { AuthService } from '../../services/auth-service';

@Component({
  selector: 'app-categories',
  imports: [FormsModule, BackButton],
  templateUrl: './categories.html',
  styleUrl: './categories.css',
})
export class Categories implements OnInit {

  router = inject(Router);
  menuService = inject(MenuService);
  _categoryService = inject(CategoryService)
  cdr = inject(ChangeDetectorRef);
  private authService = inject(AuthService);

  // Link para volver al menú del dueño
  menuLink = '/menu/' + this.authService.getUserIdFromToken();

  categories: any[] = [];
  isEditing = false;
  categoryData = { id: '', name: '' };
  isLoading = false; 

  ngOnInit() {
    this.loadCategories();
  }

  async loadCategories() {
    this.isLoading = true; 

    try {
      this.categories = await this._categoryService.getCategories();

    } catch (error) {
      console.error('Hubo un error cargando las categorías:', error);
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

    async saveCategory(form: any) {
    if (form.invalid) return;

    this.isLoading = true;

    try {
      if (this.isEditing) {
        await this._categoryService.editCategory(this.categoryData.id, this.categoryData.name);
      } else {
        await this._categoryService.createCategory(this.categoryData.name);
      }
      this.cancelEdit();
      await this.loadCategories();
    } catch (error) {
      alert('Error al guardar la categoría. Verifique su conexión o sesión.');
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  async deleteCategory(id: string) {
    if (!confirm('¿Seguro que deseas eliminar esta categoría?')) return;

    try {
      this.isLoading = true;
      await this._categoryService.deleteCategory(id);
      await this.loadCategories();
    } catch (error) {
      alert('No se pudo eliminar la categoría.');
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }
  selectCategoryToEdit(cat: any) {
    this.isEditing = true;
    this.categoryData = { ...cat };
  }
  cancelEdit() {
    this.isEditing = false;
    this.categoryData = { id: '', name: '' };
  }

} 
