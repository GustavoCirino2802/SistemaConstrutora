export type UserRole = 'ADMIN' | 'CLIENT';

export interface User {
  id: string;
  name: string;
  role: UserRole;
}

export interface ContractStep {
  label: string;
  date: string;
  completed: boolean;
}

export interface Contract {
  id: string;
  clientId: string;
  projectName: string;
  unit: string;
  status: 'Pendente' | 'Aprovado' | 'Concluído' | 'Cancelado';
  progress: number;
  steps: ContractStep[];
}
