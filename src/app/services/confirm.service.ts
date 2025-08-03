import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface ConfirmDialog {
  id: string;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'warning' | 'danger' | 'info';
  onConfirm?: () => void;
  onCancel?: () => void;
}

@Injectable({
  providedIn: 'root'
})
export class ConfirmService {
  private dialogs = new BehaviorSubject<ConfirmDialog[]>([]);
  public dialogs$ = this.dialogs.asObservable();

  constructor() {}

  show(dialog: Omit<ConfirmDialog, 'id'>): void {
    const id = Date.now().toString();
    const newDialog: ConfirmDialog = {
      id,
      confirmText: 'Confirmar',
      cancelText: 'Cancelar',
      type: 'warning',
      ...dialog
    };

    const currentDialogs = this.dialogs.value;
    const updatedDialogs = [...currentDialogs, newDialog];
    this.dialogs.next(updatedDialogs);
  }

  confirm(title: string, message: string, onConfirm: () => void, onCancel?: () => void, type: 'warning' | 'danger' | 'info' = 'warning'): void {
    this.show({ 
      title, 
      message, 
      type,
      onConfirm,
      onCancel
    });
  }

  remove(id: string): void {
    const currentDialogs = this.dialogs.value;
    this.dialogs.next(currentDialogs.filter(dialog => dialog.id !== id));
  }

  clear(): void {
    this.dialogs.next([]);
  }
} 