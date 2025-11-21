import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { Investment, Product, RiskProfile } from '../../models';
import { AuthService } from '../../services/auth.service';
import { ProfileService } from '../../services/profile.service';
import { InvestmentService } from '../../services/investment.service';
import { RiskProfileComponent } from '../../components/dashboard/risk-profile/risk-profile.component';
import { InvestmentChartComponent } from '../../components/dashboard/investment-chart/investment-chart.component';
import { DistributionChartComponent } from '../../components/dashboard/distribution-chart/distribution-chart.component';
import { ProductListComponent } from '../../components/dashboard/product-list/product-list.component';
import { InvestmentSimulatorComponent } from '../../components/dashboard/investment-simulator/investment-simulator.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    RiskProfileComponent,
    InvestmentChartComponent,
    DistributionChartComponent,
    ProductListComponent,
    InvestmentSimulatorComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  loading = true;
  user: any = null;
  riskProfile: RiskProfile | null = null;
  investments: Investment[] = [];
  recommendedProducts: Product[] = [];

  constructor(
    private authService: AuthService,
    private profileService: ProfileService,
    private investmentService: InvestmentService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.user = this.authService.getCurrentUser();
    if (!this.user) {
      this.router.navigate(['/login']);
      return;
    }

    this.loadDashboardData();
  }

  @ViewChild(InvestmentSimulatorComponent)
  simulator!: InvestmentSimulatorComponent;

  private loadDashboardData(): void {
    const clienteId = this.user.clienteId;

    forkJoin({
      profile: this.profileService.getRiskProfile(clienteId),
      investments: this.investmentService.getInvestments(clienteId),
    }).subscribe({
      next: (data) => {
        this.riskProfile = data.profile;
        this.investments = data.investments;

        // Carrega produtos recomendados baseado no perfil
        if (data.profile && data.profile.perfil) {
          this.investmentService
            .getRecommendedProducts(data.profile.perfil)
            .subscribe({
              next: (products) => {
                this.recommendedProducts = products;
                this.loading = false;
              },
              error: (error) => {
                console.error('Error loading products:', error);
                this.recommendedProducts = [];
                this.loading = false;
              },
            });
        } else {
          this.loading = false;
        }
      },
      error: (error) => {
        console.error('Error loading dashboard data:', error);
        this.snackBar.open('Erro ao carregar dados do dashboard', 'Fechar', {
          duration: 3000,
        });
        this.loading = false;
        this.investments = [];
        this.recommendedProducts = [];
      },
    });
  }

  getTotalInvested(): number {
    return this.investmentService.getTotalInvested(this.investments);
  }

  getAverageReturn(): string {
    const avg = this.investmentService.getAverageReturn(this.investments);
    return (avg * 100).toFixed(2);
  }

  onProductSimulate(product: Product): void {
    this.snackBar.open(`Simulando investimento em ${product.nome}`, 'Fechar', {
      duration: 2000,
    });

    if (this.simulator && this.simulator.simulatorForm) {
      this.simulator.simulatorForm.get('tipo')?.setValue(product.tipo);
    }

    // Scroll para o simulador
    const simulatorElement = document.querySelector('.simulator');
    if (simulatorElement) {
      simulatorElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  onLogout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
