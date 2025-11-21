import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { Product } from '../../../models';
import { InvestmentService } from '../../../services/investment.service';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
  ],
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css'],
})
export class ProductListComponent {
  @Input() products: Product[] = [];
  @Output() simulate = new EventEmitter<Product>();

  constructor(private investmentService: InvestmentService) {}

  getRiskColor(risco: string): string {
    return this.investmentService.getRiskColor(risco);
  }

  onSimulate(product: Product): void {
    this.simulate.emit(product);
  }
}
