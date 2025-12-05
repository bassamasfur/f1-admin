import { CollectionsService } from './collections.service';
import { signal } from '@angular/core';
import { Collection } from '../../models/collection.model';

export class CollectionsController {
  readonly collections = signal<Collection[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  constructor(private service: CollectionsService) {
    this.loadCollections();
  }

  loadCollections() {
    this.service.getCollections().subscribe({
      next: (data) => {
        this.collections.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('No se pudo cargar el listado');
        this.loading.set(false);
      }
    });
  }
}
