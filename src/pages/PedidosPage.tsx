import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import { pedidosApi } from '../api';
import { useAuth } from '../auth/AuthContext';
import { Alert } from '../components/Alert';
import { Pagination } from '../components/Pagination';
import type { PedidoFerias, PedidoFeriasRequest, StatusPedido } from '../types';
import { formatDate, statusLabel } from '../utils/format';

const emptyForm: PedidoFeriasRequest = {
  dataInicio: '',
  dataFim: '',
  observacao: '',
};

export function PedidosPage() {
  const { user, hasRole } = useAuth();
  const isAdmin = hasRole('ADMIN');
  const isManager = hasRole('MANAGER');
  const isColaborador = hasRole('COLABORADOR');
  const canCreate = isAdmin || isColaborador;

  const [pedidos, setPedidos] = useState<PedidoFerias[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [statusFilter, setStatusFilter] = useState<StatusPedido | ''>('');
  const [dataInicioFilter, setDataInicioFilter] = useState('');
  const [dataFimFilter, setDataFimFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<PedidoFeriasRequest>(emptyForm);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await pedidosApi.list({
        page,
        size: 10,
        status: statusFilter || undefined,
        dataInicio: dataInicioFilter || undefined,
        dataFim: dataFimFilter || undefined,
      });
      setPedidos(result.content);
      setTotalPages(result.totalPages);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao carregar pedidos');
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, dataInicioFilter, dataFimFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (p: PedidoFerias) => {
    setEditingId(p.id);
    setForm({
      dataInicio: p.dataInicio,
      dataFim: p.dataFim,
      observacao: p.observacao || '',
      colaboradorId: p.colaboradorId,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editingId) {
        await pedidosApi.update(editingId, form);
        setSuccess('Pedido atualizado com sucesso');
      } else {
        await pedidosApi.create(form);
        setSuccess('Pedido criado com sucesso');
      }
      setShowForm(false);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao guardar pedido');
    }
  };

  const handleAction = async (id: number, action: 'aprovar' | 'rejeitar' | 'cancelar') => {
    setError('');
    setSuccess('');
    try {
      if (action === 'aprovar') await pedidosApi.aprovar(id);
      else if (action === 'rejeitar') await pedidosApi.rejeitar(id);
      else await pedidosApi.cancelar(id);
      setSuccess(`Pedido ${action === 'aprovar' ? 'aprovado' : action === 'rejeitar' ? 'rejeitado' : 'cancelado'} com sucesso`);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro na operação');
    }
  };

  const canEdit = (p: PedidoFerias) =>
    p.status === 'PENDENTE' && (isAdmin || (isColaborador && p.colaboradorId === user?.colaboradorId));

  const canCancel = (p: PedidoFerias) =>
    p.status === 'PENDENTE' && (isAdmin || (isColaborador && p.colaboradorId === user?.colaboradorId));

  const canApprove = (p: PedidoFerias) =>
    p.status === 'PENDENTE' && (isAdmin || isManager);

  return (
    <div className="page">
      <div className="page-header">
        <h2>Pedidos de Férias</h2>
        {canCreate && (
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            Novo Pedido
          </button>
        )}
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}
      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

      <div className="filters">
        <select
          value={statusFilter}
          onChange={(e) => {
            setPage(0);
            setStatusFilter(e.target.value as StatusPedido | '');
          }}
        >
          <option value="">Todos os status</option>
          <option value="PENDENTE">Pendente</option>
          <option value="APROVADO">Aprovado</option>
          <option value="REJEITADO">Rejeitado</option>
          <option value="CANCELADO">Cancelado</option>
        </select>
        <input
          type="date"
          value={dataInicioFilter}
          onChange={(e) => {
            setPage(0);
            setDataInicioFilter(e.target.value);
          }}
          title="Data início"
        />
        <input
          type="date"
          value={dataFimFilter}
          onChange={(e) => {
            setPage(0);
            setDataFimFilter(e.target.value);
          }}
          title="Data fim"
        />
      </div>

      {showForm && canCreate && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{editingId ? 'Editar' : 'Novo'} Pedido</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Data início</label>
                <input
                  type="date"
                  value={form.dataInicio}
                  onChange={(e) => setForm({ ...form, dataInicio: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Data fim</label>
                <input
                  type="date"
                  value={form.dataFim}
                  onChange={(e) => setForm({ ...form, dataFim: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Observação</label>
                <textarea
                  value={form.observacao || ''}
                  onChange={(e) => setForm({ ...form, observacao: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="form-actions">
                <button type="button" className="btn" onClick={() => setShowForm(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary">
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <p>A carregar...</p>
      ) : (
        <>
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Colaborador</th>
                  <th>Período</th>
                  <th>Status</th>
                  <th>Observação</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {pedidos.map((p) => (
                  <tr key={p.id}>
                    <td>{p.colaboradorNome}</td>
                    <td>
                      {formatDate(p.dataInicio)} - {formatDate(p.dataFim)}
                    </td>
                    <td>
                      <span className={`badge status-${p.status.toLowerCase()}`}>
                        {statusLabel(p.status)}
                      </span>
                    </td>
                    <td>{p.observacao || '-'}</td>
                    <td className="actions">
                      {canEdit(p) && (
                        <button type="button" className="btn btn-sm" onClick={() => openEdit(p)}>
                          Editar
                        </button>
                      )}
                      {canCancel(p) && (
                        <button
                          type="button"
                          className="btn btn-sm btn-warning"
                          onClick={() => handleAction(p.id, 'cancelar')}
                        >
                          Cancelar
                        </button>
                      )}
                      {canApprove(p) && (
                        <>
                          <button
                            type="button"
                            className="btn btn-sm btn-success"
                            onClick={() => handleAction(p.id, 'aprovar')}
                          >
                            Aprovar
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => handleAction(p.id, 'rejeitar')}
                          >
                            Rejeitar
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
