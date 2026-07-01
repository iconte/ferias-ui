export function formatDate(dateStr: string): string {
  const [year, month, day] = dateStr.split('-');
  return `${day}/${month}/${year}`;
}

export function statusLabel(status: string): string {
  const labels: Record<string, string> = {
    PENDENTE: 'Pendente',
    APROVADO: 'Aprovado',
    REJEITADO: 'Rejeitado',
    CANCELADO: 'Cancelado',
  };
  return labels[status] || status;
}

export function roleLabel(role: string): string {
  const labels: Record<string, string> = {
    ADMIN: 'Administrador',
    MANAGER: 'Manager',
    COLABORADOR: 'Colaborador',
  };
  return labels[role] || role;
}
