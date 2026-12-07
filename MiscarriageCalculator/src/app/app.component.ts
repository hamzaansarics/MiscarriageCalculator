
import { Component } from '@angular/core';
import { NavbarComponent } from './Components/navbar/navbar.component';
import { RouterOutlet } from '@angular/router';
import { FooterComponent } from './Components/footer/footer.component';
import { SeoserviceService } from './Services/seoservice.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    NavbarComponent,
    RouterOutlet,
    FooterComponent
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {

  constructor(
    private readonly seoService: SeoserviceService
  ) {}

}
