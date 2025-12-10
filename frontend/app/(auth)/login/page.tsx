'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [mdp, setMdp] = useState('')
  const [error, setError] = useState('')
  const router = useRouter()

  const handleLogin = async () => {
    const res = await fetch("http://localhost:5000/api/auth/login", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({ email, mdp })
    })

    const data = await res.json()

    if (!res.ok) {
      setError("Utilisateur introuvable. Inscrivez-vous")
      return
    }

    localStorage.setItem("role", data.role)

    router.push("/")  // student page
  }

  return (
    <div style={{ width:300 }}>
      <h2>Login</h2>
      <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" />
      <input type="password" value={mdp} onChange={e=>setMdp(e.target.value)} placeholder="Mot de passe" />
      
      <button onClick={handleLogin}>Se connecter</button>
      {error && <p style={{color:"red"}}>{error}</p>}

      <button onClick={() => router.push("/register")}>Créer un compte</button>
    </div>
  )
}
