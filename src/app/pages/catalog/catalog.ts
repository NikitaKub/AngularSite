import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product-service';
import { ProductModel } from '../../core/models/product-model';
import { ProductCard } from '../../shared/components/product-card/product-card';

const CAR_DATABASE: Record<string, string[]> = {
  GEELY: ['Всі моделі', 'CK / CK-2', 'MK / MK Cross', 'Emgrand EC7', 'GC6'],
  CHERY: [
    'Всі моделі',
    'Amulet (A15)',
    'Tiggo (T11 / FL)',
    'Elara (A21)',
    'Eastar',
    'QQ (S11)',
    'Kimo',
    'Jaggi',
  ],
  DAEWOO: ['Всі моделі', 'Lanos', 'Sens', 'Matiz', 'Nexia'],
  'GREAT WALL': ['Всі моделі', 'Hover H3', 'Hover H5', 'Safe'],
  BYD: ['Всі моделі', 'F3', 'F0'],
  LIFAN: ['Всі моделі', '520 / 620'],
  MG: ['Всі моделі', 'MG 350 / 550 / 6'],
};

@Component({
  selector: 'app-catalog',
  imports: [CommonModule, FormsModule, RouterLink, ProductCard],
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

  selectedCategory = signal<string>('Всі категорії');
  selectedBrands = signal<string[]>([]);
  selectedCarMakes = signal<string[]>([]);
  onlyInStock = signal<boolean>(false);
  minPrice = signal<number | null>(null);
  maxPrice = signal<number | null>(null);
  sortOrder = signal<'popular' | 'price-asc' | 'price-desc' | 'name'>('popular');

  // Нові фільтри: VIN та Марка/Модель
  vinSearch = signal<string>('');
  selectedCarMake = signal<string>('');
  selectedCarModel = signal<string>('');

  allProducts: ProductModel[] = this.productService.getAllProducts();

  availablebBrands = [...new Set(this.allProducts.map(item => item.brand))];
  availableMakes = Object.keys(CAR_DATABASE);
  // Доступні моделі для поточної обраної марки
  availableModels = computed(() => {
    const make = this.selectedCarMake();
    return make && CAR_DATABASE[make] ? CAR_DATABASE[make] : [];
  });

  // Автоматичне визначення марки за VIN-кодом (WMI префікси)
  detectedVinInfo = computed(() => {
    const vin = this.vinSearch().trim().toUpperCase();
    if (vin.length < 3) return null;

    if (vin.startsWith('LB3') || vin.startsWith('966')) {
      return { make: 'GEELY', label: 'Визначено авто: GEELY' };
    }
    if (vin.startsWith('LVV')) {
      return { make: 'CHERY', label: 'Визначено авто: CHERY' };
    }
    if (vin.startsWith('LGW')) {
      return { make: 'GREAT WALL', label: 'Визначено авто: GREAT WALL' };
    }
    if (vin.startsWith('LGX')) {
      return { make: 'BYD', label: 'Визначено авто: BYD' };
    }
    if (vin.startsWith('KL1') || vin.startsWith('Y6D') || vin.startsWith('KLA')) {
      return { make: 'DAEWOO', label: 'Визначено авто: DAEWOO / ZAZ' };
    }
    return null;
  });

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
