import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/product-list/product-list').then(m => m.ProductList)
  },
  {
    path: 'cart',
    loadComponent: () => import('./components/shopping-cart/shopping-cart').then(m => m.ShoppingCart)
  },
  {
    path: 'checkout',
    loadComponent: () => import('./components/checkout/checkout').then(m => m.Checkout)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
