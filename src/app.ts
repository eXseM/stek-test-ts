import { OrganizationTable } from './components/table';
import { Organization } from './types/organization';

const initialOrganizations: Organization[] = [
  {
    id: 1,
    name: 'ООО "Вектор"',
    director: 'Иванов И.И.',
    phone: '+7 000 123 45 67',
    address: {
      city: 'г. Москва',
      street: 'ул. Ленина',
      house: 'д. 1'
    }
  },
  {
    id: 2,
    name: 'ИП Сидоров С.С.',
    director: 'Сидоров С.С.',
    phone: '+7 000 56 78 99',
    address: {
      city: 'г. Санкт-Петербург',
      street: 'пр. Невский',
      house: 'д. 2'
    }
  },
  {
    id: 3,
    name: 'ООО "ТехноПрофи"',
    director: 'Петров П.П.',
    phone: '+7 000 111 22 33',
    address: {
      city: 'г. Казань',
      street: 'ул. Баумана',
      house: 'д. 15'
    }
  },
  {
    id: 4,
    name: 'ИП Козлова А.С.',
    director: 'Козлова А.С.',
    phone: '+7 000 444 55 66',
    address: {
      city: 'г. Екатеринбург',
      street: 'ул. Малышева',
      house: 'д. 8'
    }
  },
  {
    id: 5,
    name: 'ООО "СтройГарант"',
    director: 'Смирнов С.С.',
    phone: '+7 000 777 88 99',
    address: {
      city: 'г. Новосибирск',
      street: 'ул. Ленина',
      house: 'д. 25'
    }
  },
  {
    id: 6,
    name: 'ИП Николаев Н.Н.',
    director: 'Николаев Н.Н.',
    phone: '+7 000 333 44 55',
    address: {
      city: 'г. Ростов-на-Дону',
      street: 'ул. Большая Садовая',
      house: 'д. 12'
    }
  },
  {
    id: 7,
    name: 'ИП Сидоров С.С.',
    director: 'Сидоров С.С.',
    phone: '+7 000 56 78 99',
    address: {
      city: 'г. Санкт-Петербург',
      street: 'пр. Невский',
      house: 'д. 2'
    }
  },
  {
    id: 8,
    name: 'ООО "ТехноПрофи"',
    director: 'Петров П.П.',
    phone: '+7 000 111 22 33',
    address: {
      city: 'г. Казань',
      street: 'ул. Баумана',
      house: 'д. 15'
    }
  },
  {
    id: 9,
    name: 'ИП Козлова А.С.',
    director: 'Козлова А.С.',
    phone: '+7 000 444 55 66',
    address: {
      city: 'г. Екатеринбург',
      street: 'ул. Малышева',
      house: 'д. 8'
    }
  },
  {
    id: 10,
    name: 'ООО "СтройГарант"',
    director: 'Смирнов С.С.',
    phone: '+7 000 777 88 99',
    address: {
      city: 'г. Новосибирск',
      street: 'ул. Ленина',
      house: 'д. 25'
    }
  },
];

export class App {
  private container: HTMLElement;
  private table: OrganizationTable;

  constructor(container: HTMLElement) {
    this.container = container;
    this.render();
    this.table = new OrganizationTable(this.container.querySelector('#table-container') as HTMLElement, initialOrganizations);
  }

  private render(): void {
    this.container.innerHTML = `
      <h1>Справочник организаций</h1>
      <div id="table-container"></div>
    `;
  }
}