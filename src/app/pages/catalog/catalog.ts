import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product-service';
import { ProductModel } from '../../core/models/product-model';

@Component({
  selector: 'app-catalog',
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './catalog.html',
  styleUrl: './catalog.css',
})
export class Catalog {
  private productService = inject(ProductService)

  categories = [
    'Всі категорії',
    'Гальмівна система',
    'Запчастини для ТО',
    'Оливи і автохімія',
    'Підвіска та рульове',
    'Двигун і система вихлопу'
  ];

  availableBrands = ['BREMBO', 'INA-FOR', 'BOSCH', 'CTR', 'MOTUL'];
  availableCarMakes = ['GEELY', 'CHERY', 'DAEWOO', 'BYD', 'GREAT WALL'];

  selectedCategory = signal<string>('Всі категорії');
  selectedBrands = signal<string[]>([]);
  selectedCarMakes = signal<string[]>([]);
  onlyInStock = signal<boolean>(false);
  minPrice = signal<number | null>(null);
  maxPrice = signal<number | null>(null);
  sortOrder = signal<'popular' | 'price-asc' | 'price-desc' | 'name'>('popular');

  allProducts: ProductModel[] = this.productService.getAllProducts();

  filteredProducts = computed(() => {
    let result = [...this.allProducts];

    // Фільтр за категорією
    if (this.selectedCategory() !== 'Всі категорії') {
      result = result.filter(p => p.category === this.selectedCategory());
    }

    // Тільки в наявності
    if (this.onlyInStock()) {
      result = result.filter(p => p.stock);
    }

    // За обраними брендами
    if (this.selectedBrands().length > 0) {
      result = result.filter(p => this.selectedBrands().includes(p.brand));
    }

    // За марками авто
    if (this.selectedCarMakes().length > 0) {
      result = result.filter(p => p.carMake && this.selectedCarMakes().includes(p.carMake));
    }

    // Ціна "Від"
    if (this.minPrice() !== null && this.minPrice()! > 0) {
      result = result.filter(p => p.price >= this.minPrice()!);
    }

    // Ціна "До"
    if (this.maxPrice() !== null && this.maxPrice()! > 0) {
      result = result.filter(p => p.price <= this.maxPrice()!);
    }

    // Сортування
    switch (this.sortOrder()) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'popular':
      default:
        result.sort((a, b) => a.id - b.id);
        break;
    }

    return result;
  });

  selectCategory(category: string): void {
    this.selectedCategory.set(category);
  }

  toggleBrand(brand: string): void {
    const current = this.selectedBrands();
    if (current.includes(brand)) {
      this.selectedBrands.set(current.filter(b => b !== brand));
    } else {
      this.selectedBrands.set([...current, brand]);
    }
  }

  toggleCarMake(carMake: string): void {
    const current = this.selectedCarMakes();
    if (current.includes(carMake)) {
      this.selectedCarMakes.set(current.filter(c => c !== carMake));
    } else {
      this.selectedCarMakes.set([...current, carMake]);
    }
  }

  resetFilters(): void {
    this.selectedCategory.set('Всі категорії');
    this.selectedBrands.set([]);
    this.selectedCarMakes.set([]);
    this.onlyInStock.set(false);
    this.minPrice.set(null);
    this.maxPrice.set(null);
    this.sortOrder.set('popular');
  }

  hasActiveFilters = computed(() => {
    return (
      this.selectedCategory() !== 'Всі категорії' ||
      this.selectedBrands().length > 0 ||
      this.selectedCarMakes().length > 0 ||
      this.onlyInStock() ||
      this.minPrice() !== null ||
      this.maxPrice() !== null
    );
  });
}
