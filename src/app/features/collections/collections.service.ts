import { Injectable } from '@angular/core';
import { FirestoreService } from '../../core/services/firestore.service';
import { Collection } from '../../models/collection.model';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CollectionsService {
  constructor(private firestoreService: FirestoreService) {}

  getCollections(): Observable<Collection[]> {
    // Aquí podrías cambiar el nombre de la colección si usas un índice
    return this.firestoreService.getCollectionData<Collection>('collections_index');
  }
}
