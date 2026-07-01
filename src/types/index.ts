export type Role = 'ADMIN' | 'MANAGER' | 'COLABORADOR';

export type StatusPedido = 'PENDENTE' | 'APROVADO' | 'REJEITADO' | 'CANCELADO';

export interface ApiResponse<T> {
  timestamp: string;
  status: number;
  message: string;
  data: T;
  errors?: string[];
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}

export interface LoginResponse {
  token: string;
  email: string;
  role: Role;
  colaboradorId: number | null;
  nome: string;
}

export interface UserResponse {
  id: number;
  email: string;
  role: Role;
  colaboradorId: number | null;
  nome: string | null;
}

export interface Colaborador {
  id: number;
  nome: string;
  email: string;
  managerId: number | null;
  managerNome: string | null;
  userId: number | null;
  role: Role | null;
}

export interface ColaboradorRequest {
  nome: string;
  email: string;
  managerId: number | null;
  password: string;
  role: Role;
}

export interface ColaboradorUpdateRequest {
  nome: string;
  email: string;
  managerId: number | null;
  password?: string;
  role?: Role;
}

export interface PedidoFerias {
  id: number;
  colaboradorId: number;
  colaboradorNome: string;
  dataInicio: string;
  dataFim: string;
  status: StatusPedido;
  observacao: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PedidoFeriasRequest {
  colaboradorId?: number | null;
  dataInicio: string;
  dataFim: string;
  observacao?: string;
}

export interface AuthUser {
  token: string;
  email: string;
  role: Role;
  colaboradorId: number | null;
  nome: string;
}
