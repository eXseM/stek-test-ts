import { Organization, OrganizationFormData } from '../types/organization';
import { templateService } from '../services/templateService';

export class OrganizationForm {
  private overlay!: HTMLDivElement;
  private modal!: HTMLDivElement;
  private form!: HTMLFormElement;
  private _isEditing: boolean = false;
  private editingOrganization: Organization | null = null;

  public readonly events = {
    save: new EventTarget(),
    cancel: new EventTarget()
  }

  constructor() {
    this.init()
  }

  private async init(): Promise<void> {
    await this.createModal();
    this.setupEventListeners();
  }

  private async createModal(): Promise<void> {
    const template = await templateService.loadTemplate('modal.html');

    this.overlay = document.createElement('div');
    this.overlay.className = 'modal-overlay';
    this.overlay.style.display = 'none';

    this.modal = document.createElement('div');
    this.modal.className = 'modal';
    this.modal.innerHTML = template;

    this.overlay.appendChild(this.modal);
    document.body.appendChild(this.overlay);

    this.form = this.modal.querySelector('form') as HTMLFormElement;
  }

  private setupEventListeners(): void {
    this.form.addEventListener('input', () => {
      this.validateForm();
    });

    this.form.addEventListener('submit', (e: Event) => {
      e.preventDefault();
      if (this.isFormValid()) {
        this.handleSave();
      }
    });

    (this.modal.querySelector('.cancel-button') as HTMLButtonElement).addEventListener('click', () => {
      this.handleCancel();
    });

    this.overlay.addEventListener('click', (e: Event) => {
      if (e.target === this.overlay) {
        this.handleCancel();
      }
    });
  }

  private validateForm(): void {
    const saveButton = this.modal.querySelector('.save-button') as HTMLButtonElement;
    saveButton.disabled = !this.isFormValid();
  }

  private isFormValid(): boolean {
    const inputs = this.form.querySelectorAll('input[required]');
    return Array.from(inputs).every(input =>
      (input as HTMLInputElement).value.trim() !== ''
    );
  }

  private getFormData(): OrganizationFormData {
    const formData = new FormData(this.form);

    return {
      name: formData.get('name') as string,
      director: formData.get('director') as string,
      phone: formData.get('phone') as string,
      address: {
        city: formData.get('city') as string,
        street: formData.get('street') as string,
        house: formData.get('house') as string
      }
    };
  }

  private handleSave(): void {
    if (this.isFormValid()) {
      const formData = this.getFormData();
      this.events.save.dispatchEvent(new CustomEvent('save', { 
        detail: formData 
      }));
      this.hide();
    }
  }

  private handleCancel(): void { 
    this.events.cancel.dispatchEvent(new CustomEvent('cancel'));
    this.hide();
  }

  public async show(organization?: Organization): Promise<void> {
    this._isEditing = !!organization;
    this.editingOrganization = organization || null;

    const title = this.modal.querySelector('[data-template-id="title"]') as HTMLHeadingElement;
    if (title) {
      title.textContent = this._isEditing ? 'Редактировать организацию' : 'Добавить организацию';
    }

    if (organization) {
      (this.form.querySelector('input[name="name"]') as HTMLInputElement).value = organization.name;
      (this.form.querySelector('input[name="director"]') as HTMLInputElement).value = organization.director;
      (this.form.querySelector('input[name="phone"]') as HTMLInputElement).value = organization.phone;
      (this.form.querySelector('input[name="city"]') as HTMLInputElement).value = organization.address.city;
      (this.form.querySelector('input[name="street"]') as HTMLInputElement).value = organization.address.street;
      (this.form.querySelector('input[name="house"]') as HTMLInputElement).value = organization.address.house;
    } else {
      this.form.reset();
    }

    this.validateForm();
    this.overlay.style.display = 'flex';
  }

  public hide(): void {
    this.overlay.style.display = 'none';
    this.form.reset();
    this._isEditing = false;
    this.editingOrganization = null;
  }

  public isEditing(): boolean {
    return this._isEditing;
  }

  public getEditingOrganization(): Organization | null {
    return this.editingOrganization;
  }
}