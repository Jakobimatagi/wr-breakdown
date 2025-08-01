// player-route-graph.component.ts
import { Component } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import * as Papa from 'papaparse';
import { ChartData, ChartOptions } from 'chart.js';

interface RouteData {
  alignment: string;
  route: string;
  depth: number;
  targeted: boolean;
  down: number;
  distance: number;
}

@Component({
  selector: 'app-player-route-graph',
  templateUrl: './player-route-graph.component.html',
  styleUrls: ['./player-route-graph.component.scss']
})
export class PlayerRouteGraphComponent {
  form: FormGroup;
  routeData: RouteData[] = [];
  chartData: ChartData<'scatter'> = { datasets: [] };
  chartOptions: ChartOptions<'scatter'> = {
    responsive: true,
    scales: {
      x: { title: { display: true, text: 'Route Depth (yds)' } },
      y: { title: { display: true, text: 'Down' }, reverse: true, ticks: { stepSize: 1 } }
    },
    plugins: { legend: { display: true } }
  };

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({ file: [''] });
  }

  handleFileInput(event: any): void {
    const file = event.target.files[0];
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        this.routeData = result.data.map((d: any) => ({
          alignment: d.alignment,
          route: d.route,
          depth: +d.depth,
          targeted: d.targeted.toLowerCase() === 'yes',
          down: +d.down,
          distance: +d.distance
        }));
        this.updateChart();
      }
    });
  }

  updateChart(): void {
    const colors: Record<string, string> = {
      'left numbers': 'red',
      'left hash': 'orange',
      'middle': 'yellow',
      'right hash': 'blue',
      'right numbers': 'green'
    };

    const datasets = Object.keys(colors).map((alignment) => {
      const data = this.routeData
        .filter(r => r.alignment === alignment)
        .map(r => ({ x: r.depth, y: r.down, r: r.targeted ? 6 : 3 }));
      return {
        label: alignment,
        data,
        backgroundColor: colors[alignment],
        pointRadius: (ctx: any) => ctx.raw.r,
      };
    });
    this.chartData = { datasets };
  }
}
