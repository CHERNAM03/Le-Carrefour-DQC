import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { api, fmtDate, JOBS } from '../api.js';
import { useAuth } from '../auth.jsx';
import { ErrorMsg } from '../components.jsx';

const ROLES = { member: 'Membre', editor: 'Relecteur', admin: 'Administrateur' };

export default function Admin() {
  const { user } = useAuth();
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user.role !== 'admin') return;
    api('/admin/users').then((d) => setUsers(d.users)).catch((e) => setError(e.message));
  }, [user.role]);

  if (user.role !== 'admin') return <Navigate to="/espace" replace />;

  async function changeRole(id, role) {
    setError('');
    try {
      const d = await api(`/admin/users/${id}/role`, { method: 'PUT', body: { role } });
      setUsers((list) => list.map((u) => (u.id === id ? { ...u, role: d.user.role } : u)));
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <div className="container section">
      <h1>Gestion des membres</h1>
      <p className="lead narrow">
        Un relecteur peut publier ou renvoyer les articles. Un administrateur peut en plus gérer les rôles et supprimer
        n'importe quel contenu.
      </p>
      <ErrorMsg error={error} />
      {users === null && !error && <p className="muted">Chargement…</p>}
      <div className="list">
        {users?.map((u) => (
          <div key={u.id} className="list-row">
            <div className="grow">
              <strong>{u.name}{u.id === user.id && ' (vous)'}</strong>
              <span className="meta">{u.email} · {JOBS[u.job]} · inscrit le {fmtDate(u.createdAt)}</span>
            </div>
            <label className="role-select">
              <span className="sr-only">Rôle de {u.name}</span>
              <select value={u.role} onChange={(e) => changeRole(u.id, e.target.value)}>
                {Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}
