import { Injectable } from '@angular/core';
import { ProductModel } from '../models/product-model';
import productsData from '../data/products-data.json';

@Injectable({
  providedIn: 'root',
})
export class ProductService {
  protected productsList: ProductModel[] = 
  productsData as ProductModel[];
  // [
  //   {
  //     id: 0,
  //     name: "Гальмівні колодки передні вентильовані",
  //     code: "24.0128-0160",
  //     brand: "BREMBO",
  //     price: 850,
  //     stock: true,
  //     category: "Гальмівна система",
  //     carMake: "GEELY"
  //   },
  //   {
  //     id: 1,
  //     name: "Гальмівні колодки задні",
  //     code: "25.0239-0270",
  //     brand: "BREMBO",
  //     price: 620,
  //     stock: true,
  //     category: "Гальмівна система",
  //     carMake: "CHERY"
  //   },
  //   {
  //     id: 2,
  //     name: "Ремінь ГРМ посилений",
  //     code: "26.0340-0380",
  //     brand: "BOSCH",
  //     price: 490,
  //     stock: false,
  //     category: "Запчастини для ТО",
  //     carMake: "DAEWOO"
  //   },
  //   {
  //     id: 3,
  //     name: "Моторна олива 5W-40 Синтетика 4л",
  //     code: "27.0450-0490",
  //     brand: "MOTUL",
  //     price: 1450,
  //     stock: true,
  //     category: "Оливи і автохімія",
  //     carMake: "GEELY"
  //   },
  //   {
  //     id: 4,
  //     name: "Свічки запалювання Platinum (комплект 4 шт)",
  //     code: "28.0560-0500",
  //     brand: "INA-FOR",
  //     price: 540,
  //     stock: true,
  //     category: "Запчастини для ТО",
  //     carMake: "CHERY"
  //   },
  //   {
  //     id: 5,
  //     name: "Амортизатор передній правий масляний",
  //     code: "29.0670-0610",
  //     brand: "CTR",
  //     price: 1100,
  //     stock: true,
  //     category: "Підвіска та рульове",
  //     carMake: "GEELY"
  //   },
  //   {
  //     id: 6,
  //     name: "Фільтр масляний двигуна",
  //     code: "30.0780-0720",
  //     brand: "INA-FOR",
  //     price: 180,
  //     stock: true,
  //     category: "Запчастини для ТО",
  //     carMake: "BYD"
  //   },
  //   {
  //     id: 7,
  //     name: "Кульова опора нижня переднього важеля",
  //     code: "31.0890-0830",
  //     brand: "CTR",
  //     price: 420,
  //     stock: false,
  //     category: "Підвіска та рульове",
  //     carMake: "GREAT WALL"
  //   },
  //   {
  //     id: 8,
  //     name: "Водяний насос (помпа охолодження)",
  //     code: "32.0910-0940",
  //     brand: "INA-FOR",
  //     price: 780,
  //     stock: true,
  //     category: "Двигун і система вихлопу",
  //     carMake: "CHERY"
  //   }
  // ];
  constructor() {};

  getAllProducts(): ProductModel[] {
    return this.productsList;
  }

  getProduct(id:number): ProductModel{
    return this.productsList.find(p => p.id == id) as ProductModel;
  }
}
