import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { roleLabel } from '../utils/format';

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout, hasRole } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <Link to="/" className="logo">
            Gestão de Férias
          </Link>
          <nav className="nav">
            {hasRole('ADMIN', 'MANAGER') && (
              <Link to="/colaboradores">Colaboradores</Link>
            )}
            <Link to="/pedidos">Pedidos</Link>
            <Link to="/calendario">Calendário</Link>
          </nav>
          {user && (
            <div className="user-info">
              <span>
                {user.nome} ({roleLabel(user.role)})
              </span>
              <button type="button" className="btn btn-sm" onClick={handleLogout}>
                Sair
              </button>
            </div>
          )}
        </div>
      </header>
      <main className="main">{children}</main>
    </div>
  );
}
