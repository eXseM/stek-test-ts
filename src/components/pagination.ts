import { templateService } from '../services/templateService';

export class Pagination {
  private onPageChangeCallback: ((page: number) => void) | null = null;

  async render(container: HTMLElement, currentPage: number, totalPages: number): Promise<void> {
    const template = await templateService.loadTemplate('pagination.html');
    
    const html = template
      .replace('{{currentPage}}', String(currentPage))
      .replace('{{totalPages}}', String(totalPages))
      .replace('{{prevDisabled}}', currentPage === 1 ? 'disabled' : '')
      .replace('{{nextDisabled}}', currentPage === totalPages ? 'disabled' : '');
    
    container.innerHTML = html;
    this.setupEventListeners(container, currentPage, totalPages);
  }

  private setupEventListeners(container: HTMLElement, currentPage: number, totalPages: number): void {
    container.addEventListener('click', (e: Event) => {
      const target = e.target as HTMLElement;
      
      if (!this.onPageChangeCallback) return;

      if (target.matches('[data-action="prev"]') && !target.hasAttribute('disabled')) {
        if (currentPage > 1) {
          this.onPageChangeCallback(currentPage - 1);
        }
      } else if (target.matches('[data-action="next"]') && !target.hasAttribute('disabled')) {
        if (currentPage < totalPages) {
          this.onPageChangeCallback(currentPage + 1);
        }
      }
    });
  }

  public onPageChange(callback: (page: number) => void): void {
    this.onPageChangeCallback = callback;
  }
}