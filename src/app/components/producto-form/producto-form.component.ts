// producto-form.component.ts
import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';

import { Product, Categoria, Proveedor } from '../../core/models/producto.model';
import { ProductService } from '../../core/services/producto.service';
import { CategoriaService } from '../../core/services/categoria.service';
import { ProveedorService } from '../../core/services/proveedor.service';

@Component({
  selector: 'app-producto-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './producto-form.component.html',
  styleUrls: ['./producto-form.component.css'],
})
export class ProductoFormComponent implements OnInit {
  productForm: FormGroup;
  isEditMode = false;
  isLoading = false;

  categorias: Categoria[] = [];
  subcategorias: Categoria[] = [];
  proveedores: Proveedor[] = [];
  nivelesStock = ['Alto', 'Medio', 'Bajo'];

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private categoriaService: CategoriaService,
    private proveedorService: ProveedorService,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<ProductoFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { product: Product }
  ) {
    this.productForm = this.createForm();
  }

  ngOnInit(): void {
    this.loadInitialData();

    if (this.data?.product) {
      this.isEditMode = true;
      // Cargar datos después de que se carguen las categorías y proveedores
      setTimeout(() => {
        this.loadFormData(this.data.product);
      }, 100);
    }
  }

  private createForm(): FormGroup {
    return this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2)]],
      categoriaId: ['', Validators.required],
      precio: ['', [Validators.required, Validators.min(0)]],
      descripcion: ['', [Validators.required, Validators.minLength(10)]],
      cantidad: ['', [Validators.required, Validators.min(0)]],
      proveedorId: ['', Validators.required],
      stock: ['', Validators.required]
    });
  }

  private loadInitialData(): void {
    this.isLoading = true;

    // Cargar categorías principales
    this.categoriaService.getCategoriasPrincipales().subscribe({
      next: (categorias) => {
        this.categorias = categorias;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading categories:', error);
        this.isLoading = false;
      }
    });

    // Cargar proveedores
    this.proveedorService.getProveedores().subscribe({
      next: (proveedores) => {
        this.proveedores = proveedores;
      },
      error: (error) => {
        console.error('Error loading providers:', error);
      }
    });
  }

  onCategoriaChange(categoriaId: string): void {
    if (categoriaId) {
      this.categoriaService.getSubcategoriasByCategoria(categoriaId).subscribe({
        next: (subcategorias) => {
          this.subcategorias = subcategorias;
          // Si hay subcategorías, limpiar la selección actual
          if (subcategorias.length > 0) {
            this.productForm.get('categoriaId')?.setValue('');
          }
        },
        error: (error) => {
          console.error('Error loading subcategories:', error);
          this.subcategorias = [];
        }
      });
    } else {
      this.subcategorias = [];
    }
  }

  private loadFormData(product: Product): void {
    this.productForm.patchValue({
      nombre: product.nombre,
      categoriaId: product.categoriaId,
      precio: product.precio,
      descripcion: product.descripcion,
      cantidad: product.cantidad,
      proveedorId: product.proveedorId,
      stock: product.stock
    });

    // Cargar subcategorías si la categoría tiene
    this.onCategoriaChange(this.getCategoriaPadreId(product.categoriaId));
  }

  private getCategoriaPadreId(categoriaId: string): string {
    // Si es una subcategoría (tiene punto), devolver la categoría padre
    if (categoriaId.includes('.')) {
      return categoriaId.split('.')[0];
    }
    return categoriaId;
  }

  onSubmit(): void {
    if (this.productForm.valid) {
      this.isLoading = true;
      const formData = this.productForm.value;

      const request$ = this.isEditMode
        ? this.productService.updateProduct(this.data.product.id!, formData)
        : this.productService.createProduct(formData);

      request$.subscribe({
        next: () => {
          this.isLoading = false;
          this.showMessage('Producto guardado correctamente', 'success');
          this.dialogRef.close(true);
        },
        error: (error) => {
          this.isLoading = false;
          console.error('Error saving product:', error);
          this.showMessage('Error al guardar el producto', 'error');
        }
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.productForm.controls).forEach(key => {
      this.productForm.get(key)?.markAsTouched();
    });
  }

  private showMessage(message: string, type: 'success' | 'error'): void {
    this.snackBar.open(message, 'Cerrar', {
      duration: 3000,
      panelClass: [`${type}-snackbar`],
      horizontalPosition: 'right',
      verticalPosition: 'top',
    });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  onPrecioInput(event: any): void {
    let value = event.target.value.replace(/[^0-9.]/g, '');
    if (value) {
      const numericValue = parseFloat(value);
      if (!isNaN(numericValue)) {
        this.productForm.get('precio')?.setValue(numericValue.toFixed(2));
      }
    }
  }
}