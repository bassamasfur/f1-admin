
import { Component, signal, inject } from '@angular/core';
import { FirestoreService } from './core/services/firestore.service';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { StartMenuComponent } from './features/start-menu/start-menu.component';
import { CollectionTableComponent } from './features/collection-table/collection-table.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  imports: [StartMenuComponent, CollectionTableComponent, CommonModule, HttpClientModule]
})
export class App {
  readonly selectedCollection = signal<string | null>(null);
  readonly connectionStatus = signal<'pending' | 'ok' | 'error'>('pending');
  readonly connectionMessage = signal<string>('');
  private firestoreService = inject(FirestoreService);

  constructor() {
    this.checkConnection();
  }

  async checkConnection() {
    this.connectionStatus.set('pending');
    this.connectionMessage.set('Verificando conexión a Firestore...');
    const ok = await this.firestoreService.checkConnection();
    if (ok) {
      this.connectionStatus.set('ok');
      this.connectionMessage.set('Conexión exitosa a Firestore');
    } else {
      this.connectionStatus.set('error');
      this.connectionMessage.set('Error: No se pudo conectar a Firestore');
    }
  }

  onCollectionSelected(name: string) {
    this.selectedCollection.set(name);
  }
}