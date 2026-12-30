import { Component, Input, input } from '@angular/core';
import { ProductModel } from '../../../core/models/product-model';
import { ProductCard } from '../product-card/product-card';

@Component({
  selector: 'app-home-products-showcase',
  imports: [ProductCard],
  templateUrl: './home-products-showcase.html',
  styleUrl: './home-products-showcase.css',
})
export class HomeProductsShowcase {
  @Input() header:string = "";
  @Input() productsList:ProductModel[] = [];
}
