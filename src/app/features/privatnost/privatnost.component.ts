import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
    selector: 'app-privatnost',
    standalone: true,
    imports: [CommonModule, RouterModule, MatIconModule],
    templateUrl: './privatnost.component.html',
    styleUrls: ['./privatnost.component.scss']
})
export class PrivatnostComponent { }
