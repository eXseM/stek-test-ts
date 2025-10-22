import { Organization, OrganizationFormData, SortField, SortDirection } from '../types/organization';
import { OrganizationForm } from './form';
import { Pagination } from './pagination';
import { templateService } from '../services/templateService';

export class OrganizationTable {
  private organizations: Organization[] = [];
  private filteredOrganizations: Organization[] = [];
  private currentPage: number = 1;
  private readonly itemsPerPage: number = 5;
  private sortField: SortField = 'name';
  private sortDirection: SortDirection = 'asc';
  private searchQuery: string = '';

  private tableElement!: HTMLTableElement;
  private searchInput!: HTMLInputElement;
  private addButton!: HTMLButtonElement;
  private container: HTMLElement;
  private tbody!: HTMLTableSectionElement;

  private form: OrganizationForm;
  private pagination!: Pagination;

  private onDataChange: () => void;

  constructor(container: HTMLElement, initialData: Organization[]) {
    this.container = container;
    this.organizations = [...initialData];
    this.filteredOrganizations = [...initialData];

    this.form = new OrganizationForm();
    this.pagination = new Pagination();

    this.onDataChange = () => this.render();

    this.init();
  }

  private async init(): Promise<void> {
    await this.initializeElements();
    this.setupEventListeners();
    this.render();
  }

  private async initializeElements(): Promise<void> {
    const template = await templateService.loadTemplate('table.html');
    this.container.innerHTML = template;

    this.tableElement = this.container.querySelector('table') as HTMLTableElement;
    this.searchInput = this.container.querySelector('.search-input') as HTMLInputElement;
    this.addButton = this.container.querySelector('.add-button') as HTMLButtonElement;
    this.tbody = this.container.querySelector('[data-template-id="table-body"]') as HTMLTableSectionElement;
  }

  private setupEventListeners(): void {
    this.searchInput.addEventListener('input', (e: Event) => {
      this.searchQuery = (e.target as HTMLInputElement).value;
      this.currentPage = 1;
      this.filterAndSort();
      this.render();
    });

    this.addButton.addEventListener('click', () => {
      this.showForm();
    });

    this.tableElement.querySelectorAll('.sortable').forEach((th: Element) => {
      th.addEventListener('click', () => {
        const field = th.getAttribute('data-field') as SortField;
        this.sortBy(field);
      });
    });

    this.tableElement.addEventListener('click', (e: Event) => {
      const target = e.target as HTMLElement;
      const row = target.closest('tr') as HTMLTableRowElement;

      if (!row) return;

      const id = parseInt(row.getAttribute('data-id')!);

      if (target.classList.contains('delete-button')) {
        e.stopPropagation();
        this.deleteOrganization(id);
      } else {
        this.editOrganization(id);
      }
    });

    this.form.events.save.addEventListener('save', (e: Event) => {
      const customEvent = e as CustomEvent<OrganizationFormData>;
      this.saveOrganization(customEvent.detail);
    });

    this.form.events.cancel.addEventListener('cancel', () => { });


    this.pagination.onPageChange((page: number) => {
    this.changePage(page);
  });
  }

  private formatAddress(address: Organization['address']): string {
    return `${address.city}, ${address.street}, ${address.house}`;
  }

  private sortBy(field: SortField): void {
    if (this.sortField === field) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortField = field;
      this.sortDirection = 'asc';
    }
    this.filterAndSort();
    this.render();
  }

  private filterAndSort(): void {
    let filtered = this.organizations;
    if (this.searchQuery) {
      filtered = filtered.filter(org =>
        org.director.toLowerCase().includes(this.searchQuery.toLowerCase())
      );
    }

    this.filteredOrganizations = filtered.sort((a: Organization, b: Organization) => {
      const aValue = a[this.sortField].toLowerCase();
      const bValue = b[this.sortField].toLowerCase();

      if (this.sortDirection === 'asc') {
        return aValue.localeCompare(bValue);
      } else {
        return bValue.localeCompare(aValue);
      }
    });
  }

  private getPaginatedOrganizations(): Organization[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredOrganizations.slice(start, end);
  }

  private async render(): Promise<void> {
    await this.renderTableHead();
    await this.renderTableBody();
    this.renderPagination();
  }

  private async renderTableHead(): Promise<void> {
    const headers = this.tableElement.querySelectorAll('th[data-field]');

    headers.forEach((header: Element) => {
      const field = header.getAttribute('data-field') as SortField;
      const indicator = header.querySelector('.sort-indicator') as HTMLElement;

      if (field === this.sortField) {
        indicator.textContent = this.sortDirection === 'asc' ? ' ↑' : ' ↓';
      } else {
        indicator.textContent = '';
      }
    });
  }

  private async renderTableBody(): Promise<void> {
    const paginatedOrgs = this.getPaginatedOrganizations();
    const rowTemplate = await templateService.loadTemplate('table-row.html');

    this.tbody.innerHTML = paginatedOrgs.map(org => {
      return templateService.render(rowTemplate, {
        id: org.id,
        name: org.name,
        director: org.director,
        phone: org.phone,
        address: this.formatAddress(org.address)
      });
    }).join('');
  }

  private async renderPagination(): Promise<void> {
    const totalPages = Math.ceil(this.filteredOrganizations.length / this.itemsPerPage);
    const paginationContainer = this.container.querySelector('.pagination-container') as HTMLElement;

    await this.pagination.render(paginationContainer, this.currentPage, totalPages);

  }

  private async changePage(page: number): Promise<void> {
    this.currentPage = page
    await this.render()
  }

  private showForm(organization?: Organization): void {
    this.form.show(organization);
  }

  private editOrganization(id: number): void {
    const organization = this.organizations.find(org => org.id === id);
    if (organization) {
      this.showForm(organization);
    }
  }

  private deleteOrganization(id: number): void {
    this.organizations = this.organizations.filter(org => org.id !== id);
    this.filterAndSort();

    const paginated = this.getPaginatedOrganizations();
    if (paginated.length === 0 && this.currentPage > 1) {
      this.currentPage--;
    }

    this.onDataChange();
  }

  private saveOrganization(formData: OrganizationFormData): void {
    if (this.form.isEditing()) {
      const editingOrg = this.form.getEditingOrganization();
      if (editingOrg) {
        const index = this.organizations.findIndex(org => org.id === editingOrg.id);
        if (index !== -1) {
          this.organizations[index] = {
            ...editingOrg,
            ...formData
          };
        }
      }
    } else {
      const newOrg: Organization = {
        id: Math.max(...this.organizations.map(org => org.id)) + 1,
        ...formData
      };
      this.organizations.push(newOrg);
    }

    this.filterAndSort();
    this.form.hide();
    this.onDataChange();
  }

  public addOrganization(org: Organization): void {
    this.organizations.push(org);
    this.filterAndSort();
    this.onDataChange();
  }
}