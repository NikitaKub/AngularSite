import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ProductModel } from '../../../core/models/product-model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-product-card',
  imports: [CommonModule],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
})
export class ProductCard {
  @Input() product!:ProductModel;
  @Output() buy = new EventEmitter<ProductModel>();

  onBuyClick(): void {
    if (this.product.stock) {
      this.buy.emit(this.product);
    }
  }
}
