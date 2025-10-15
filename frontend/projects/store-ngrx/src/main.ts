import { bootstrapApplication } from '@angular/platform-browser';
import { Component } from '@angular/core';
import { provideRouter } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  template: `<h1>Store NgRx App</h1><p>Hello from classic NgRx demo app.</p>`,
})
class AppComponent {}

bootstrapApplication(AppComponent, {
  providers: [provideRouter([])],
}).catch(err => console.error(err));
