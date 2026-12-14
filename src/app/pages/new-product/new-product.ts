import { ChangeDetectorRef, Component, inject, OnInit, viewChild } from '@angular/core';
import {
  FormControl,
  FormGroup,
  NgForm,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MenuService } from '../../services/menu-service';
import { CategoryService } from '../../services/categories-service';
import { Products } from '../../services/products-service';
import { AuthService } from '../../services/auth-service';
import { BackButton } from '../../components/back-button/back-button';

@Component({
  selector: 'app-new-product',
  imports: [ReactiveFormsModule, BackButton],
  templateUrl: './new-product.html',
  styleUrls: ['./new-product.css']
})
export class NewProductPage implements OnInit {
  menuService = inject(MenuService);
  router = inject(Router);
  route = inject(ActivatedRoute);
  private _productService = inject(Products);
  private _categoryService = inject(CategoryService);
  cdr = inject(ChangeDetectorRef);
  private authService = inject(AuthService);

  // Link para volver al menú del dueño
  menuLink = '/menu/' + this.authService.getUserIdFromToken();
  categories: any[] = [];

  errorEnBack = false;
  isLoading = false;

  productForm = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    description: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    price: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    categoryId: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    featured: new FormControl(false, { nonNullable: true }),
    labels: new FormControl(['None'], {
      nonNullable: true,
      validators: [Validators.required]
    }),
    recommendedFor: new FormControl(0, {
      nonNullable: true,
      validators: [Validators.required]
    }),
    discount: new FormControl(0, {
      nonNullable: true,
      validators: [Validators.required]
    }),
    hasHappyHour: new FormControl(true, {
      nonNullable: true,
      validators: [Validators.required]
    })
  });

  restaurantId = '';
  currentProductId: string | null = null;
  prodForm = viewChild<NgForm>('prodForm');
  isEditMode = false;

  productData = {
    id: '',
    name: '',
    price: null as number | null
  };

  async ngOnInit() {
    this.isEditMode = this.router.url.includes('edit');

    if (this.isEditMode) {
      this.currentProductId = this.route.snapshot.paramMap.get('id');
      this.restaurantId = this.route.snapshot.queryParamMap.get('restaurantId') ?? '';
    } else {
      this.restaurantId = this.route.snapshot.paramMap.get('restaurantId')
        || this.route.snapshot.paramMap.get('id')
        || '';
    }

    this.categories = await this._categoryService.getCategories();
    this.cdr.detectChanges();

    if (this.isEditMode && this.currentProductId) {
      try {
        const product = await this._productService.getProductById(Number(this.currentProductId));

        this.productForm.patchValue({
          ...product,
          labels: ['None']
        });

        this.cdr.detectChanges();
      } catch (error) {
        this.errorEnBack = true;
      }
    }
  }

  async saveProduct() {
    if (this.productForm.invalid || this.isLoading) return;

    const product = this.productForm.getRawValue();
    const discount = Number(product.discount);

    if (!Number.isFinite(discount) || discount < 0 || discount > 100) {
      alert('Ingresá un descuento entre 0 y 100.');
      return;
    }

    this.isLoading = true;
    this.errorEnBack = false;

    try {
      if (this.isEditMode) {
        const id = this.currentProductId;
        if (!id) throw new Error('Falta el ID del producto.');

        const current = await this._productService.getProductById(Number(id));

        await this._productService.updateProduct(id, {
          ...product,
          discount: current.discount,
          hasHappyHour: current.hasHappyHour
        });

        if (discount !== Number(current.discount)) {
          await this._productService.updateDiscount(id, discount);
        }

        if (product.hasHappyHour !== current.hasHappyHour) {
          await this._productService.toggleHappyHour(id);
        }
      } else {
        await this._productService.createProduct(this.restaurantId, {
          ...product,
          discount
        });
      }
    } catch (error) {
      this.errorEnBack = true;
      const message = error instanceof Error ? error.message : 'Error inesperado.';
      alert(`No se pudo completar el guardado. ${message}`);
      return;
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }

    await this.router.navigate(['/menu', this.restaurantId]);
  }
}