// producto.model.ts
export interface Product {
  id?: number;
  nombre: string;
  categoriaId: string;
  categoriaNombre?: string;
  precio: string;
  descripcion: string;
  cantidad: string;
  proveedorId: number;
  proveedorNombre?: string;
  stock: string;
}

export interface Categoria {
  id: string;
  nombre: string;
  categoriaPadreId?: string;
  tipo: 'categoria' | 'subcategoria';
}

export interface Proveedor {
  id: number;
  nombre: string;
  contacto: string;
  telefono: string;
}