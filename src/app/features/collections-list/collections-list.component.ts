import { Component, signal, inject, output } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'collections-list',
  templateUrl: './collections-list.component.html',
  styleUrls: ['./collections-list.component.scss']
})
export class CollectionsListComponent {
    collectionSelected = output<string>();
  readonly collections = signal<string[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  constructor() {
    this.loadCollections();
  }

  loadCollections() {
    const http = inject(HttpClient);
    http.get<string[]>('/collections.json').subscribe({
      next: (data) => {
        this.collections.set(data);
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set('No se pudo cargar el listado');
        this.loading.set(false);
      }
    });
  }

  selectCollection(name: string) {
   this.collectionSelected.emit(name);
  }
}
