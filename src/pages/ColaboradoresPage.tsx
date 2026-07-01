import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import { colaboradoresApi } from '../api';
import { useAuth } from '../auth/AuthContext';
import { Alert } from '../components/Alert';
import { Pagination } from '../components/Pagination';
import type { Colaborador, ColaboradorRequest, Role } from '../types';
import { roleLabel } from '../utils/format';

const emptyForm: ColaboradorRequest = {
  nome: '',
  email: '',
  managerId: null,
  password: '',
  role: 'COLABORADOR',
};

export function ColaboradoresPage() {
  const { hasRole } = useAuth();
  const isAdmin = hasRole('ADMIN');

  const [colaboradores, setColaboradores] = useState<Colaborador[]>([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [nomeFilter, setNomeFilter] = useState('');
  const [searchNome, setSearchNome] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ColaboradorRequest>(emptyForm);
  const [managers, setManagers] = useState<Colaborador[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await colaboradoresApi.list({ page, size: 10, nome: searchNome || undefined });
      setColaboradores(result.content);
      setTotalPages(result.totalPages);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao carregar colaboradores');
    } finally {
      setLoading(false);
    }
  }, [page, searchNome]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (isAdmin) {
      colaboradoresApi.list({ size: 100 }).then((r) => {
        setManagers(r.content.filter((c) => c.role === 'MANAGER' || c.role === 'ADMIN'));
      });
    }
  }, [isAdmin]);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setPage(0);
    setSearchNome(nomeFilter);
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (c: Colaborador) => {
    setEditingId(c.id);
    setForm({
      nome: c.nome,
      email: c.email,
      managerId: c.managerId,
      password: '',
      role: (c.role as Role) || 'COLABORADOR',
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editingId) {
        await colaboradoresApi.update(editingId, {
          nome: form.nome,
          email: form.email,
          managerId: form.managerId,
          password: form.password || undefined,
          role: form.role,
        });
        setSuccess('Colaborador atualizado com sucesso');
      } else {
        await colaboradoresApi.create(form);
        setSuccess('Colaborador criado com sucesso');
      }
      setShowForm(false);
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao guardar colaborador');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Remover este colaborador?')) return;
    try {
      await colaboradoresApi.remove(id);
      setSuccess('Colaborador removido');
      load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao remover');
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h2>Colaboradores</h2>
        {isAdmin && (
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            Novo Colaborador
          </button>
        )}
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}
      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

      <form className="filters" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Filtrar por nome..."
          value={nomeFilter}
          onChange={(e) => setNomeFilter(e.target.value)}
        />
        <button type="submit" className="btn">Filtrar</button>
      </form>

      {showForm && isAdmin && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>{editingId ? 'Editar' : 'Novo'} Colaborador</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Nome</label>
                <input
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value as Role })}
                >
                  <option value="COLABORADOR">Colaborador</option>
                  <option value="MANAGER">Manager</option>
                </select>
              </div>
              <div className="form-group">
                <label>Manager</label>
                <select
                  value={form.managerId ?? ''}
                  onChange={(e) =>
                    setForm({ ...form, managerId: e.target.value ? Number(e.target.value) : null })
                  }
                >
                  <option value="">Selecionar...</option>
                  {managers.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nome}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>{editingId ? 'Nova password (opcional)' : 'Password'}</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required={!editingId}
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
                  <th>Nome</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Manager</th>
                  {isAdmin && <th>Ações</th>}
                </tr>
              </thead>
              <tbody>
                {colaboradores.map((c) => (
                  <tr key={c.id}>
                    <td>{c.nome}</td>
                    <td>{c.email}</td>
                    <td>{c.role ? roleLabel(c.role) : '-'}</td>
                    <td>{c.managerNome || '-'}</td>
                    {isAdmin && (
                      <td className="actions">
                        <button type="button" className="btn btn-sm" onClick={() => openEdit(c)}>
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDelete(c.id)}
                        >
                          Remover
                        </button>
                      </td>
                    )}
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
