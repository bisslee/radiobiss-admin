import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { ConfirmService, ConfirmDialog } from '../../services/confirm.service';

@Component({
  selector: 'app-confirm',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="confirm-overlay" *ngIf="dialogs.length > 0">
      <div class="confirm-container">
        <div 
          *ngFor="let dialog of dialogs" 
          class="confirm-dialog"
          [class]="'confirm-' + dialog.type">
          <div class="confirm-header">
            <h3 class="confirm-title">{{ dialog.title }}</h3>
            <button class="confirm-close" (click)="cancelDialog(dialog)">
              <span class="icon close-icon"></span>
            </button>
          </div>
          
          <div class="confirm-body">
            <p class="confirm-message">{{ dialog.message }}</p>
          </div>
          
          <div class="confirm-actions">
            <button 
              class="btn btn-secondary" 
              (click)="cancelDialog(dialog)">
              {{ dialog.cancelText }}
            </button>
            <button 
              class="btn btn-primary" 
              [class]="'btn-' + dialog.type"
              (click)="confirmDialog(dialog)">
              {{ dialog.confirmText }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .confirm-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 99999;
      padding: 20px;
    }

    .confirm-container {
      display: flex;
      flex-direction: column;
      gap: 20px;
      max-width: 500px;
      width: 100%;
    }

    .confirm-dialog {
      background: white;
      border-radius: 12px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
      overflow: hidden;
      animation: slideIn 0.3s ease-out;
    }

    .confirm-warning {
      border-top: 4px solid #F39C12;
    }

    .confirm-danger {
      border-top: 4px solid #E74C3C;
    }

    .confirm-info {
      border-top: 4px solid #3498DB;
    }

    .confirm-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 25px;
      border-bottom: 1px solid #E9ECEF;
    }

    .confirm-title {
      font-size: 1.2rem;
      font-weight: 600;
      color: #2C3E50;
      margin: 0;
    }

    .confirm-close {
      background: none;
      border: none;
      cursor: pointer;
      padding: 8px;
      border-radius: 6px;
      color: #ADB5BD;
      transition: all 0.2s ease;
    }

    .confirm-close:hover {
      background: rgba(0, 0, 0, 0.05);
      color: #6C757D;
    }

    .confirm-close .icon {
      width: 16px;
      height: 16px;
      display: block;
      background-size: contain;
      background-repeat: no-repeat;
      background-position: center;
    }

    .close-icon::before {
      content: '';
      display: block;
      width: 16px;
      height: 16px;
      background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='currentColor' viewBox='0 0 24 24'%3E%3Cline x1='18' y1='6' x2='6' y2='18'/%3E%3Cline x1='6' y1='6' x2='18' y2='18'/%3E%3C/svg%3E");
      background-size: contain;
      background-repeat: no-repeat;
      background-position: center;
    }

    .confirm-body {
      padding: 25px;
    }

    .confirm-message {
      font-size: 1rem;
      color: #6C757D;
      line-height: 1.5;
      margin: 0;
    }

    .confirm-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      padding: 20px 25px;
      border-top: 1px solid #E9ECEF;
    }

    .btn {
      padding: 12px 24px;
      border-radius: 8px;
      font-size: 0.9rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s ease;
      border: none;
      min-width: 100px;
    }

    .btn-primary {
      background: linear-gradient(135deg, #4FC3F7, #29B6F6);
      color: white;
    }

    .btn-primary:hover {
      background: linear-gradient(135deg, #29B6F6, #1976D2);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(41, 182, 246, 0.3);
    }

    .btn-warning {
      background: linear-gradient(135deg, #F39C12, #E67E22);
      color: white;
    }

    .btn-warning:hover {
      background: linear-gradient(135deg, #E67E22, #D35400);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(230, 126, 34, 0.3);
    }

    .btn-danger {
      background: linear-gradient(135deg, #E74C3C, #C0392B);
      color: white;
    }

    .btn-danger:hover {
      background: linear-gradient(135deg, #C0392B, #A93226);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(192, 57, 43, 0.3);
    }

    .btn-secondary {
      background: #F8F9FA;
      color: #6C757D;
      border: 1px solid #DEE2E6;
    }

    .btn-secondary:hover {
      background: #E9ECEF;
      border-color: #CED4DA;
    }

    @keyframes slideIn {
      from {
        transform: scale(0.9);
        opacity: 0;
      }
      to {
        transform: scale(1);
        opacity: 1;
      }
    }

    @media (max-width: 768px) {
      .confirm-container {
        margin: 10px;
      }
      
      .confirm-actions {
        flex-direction: column;
      }
      
      .btn {
        width: 100%;
      }
    }
  `]
})
export class ConfirmComponent implements OnInit, OnDestroy {
  dialogs: ConfirmDialog[] = [];
  private subscription: Subscription = new Subscription();

  constructor(
    private confirmService: ConfirmService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.subscription = this.confirmService.dialogs$.subscribe(dialogs => {
      this.dialogs = dialogs;
      this.cdr.detectChanges();
    });
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  confirmDialog(dialog: ConfirmDialog): void {
    if (dialog.onConfirm) {
      dialog.onConfirm();
    }
    this.confirmService.remove(dialog.id);
  }

  cancelDialog(dialog: ConfirmDialog): void {
    if (dialog.onCancel) {
      dialog.onCancel();
    }
    this.confirmService.remove(dialog.id);
  }
} 