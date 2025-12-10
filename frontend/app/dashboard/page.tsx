'use client';

import { useEffect, useState } from 'react';

export default function ManageUsersPage() {
  const [role, setRole] = useState('');
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // ✅ جلب المستخدمين حسب الدور
  const fetchUsers = async (r: string) => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:5000/api/auth/list/${r}`);
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (role) fetchUsers(role);
  }, [role]);

  // ✅ حذف المستخدم
  const handleDelete = async (id: number) => {
    if (!confirm("Voulez-vous vraiment supprimer cet utilisateur ?")) return;
    try {
      await fetch(`http://localhost:5000/api/auth/${id}`, { method: "DELETE" });
      fetchUsers(role);
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la suppression ❌");
    }
  };

  return (
    <div style={{ padding: 30, textAlign: "center" }}>
      <h2>🧑‍💻 Gestion des Utilisateurs</h2>

      {/* 🔹 اختيار الدور */}
      <select
        value={role}
        onChange={(e) => setRole(e.target.value)}
        style={{ padding: 8, marginBottom: 20 }}
      >
        <option value="">-- Choisir un rôle --</option>
        <option value="User">User</option>
        <option value="Admin">Admin</option>
      </select>

      {loading && <p>Chargement...</p>}

      {!loading && users.length > 0 && (
        <table
          border={1}
          cellPadding={8}
          style={{ margin: "auto", borderCollapse: "collapse", minWidth: "400px" }}
        >
          <thead style={{ backgroundColor: "#222", color: "white" }}>
            <tr>
              <th>ID</th>
              <th>Email</th>
              <th>Rôle</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>
                  <button
                    onClick={() => handleDelete(u.id)}
                    style={{
                      backgroundColor: "red",
                      color: "white",
                      border: "none",
                      padding: "5px 10px",
                      cursor: "pointer",
                      borderRadius: "4px",
                    }}
                  >
                    Supprimer 🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!loading && role && users.length === 0 && (
        <p>Aucun utilisateur trouvé pour ce rôle.</p>
      )}
    </div>
  );
}
