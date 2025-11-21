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
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Chart, registerables } from 'chart.js';
import { Investment } from '../../../models';

Chart.register(...registerables);

@Component({
  selector: 'app-investment-chart',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './investment-chart.component.html',
  styleUrls: ['./investment-chart.component.css'],
})
export class InvestmentChartComponent
  implements AfterViewInit, OnChanges, OnDestroy
{
  @Input() investments: Investment[] = [];
  @ViewChild('chartCanvas', { static: false })
  chartCanvas?: ElementRef<HTMLCanvasElement>;

  private chart?: Chart;
  private hasInitialized = false;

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

    // Ordena investimentos por data
    const sortedInvestments = [...this.investments].sort(
      (a, b) => new Date(a.data).getTime() - new Date(b.data).getTime()
    );

    const labels = sortedInvestments.map((inv) => {
      const date = new Date(inv.data);
      return date.toLocaleDateString('pt-BR', {
        month: 'short',
        year: '2-digit',
      });
    });

    const valores = sortedInvestments.map((inv) => inv.valor);
    const rentabilidades = sortedInvestments.map(
      (inv) => inv.rentabilidade * 100
    );

    try {
      this.chart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [
            {
              label: 'Valor Investido (R$)',
              data: valores,
              borderColor: '#0066cc',
              backgroundColor: 'rgba(0, 102, 204, 0.1)',
              tension: 0.4,
              fill: true,
              yAxisID: 'y',
            },
            {
              label: 'Rentabilidade (%)',
              data: rentabilidades,
              borderColor: '#4CAF50',
              backgroundColor: 'rgba(76, 175, 80, 0.1)',
              tension: 0.4,
              fill: true,
              yAxisID: 'y1',
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: {
            mode: 'index',
            intersect: false,
          },
          plugins: {
            legend: {
              display: true,
              position: 'top',
            },
            tooltip: {
              callbacks: {
                label: (context) => {
                  let label = context.dataset.label || '';
                  if (label) {
                    label += ': ';
                  }
                  if (context.parsed.y !== null) {
                    if (context.datasetIndex === 0) {
                      label += new Intl.NumberFormat('pt-BR', {
                        style: 'currency',
                        currency: 'BRL',
                      }).format(context.parsed.y);
                    } else {
                      label += context.parsed.y.toFixed(2) + '%';
                    }
                  }
                  return label;
                },
              },
            },
          },
          scales: {
            y: {
              type: 'linear',
              display: true,
              position: 'left',
              ticks: {
                callback: (value) => {
                  return new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL',
                    minimumFractionDigits: 0,
                  }).format(value as number);
                },
              },
            },
            y1: {
              type: 'linear',
              display: true,
              position: 'right',
              ticks: {
                callback: (value) => {
                  return value + '%';
                },
              },
              grid: {
                drawOnChartArea: false,
              },
            },
          },
        },
      });
    } catch (error) {
      console.error('Erro ao criar gráfico:', error);
    }
  }

  getTotalInvested(): number {
    if (!this.investments || this.investments.length === 0) return 0;
    return this.investments.reduce((sum, inv) => sum + inv.valor, 0);
  }

  getAverageReturn(): string {
    if (!this.investments || this.investments.length === 0) return '0.00';
    const total = this.investments.reduce(
      (sum, inv) => sum + inv.rentabilidade,
      0
    );
    const average = (total / this.investments.length) * 100;
    return average.toFixed(2);
  }
}
