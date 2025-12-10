'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import './Home.css'

export default function LoginRegisterPage() {
  const router = useRouter()

  const API = process.env.NEXT_PUBLIC_API_URL // <-- IMPORTANT!!

  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [email, setEmail] = useState('')
  const [mdp, setMdp] = useState('')
  const [role, setRole] = useState('User')
  const [error, setError] = useState('')

  // LOGIN FUNCTION
  const handleLogin = async () => {
    const res = await fetch(`${API}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, mdp })
    })

    const data = await res.json()

    if (!res.ok) {
      setError("Utilisateur introuvable ou mot de passe incorrect.")
      return
    }

    localStorage.setItem("role", data.role)
    localStorage.setItem("email", data.email)

    alert("Connexion réussie ✅")

    if (data.role === "Admin") router.push("/dashboard")
    else router.push("/unotes")
  }

  // REGISTER FUNCTION
  const handleRegister = async () => {
    const res = await fetch(`${API}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, mdp, role })
    })

    if (res.ok) {
      alert("Inscription réussie ✅")
      setMode("login")
    } else {
      setError("Erreur lors de l'inscription.")
    }
  }

  return (
    <div style={{
      padding: 40,
      maxWidth: 350,
      margin: "auto",
      border: "1px solid #ccc",
      borderRadius: 8
    }}>
      <h2 style={{ textAlign: "center" }}>
        {mode === "login" ? "Connexion" : "Inscription"}
      </h2>

      <div style={{ marginBottom: 20, textAlign: "center" }}>
        <button onClick={() => setMode("login")} style={{ marginRight: 10 }}>
          Login
        </button>
        <button onClick={() => setMode("register")}>
          Register
        </button>
      </div>

      <input
        placeholder="Email"
        value={email}
        onChange={e => setEmail(e.target.value)}
        style={{ width: "100%", marginBottom: 10 }}
      />
      <input
        type="password"
        placeholder="Mot de passe"
        value={mdp}
        onChange={e => setMdp(e.target.value)}
        style={{ width: "100%", marginBottom: 10 }}
      />

      {mode === "register" && (
        <select
          value={role}
          onChange={e => setRole(e.target.value)}
          style={{ width: "100%", marginBottom: 10 }}
        >
          <option value="Admin">Admin</option>
          <option value="User">User</option>
        </select>
      )}

      {error && <p style={{ color: "red" }}>{error}</p>}

      <button
        style={{ width: "100%", padding: 10, marginTop: 10 }}
        onClick={mode === "login" ? handleLogin : handleRegister}
      >
        {mode === "login" ? "Se connecter" : "Créer un compte"}
      </button>
    </div>
  )
}
