import { getAuth } from 'firebase/auth';
import { Component, signal, inject, input, effect } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { FirestoreService } from '../../core/services/firestore.service';

@Component({
  selector: 'collection-table',
  standalone: true,
  templateUrl: './collection-table.component.html',
  styleUrls: ['./collection-table.component.scss'],
  imports: [NgIf, NgFor]
})
export class CollectionTableComponent {
      // Estado para edición
      readonly editingDoc = signal<any | null>(null);
      readonly editingData = signal<any>({});

      onEdit(doc: any) {
        this.editingDoc.set(doc);
        this.editingData.set({ ...doc });
      }

      onEditField(key: string, value: any) {
        this.editingData.update(data => ({ ...data, [key]: value }));
      }

      onCancelEdit() {
        this.editingDoc.set(null);
        this.editingData.set({});
      }

      async onSaveEdit() {
        if (confirm('¿Guardar los cambios?')) {
          const updated = this.editingData();
          const docId = updated.id;
          try {
            await this.firestoreService.updateDoc(this.collectionName() ?? '', docId, updated);
            // Actualiza localmente para reflejar el cambio
            this.documents.update(docs => docs.map(d => d.id === docId ? updated : d));
            this.onCancelEdit();
            alert('Cambios guardados en Firebase');
          } catch (e) {
            alert('Error al guardar en Firebase');
          }
        }
      }

    // Evento eliminar
    async onDelete(doc: any) {
      const ok = confirm('¿Eliminar documento?');
      if (ok) {
        try {
          const docId = doc.id;
          const collectionName = this.collectionName() ?? '';
          const { doc: docRef, deleteDoc } = await import('firebase/firestore');
          await deleteDoc(docRef(this.firestoreService['firestore'], collectionName, docId));
          // Actualiza localmente para reflejar el cambio
          this.documents.update(docs => docs.filter(d => d.id !== docId));
          alert('Documento eliminado en Firebase');
        } catch (e) {
          alert('Error al eliminar en Firebase');
        }
      }
    }
  collectionName = input<string>();
  readonly documents = signal<any[]>([]);
  // Devuelve los documentos ordenados por 'anios_consecutivos' de mayor a menor
  get sortedDocuments(): any[] {
    const docs = [...this.documents()];
    // Si todos los docs tienen 'victorias', ordenar por 'victorias' descendente
    if (docs.length > 0 && docs.every(d => 'victorias' in d)) {
      return docs.sort((a, b) => (b['victorias'] ?? 0) - (a['victorias'] ?? 0));
    }
    // Si todos los docs tienen 'temporada', ordenar por 'temporada' descendente
    if (docs.length > 0 && docs.every(d => 'temporada' in d)) {
      return docs.sort((a, b) => (b['temporada'] ?? 0) - (a['temporada'] ?? 0));
    }
    // Si todos los docs tienen 'año', ordenar por 'año' ascendente
    if (docs.length > 0 && docs.every(d => 'año' in d)) {
      return docs.sort((a, b) => (a['año'] ?? 0) - (b['año'] ?? 0));
    }
    // Si todos los docs tienen 'carreras', ordenar por 'carreras' descendente
    if (docs.length > 0 && docs.every(d => 'carreras' in d)) {
      return docs.sort((a, b) => (b.carreras ?? 0) - (a.carreras ?? 0));
    }
    // Si todos los docs tienen 'posición', ordenar por 'posición' ascendente
    if (docs.length > 0 && docs.every(d => 'posición' in d)) {
      return docs.sort((a, b) => (a['posición'] ?? 0) - (b['posición'] ?? 0));
    }
    // Si todos los docs tienen 'edad', ordenar por años de edad
    if (docs.length > 0 && docs.every(d => 'edad' in d)) {
      const getAnios = (edad: string) => {
        const match = edad.match(/(\d+)\s*años?/);
        return match ? parseInt(match[1], 10) : 0;
      };
      return docs.sort((a, b) => getAnios(b.edad) - getAnios(a.edad));
    }
    // Si todos los docs tienen 'year', ordenar por 'year'
    if (docs.length > 0 && docs.every(d => 'year' in d)) {
      return docs.sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
    }
    return docs.sort((a, b) => (b.anios_consecutivos ?? 0) - (a.anios_consecutivos ?? 0));
  }
  readonly documentsLoading = signal(false);
  readonly documentsError = signal<string | null>(null);

  private firestoreService = inject(FirestoreService);

  // Devuelve las claves del primer documento, útil para la tabla
  get docKeys(): string[] {
    const docs = this.documents();
    if (docs.length === 0) return [];
    // Filtrar 'id', 'ID', 'to' y ordenar como se requiere
    const keys = Object.keys(docs[0]).filter(key => {
      const lower = key.toLowerCase();
      return lower !== 'id' && lower !== 'to' && lower !== 'updatedat' && lower !== 'createdat';
    });
    // Orden personalizado para esta sección
    const order = [
      'año',
      'campeon',
      'escuderia_campeon',
      'subcampeon',
      'escuderia_subcampeon',
      'tercer_lugar',
      'escuderia_tercer_lugar'
    ];
    return [
      ...order.filter(k => keys.includes(k)),
      ...keys.filter(k => !order.includes(k))
    ];
  }

  // trackBy para optimizar ngFor
  trackById(index: number, item: any): any {
    return item.id ?? index;
  }


  constructor() {
    // Efecto reactivo: solo carga documentos cuando collectionName cambia y tiene valor
    effect(() => {
      const name = this.collectionName();
      // Depuración: log del usuario autenticado
      if (name) {
        this.loadDocuments();
      } else {
        this.documents.set([]);
        this.documentsError.set(null);
        this.documentsLoading.set(false);
      }
    });
  }

  loadDocuments() {
    this.documentsLoading.set(true);
    this.documentsError.set(null);
    const name = this.collectionName() ?? '';
    if (!name) {
      this.documentsError.set('No se ha seleccionado ninguna colección');
      this.documentsLoading.set(false);
      return;
    }
    this.firestoreService.getCollectionData<any>(name).subscribe({
      next: (docs) => {
        this.documents.set(docs);
        this.documentsLoading.set(false);
      },
      error: (e) => {
        this.documentsError.set(e?.message || 'No se pudo cargar la colección');
        this.documentsLoading.set(false);
      }
    });
  }
}
