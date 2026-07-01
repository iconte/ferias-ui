import { apiRequest, buildQuery } from './client';
import type {
  Colaborador,
  ColaboradorRequest,
  ColaboradorUpdateRequest,
  LoginResponse,
  Page,
  PedidoFerias,
  PedidoFeriasRequest,
  StatusPedido,
  UserResponse,
} from '../types';

export const authApi = {
  login: (email: string, password: string) =>
    apiRequest<LoginResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  me: () => apiRequest<UserResponse>('/api/auth/me'),
};

export const colaboradoresApi = {
  list: (params: { page?: number; size?: number; nome?: string; managerId?: number }) =>
    apiRequest<Page<Colaborador>>(`/api/colaboradores${buildQuery(params)}`),

  get: (id: number) => apiRequest<Colaborador>(`/api/colaboradores/${id}`),

  create: (data: ColaboradorRequest) =>
    apiRequest<Colaborador>('/api/colaboradores', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: number, data: ColaboradorUpdateRequest) =>
    apiRequest<Colaborador>(`/api/colaboradores/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  remove: (id: number) =>
    apiRequest<void>(`/api/colaboradores/${id}`, { method: 'DELETE' }),
};

export const pedidosApi = {
  list: (params: {
    page?: number;
    size?: number;
    status?: StatusPedido;
    colaboradorId?: number;
    dataInicio?: string;
    dataFim?: string;
  }) => apiRequest<Page<PedidoFerias>>(`/api/pedidos-ferias${buildQuery(params)}`),

  get: (id: number) => apiRequest<PedidoFerias>(`/api/pedidos-ferias/${id}`),

  create: (data: PedidoFeriasRequest) =>
    apiRequest<PedidoFerias>('/api/pedidos-ferias', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: number, data: PedidoFeriasRequest) =>
    apiRequest<PedidoFerias>(`/api/pedidos-ferias/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  cancelar: (id: number) =>
    apiRequest<PedidoFerias>(`/api/pedidos-ferias/${id}/cancelar`, { method: 'PATCH' }),

  aprovar: (id: number) =>
    apiRequest<PedidoFerias>(`/api/pedidos-ferias/${id}/aprovar`, { method: 'PATCH' }),

  rejeitar: (id: number) =>
    apiRequest<PedidoFerias>(`/api/pedidos-ferias/${id}/rejeitar`, { method: 'PATCH' }),
};
