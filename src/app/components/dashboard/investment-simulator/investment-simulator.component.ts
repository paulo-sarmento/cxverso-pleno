import { Component, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { Chart } from 'chart.js';
import { InvestmentService } from '../../../services/investment.service';
import { SimulationResponse } from '../../../models';

@Component({
  selector: 'app-investment-simulator',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDividerModule,
  ],
  templateUrl: './investment-simulator.component.html',
  styleUrls: ['./investment-simulator.component.css'],
})
export class InvestmentSimulatorComponent implements OnDestroy {
  @ViewChild('evolutionChart', { static: false })
  evolutionChartCanvas?: ElementRef<HTMLCanvasElement>;

  simulatorForm: FormGroup;
  loading = false;
  simulationResult: SimulationResponse | null = null;
  private evolutionChart?: Chart;

  constructor(
    private fb: FormBuilder,
    private investmentService: InvestmentService
  ) {
    this.simulatorForm = this.fb.group({
      valor: [10000, [Validators.required, Validators.min(100)]],
      prazoMeses: [12, [Validators.required, Validators.min(1)]],
      tipo: ['CDB', Validators.required],
    });

    this.simulatorForm.get('valor')?.valueChanges.subscribe(() => {
      this.resetSimulation();
    });
  }

  ngOnDestroy(): void {
    if (this.evolutionChart) {
      this.evolutionChart.destroy();
    }
  }

  onSimulate(): void {
    if (this.simulatorForm.valid && !this.loading) {
      this.loading = true;
      const request = this.simulatorForm.value;

      this.investmentService.simulateInvestment(request).subscribe({
        next: (result) => {
          this.simulationResult = result;
          this.loading = false;
          setTimeout(() => this.createEvolutionChart(), 100);
        },
        error: (error) => {
          this.loading = false;
          console.error('Simulation error:', error);
        },
      });
    }
  }

  private resetSimulation(): void {
    this.simulationResult = null;

    if (this.evolutionChart) {
      this.evolutionChart.destroy();
      this.evolutionChart = undefined;
    }
  }

  getProfit(): number {
    if (!this.simulationResult) return 0;
    const inicial = this.simulatorForm.get('valor')?.value || 0;
    return this.simulationResult.valorFinal - inicial;
  }

  private createEvolutionChart(): void {
    if (!this.evolutionChartCanvas || !this.simulationResult?.evolucaoMensal) {
      return;
    }

    const canvas = this.evolutionChartCanvas.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Limpar gráfico anterior
    if (this.evolutionChart) {
      this.evolutionChart.destroy();
    }

    const labels = this.simulationResult.evolucaoMensal.map(
      (e) => `Mês ${e.mes}`
    );
    const valores = this.simulationResult.evolucaoMensal.map((e) => e.valor);
    const rendimentos = this.simulationResult.evolucaoMensal.map(
      (e) => e.rendimento
    );

    try {
      this.evolutionChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [
            {
              label: 'Valor Acumulado',
              data: valores,
              borderColor: '#0066cc',
              backgroundColor: 'rgba(0, 102, 204, 0.1)',
              tension: 0.4,
              fill: true,
            },
            {
              label: 'Rendimento Mensal',
              data: rendimentos,
              borderColor: '#4CAF50',
              backgroundColor: 'rgba(76, 175, 80, 0.1)',
              tension: 0.4,
              fill: true,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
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
                    label += new Intl.NumberFormat('pt-BR', {
                      style: 'currency',
                      currency: 'BRL',
                    }).format(context.parsed.y);
                  }
                  return label;
                },
              },
            },
          },
          scales: {
            y: {
              beginAtZero: false,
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
          },
        },
      });
    } catch (error) {
      console.error('Erro ao criar gráfico de evolução:', error);
    }
  }
}
