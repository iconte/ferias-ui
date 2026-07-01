import { useEffect, useState } from 'react';
import { ApiError } from '../api/client';
import { pedidosApi } from '../api';
import { Alert } from '../components/Alert';
import { VacationCalendar } from '../components/VacationCalendar';
import type { PedidoFerias } from '../types';

export function CalendarioPage() {
  const [pedidos, setPedidos] = useState<PedidoFerias[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    pedidosApi
      .list({ size: 200 })
      .then((result) => setPedidos(result.content))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : 'Erro ao carregar calendário')
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <h2>Calendário de Férias</h2>
      </div>
      {error && <Alert type="error" message={error} />}
      {loading ? (
        <p>A carregar...</p>
      ) : (
        <VacationCalendar pedidos={pedidos} />
      )}
    </div>
  );
}
