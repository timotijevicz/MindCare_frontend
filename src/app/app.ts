import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './shared/header/header.component';
import { FooterComponent } from './shared/footer/footer.component';
import { ZiviPodsetniciComponent } from './shared/zivi-podsetnici/zivi-podsetnici.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent, ZiviPodsetniciComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  title = 'mindcare';
}
