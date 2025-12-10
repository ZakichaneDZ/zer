'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function RegisterPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [mdp, setMdp] = useState('')
  const [role, setRole] = useState('User')

  const register = async () => {
    await fetch("http://localhost:5000/api/auth/register", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({ email, mdp, role })
    })
    alert("Inscription réussie")
    router.push("/login")
  }

  return (
    <div style={{ width:300 }}>
      <h2>Créer un compte</h2>
      <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" />
      <input type="password" value={mdp} onChange={e=>setMdp(e.target.value)} placeholder="Mot de passe" />
      
      <select value={role} onChange={e=>setRole(e.target.value)}>
        <option value="Admin">Admin</option>
        <option value="User">User</option>
      </select>

      <button onClick={register}>Inscription</button>
    </div>
  )
}
