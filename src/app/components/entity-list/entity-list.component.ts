import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface EntityItem {
  id: string;
  title: string;
  content: any; // Allow custom content for each entity type
  status: string[]; // Array of status items
  active: boolean;
  contentType?: string; // Type of content for rendering
  [key: string]: any; // Allow additional properties
}

export interface EntityAction {
  label: string;
  icon: string;
  action: string;
  danger?: boolean;
  disabled?: boolean;
}

@Component({
  selector: 'app-entity-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './entity-list.component.html',
  styleUrls: ['./entity-list.component.scss']
})
export class EntityListComponent {
  @Input() items: EntityItem[] = [];
  @Input() loading = false;
  @Input() emptyMessage = 'Nenhum item encontrado';
  @Input() emptySubMessage = 'Crie seu primeiro item para começar.';
  @Input() showCreateButton = true;
  @Input() createButtonText = 'Criar Item';
  @Input() actions: EntityAction[] = [];
  
  // Lista de imagens de categoria que sabemos que existem
  private validCategoryImages = [
    'cinema',
    'esporte', 
    'literatura',
    'musica',
    'politica',
    'variedades'
  ];
  
  @Output() itemAction = new EventEmitter<{item: EntityItem, action: string}>();
  @Output() createItem = new EventEmitter<void>();

  onAction(item: EntityItem, action: string): void {
    this.itemAction.emit({ item, action });
  }

  onCreateItem(): void {
    this.createItem.emit();
  }

  getStatusColor(active: boolean): string {
    return active ? 'active' : 'inactive';
  }

  getStatusText(active: boolean): string {
    return active ? 'Ativo' : 'Inativo';
  }

  getCategoryImageUrl(logo: string | undefined): string {
    // Check if logo exists, is not empty, and is not just whitespace
    const hasValidLogo = logo && logo.trim() !== '' && logo.trim().length > 0;
    
    // Also check if the logo value looks like a valid image name
    const isValidImageName = hasValidLogo && /^[a-zA-Z0-9-_]+$/.test(logo.trim());
    
    // Check if the logo is in our list of known valid images
    const isKnownValidImage = hasValidLogo && this.validCategoryImages.includes(logo.trim().toLowerCase());
    
    const imageUrl = (hasValidLogo && isValidImageName && isKnownValidImage)
      ? `https://radiobiss.com.br/img/news/p-${logo.trim()}-thumb.png`
      : 'https://radiobiss.com.br/img/news/p-categoria-neutra-thumb.png';
    
    console.log('Category image URL:', imageUrl, 'Logo:', logo, 'HasValidLogo:', hasValidLogo, 'IsValidImageName:', isValidImageName, 'IsKnownValidImage:', isKnownValidImage);
    return imageUrl;
  }

  onImageError(event: any): void {
    // Hide the image if it fails to load and show neutral image instead
    const img = event.target as HTMLImageElement;
    console.log('Image failed to load:', img.src);
    
    // If this is not already the neutral image, try to load the neutral image
    if (!img.src.includes('p-categoria-neutra-thumb.png')) {
      console.log('Switching to neutral image');
      img.src = 'https://radiobiss.com.br/img/news/p-categoria-neutra-thumb.png';
    } else {
      // If neutral image also fails, hide the image
      img.style.display = 'none';
    }
  }
} 