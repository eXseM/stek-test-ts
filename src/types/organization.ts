export interface Organization {
  id: number;
  name: string;
  director: string;
  phone: string;
  address: {
    city: string;
    street: string;
    house: string;
  };
}

export interface OrganizationFormData {
  name: string;
  director: string;
  phone: string;
  address: {
    city: string;
    street: string;
    house: string;
  };
}

export type SortField = 'name' | 'director';
export type SortDirection = 'asc' | 'desc';