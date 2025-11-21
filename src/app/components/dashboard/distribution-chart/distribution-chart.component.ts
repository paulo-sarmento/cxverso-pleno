import {
  Component,
  Input,
  OnDestroy,
  OnChanges,
  ViewChild,
  ElementRef,
  AfterViewInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { Chart } from 'chart.js';
import { Investment } from '../../../models';
import { InvestmentService } from '../../../services/investment.service';

@Component({
  selector: 'app-distribution-chart',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatIconModule],
  templateUrl: './distribution-chart.component.html',
  styleUrls: ['./distribution-chart.component.css'],
})
export class DistributionChartComponent
  implements AfterViewInit, OnChanges, OnDestroy
{
  @Input() investments: Investment[] = [];
  @ViewChild('chartCanvas', { static: false })
  chartCanvas?: ElementRef<HTMLCanvasElement>;

  private chart?: Chart;
  private hasInitialized = false;
  private colors = [
    '#0066cc',
    '#4CAF50',
    '#FF9800',
    '#F44336',
    '#9C27B0',
    '#00BCD4',
    '#FFEB3B',
    '#795548',
  ];

  constructor(private investmentService: InvestmentService) {}

  ngAfterViewInit(): void {
    if (!this.hasInitialized) {
      this.hasInitialized = true;
      this.createChart();
    }
  }

  ngOnChanges(): void {
    if (this.hasInitialized && this.chart) {
      this.chart.destroy();
      this.createChart();
    }
  }

  ngOnDestroy(): void {
    if (this.chart) {
      this.chart.destroy();
    }
  }

  private createChart(): void {
    if (
      !this.chartCanvas ||
      !this.investments ||
      this.investments.length === 0
    ) {
      return;
    }

    const canvas = this.chartCanvas.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Limpar gráfico anterior
    if (this.chart) {
      this.chart.destroy();
    }

    const distribution = this.investmentService.getInvestmentsByType(
      this.investments
    );
    const labels = Object.keys(distribution);
    const data = Object.values(distribution);

    try {
      this.chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: labels,
          datasets: [
            {
              data: data,
              backgroundColor: this.colors.slice(0, labels.length),
              borderWidth: 2,
              borderColor: '#fff',
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                padding: 15,
                font: {
                  size: 12,
                },
              },
            },
            tooltip: {
              callbacks: {
                label: (context) => {
                  const label = context.label || '';
                  const value = context.parsed;
                  const total = (context.dataset.data as number[]).reduce(
                    (a, b) => a + b,
                    0
                  );
                  const percentage = ((value / total) * 100).toFixed(1);
                  return `${label}: ${new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                  }).format(value)} (${percentage}%)`;
                },
              },
            },
          },
        },
      });
    } catch (error) {
      console.error('Erro ao criar gráfico de distribuição:', error);
    }
  }

  getSummary(): Array<{
    tipo: string;
    valor: number;
    percentage: string;
    color: string;
  }> {
    if (!this.investments || this.investments.length === 0) {
      return [];
    }

    const distribution = this.investmentService.getInvestmentsByType(
      this.investments
    );
    const total = Object.values(distribution).reduce(
      (sum, val) => sum + val,
      0
    );

    return Object.entries(distribution).map(([tipo, valor], index) => ({
      tipo,
      valor,
      percentage: ((valor / total) * 100).toFixed(1),
      color: this.colors[index % this.colors.length],
    }));
  }
}
