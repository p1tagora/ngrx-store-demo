import { bootstrapApplication } from '@angular/platform-browser';
import { Component, signal, computed } from '@angular/core';
import { provideRouter } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  template: `
    <h1>Store Signals App</h1>
    <p>Hello from NgRx Signal Store demo app.</p>
    <p>Signals demo: count={{count()}} doubled={{doubled()}}</p>
    <button (click)="inc()">Increment</button>
  `,
})
class AppComponent {
  count = signal(0);
  doubled = computed(() => this.count() * 2);
  inc() { this.count.update(v => v + 1); }
}

bootstrapApplication(AppComponent, {
  providers: [provideRouter([])],
}).catch(err => console.error(err));
