'use client'
import { useEffect, useState } from 'react'
import '../Home.css'

export default function Home() {
  const [users, setUsers] = useState<any[]>([])
  const [showList, setShowList] = useState(false)
  const [editing, setEditing] = useState(false)

  // Form fields
  const [number, setNumber] = useState('')
  const [civilite, setCivilite] = useState('')
  const [name, setName] = useState('')
  const [address, setAddress] = useState('sidi bel abbess')
  const [postal, setPostal] = useState('22000')
  const [localite, setLocalite] = useState('rue de')
  const [pays, setPays] = useState('')
  const [platforms, setPlatforms] = useState<string[]>([])
  const [application, setApplication] = useState('')
  const [codePays, setCodePays] = useState('')
  const [nationalite, setNationalite] = useState('')
  const [sports, setSports] = useState('')
  const [filiere, setFiliere] = useState('')
  const [image, setImage] = useState<File | null>(null)
  const [email, setEmail] = useState('')   // <-- EMAIL ADDED

  const countries = [
    { name: "Algérie", code: "DZ", nationality: "Algérienne" },
    { name: "France", code: "FR", nationality: "Française" },
    { name: "Tunisie", code: "TN", nationality: "Tunisienne" },
    { name: "Maroc", code: "MA", nationality: "Marocaine" },
    { name: "États-Unis", code: "US", nationality: "Américaine" },
    { name: "Royaume-Uni", code: "GB", nationality: "Britannique" },
    { name: "Canada", code: "CA", nationality: "Canadienne" },
    { name: "Espagne", code: "ES", nationality: "Espagnole" },
    { name: "Italie", code: "IT", nationality: "Italienne" },
    { name: "Allemagne", code: "DE", nationality: "Allemande" },
    { name: "Turquie", code: "TR", nationality: "Turque" },
    { name: "Égypte", code: "EG", nationality: "Égyptienne" },
    { name: "Russie", code: "RU", nationality: "Russe" },
    { name: "Chine", code: "CN", nationality: "Chinoise" },
    { name: "Japon", code: "JP", nationality: "Japonaise" },
    { name: "Brésil", code: "BR", nationality: "Brésilienne" },
    { name: "Inde", code: "IN", nationality: "Indienne" },
    { name: "Suisse", code: "CH", nationality: "Suisse" },
    { name: "Belgique", code: "BE", nationality: "Belge" },
    { name: "Pays-Bas", code: "NL", nationality: "Néerlandaise" },
    { name: "Portugal", code: "PT", nationality: "Portugaise" },
    { name: "Suède", code: "SE", nationality: "Suédoise" },
    { name: "Norvège", code: "NO", nationality: "Norvégienne" },
    { name: "Finlande", code: "FI", nationality: "Finlandaise" },
    { name: "Grèce", code: "GR", nationality: "Grecque" },
    { name: "Pologne", code: "PL", nationality: "Polonaise" },
    { name: "Corée du Sud", code: "KR", nationality: "Sud-Coréenne" },
    { name: "Mexique", code: "MX", nationality: "Mexicaine" },
    { name: "Arabie Saoudite", code: "SA", nationality: "Saoudienne" },
    { name: "Afrique du Sud", code: "ZA", nationality: "Sud-Africaine" },
  ]

  const filieres = [
    "TC", "2SC", "3ISIL", "3SI", "M1",
    "M2ISI", "M2WIC", "M2RSSI", "1ING",
    "2ING", "3ING", "4ING"
  ]

  // Load all students
  useEffect(() => {
    fetch('http://localhost:5000/api/students')
      .then(r => r.json())
      .then(setUsers)
      .catch(console.error)
  }, [])

  function handlePlatformChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { value, checked } = e.target
    if (checked) setPlatforms(prev => [...prev, value])
    else setPlatforms(prev => prev.filter(p => p !== value))
  }

  function handleCountryChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const selected = countries.find(c => c.name === e.target.value)
    if (selected) {
      setPays(selected.name)
      setCodePays(selected.code)
      setNationalite(selected.nationality)
    }
  }

  // ADD user
  async function addUser(e: React.FormEvent) {
    e.preventDefault()

    const formData = new FormData()
    formData.append('number', number)
    formData.append('civilite', civilite)
    formData.append('name', name)
    formData.append('address', address)
    formData.append('postal', postal)
    formData.append('localite', localite)
    formData.append('pays', pays)
    formData.append('application', application)
    formData.append('codePays', codePays)
    formData.append('nationalite', nationalite)
    formData.append('sports', sports)
    formData.append('filiere', filiere)
    formData.append('email', email)          // <-- EMAIL ADDED
    platforms.forEach(p => formData.append('platforms[]', p))
    if (image) formData.append('image', image)

    const res = await fetch('http://localhost:5000/api/students', {
      method: 'POST',
      body: formData
    })

    if (res.ok) {
      alert('Utilisateur ajouté')
      fetch('http://localhost:5000/api/students')
        .then(r => r.json())
        .then(setUsers)
      resetForm()
    } else {
      alert('Erreur lors de l’ajout')
    }
  }

  // EDIT user
  async function editUser(e: React.FormEvent) {
    e.preventDefault()
    if (!number) return alert('Veuillez entrer un numéro pour modifier.')

    const formData = new FormData()
    formData.append('civilite', civilite)
    formData.append('name', name)
    formData.append('address', address)
    formData.append('postal', postal)
    formData.append('localite', localite)
    formData.append('pays', pays)
    formData.append('application', application)
    formData.append('codePays', codePays)
    formData.append('nationalite', nationalite)
    formData.append('sports', sports)
    formData.append('filiere', filiere)
    formData.append('email', email)        // <-- EMAIL ADDED
    platforms.forEach(p => formData.append('platforms[]', p))
    if (image) formData.append('image', image)

    const res = await fetch(`http://localhost:5000/api/students/${number}`, {
      method: 'PUT',
      body: formData
    })

    if (res.ok) {
      alert('Utilisateur modifié')
      fetch('http://localhost:5000/api/students')
        .then(r => r.json())
        .then(setUsers)
      resetForm()
    } else {
      alert('Erreur lors de la modification')
    }
  }

  async function searchUser() {
    if (!number) return alert('Veuillez entrer un numéro')
    const res = await fetch(`http://localhost:5000/api/students/${number}`)
    if (!res.ok) return alert('Utilisateur non trouvé')
    const u = await res.json()

    setCivilite(u.civilite || '')
    setName(u.name || '')
    setAddress(u.address || '')
    setPostal(u.postal || '')
    setLocalite(u.localite || '')
    setPays(u.pays || '')
    setCodePays(u.codePays || '')
    setNationalite(u.nationalite || '')
    setApplication(u.application || '')
    setSports(u.sports || '')
    setFiliere(u.filiere || '')
    setPlatforms(u.platforms ? u.platforms.split(',').map((p: string) => p.trim()) : [])
    setEmail(u.email || '')     // <-- EMAIL ADDED
    setEditing(true)
  }

  async function deleteUser() {
    if (!number) return alert('Entrez un numéro')
    if (!confirm('Supprimer cet utilisateur ?')) return

    const res = await fetch(`http://localhost:5000/api/students/${number}`, { method: 'DELETE' })
    if (res.ok) {
      alert('Supprimé')
      setUsers(users.filter(u => u.number !== number))
      resetForm()
    } else {
      alert('Erreur suppression')
    }
  }

  function resetForm() {
    setNumber('')
    setCivilite('')
    setName('')
    setAddress('')
    setPostal('')
    setLocalite('')
    setPays('')
    setCodePays('')
    setNationalite('')
    setApplication('')
    setSports('')
    setFiliere('')
    setPlatforms([])
    setImage(null)
    setEmail('')     // <-- RESET EMAIL
    setEditing(false)
  }

  return (
    <main style={{ padding: 20, fontFamily: 'sans-serif' }}>

      {showList && (
        <table border={1} cellPadding={6} style={{ marginTop: 25, borderCollapse: 'collapse', width: '100%' }}>
          <thead>
            <tr>
              <th>Number</th>
              <th>Name</th>
              <th>Civilité</th>
              <th>Pays</th>
              <th>Code Pays</th>
              <th>Nationalité</th>
              <th>Sports</th>
              <th>Application</th>
              <th>Filière</th>
              <th>Image</th>
              <th>Email</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u: any) => (
              <tr key={u.number}>
                <td>{u.number}</td>
                <td>{u.name}</td>
                <td>{u.civilite}</td>
                <td>{u.pays}</td>
                <td>{u.codePays}</td>
                <td>{u.nationalite}</td>
                <td>{u.sports}</td>
                <td>{u.application}</td>
                <td>{u.filiere}</td>
                <td>
                  {u.image && (
                    <img
                      src={`http://localhost:5000${u.image}`}
                      alt={u.name}
                      width="50"
                      style={{ borderRadius: '8px' }}
                    />
                  )}
                </td>
                <td>{u.email}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!showList && (
        <form>
          <h1>Student</h1>

          <div>
            <label>Numéro :</label>
            <input value={number} onChange={e => setNumber(e.target.value)} />
            <input type="button" value="Search" onClick={searchUser} />
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Civilité :</label>
            {['Monsieur', 'Madame', 'Mademoiselle'].map(opt => (
              <span key={opt}>
                <input
                  type="radio"
                  name="civilite"
                  value={opt}
                  checked={civilite === opt}
                  onChange={e => setCivilite(e.target.value)}
                />
                <label>{opt}</label>
              </span>
            ))}
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Nom / Prénom :</label>
            <input value={name} onChange={e => setName(e.target.value)} />
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Adresse :</label>
            <input value={address} onChange={e => setAddress(e.target.value)} />
          </div>

          <div style={{ marginTop: 10 }}>
            <label>N° Postal :</label>
            <input maxLength={5} value={postal} onChange={e => setPostal(e.target.value)} />
            <label style={{ marginLeft: 10 }}>Localité :</label>
            <input value={localite} onChange={e => setLocalite(e.target.value)} />
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Pays :</label>
            <select value={pays} onChange={handleCountryChange}>
              <option value="">-- Sélectionnez un pays --</option>
              {countries.map(c => (
                <option key={c.code} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Code (pays) :</label>
            <input value={codePays} readOnly />
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Nationalité :</label>
            <input value={nationalite} readOnly />
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Plateformes :</label>
            {['Windows', 'Linux', 'Mac'].map(p => (
              <span key={p}>
                <input
                  type="checkbox"
                  value={p}
                  checked={platforms.includes(p)}
                  onChange={handlePlatformChange}
                />
                <label>{p}</label>
              </span>
            ))}
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Applications :</label>
            <select value={application} onChange={e => setApplication(e.target.value)}>
              <option value="">-- Sélectionnez --</option>
              <option value="Bureautique">Bureautique</option>
              <option value="Statistique">Statistique</option>
              <option value="SGBD">SGBD</option>
              <option value="Internet">Internet</option>
            </select>
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Sports :</label>
            <select value={sports} onChange={e => setSports(e.target.value)}>
              <option value="">-- Sélectionnez --</option>
              <option value="basket">Basket</option>
              <option value="hand">Handball</option>
              <option value="foot">Football</option>
              <option value="water">Natation</option>
            </select>
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Filière :</label>
            <select value={filiere} onChange={e => setFiliere(e.target.value)}>
              <option value="">-- Sélectionnez une filière --</option>
              {filieres.map(f => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          {/* EMAIL FIELD ADDED */}
          <div style={{ marginTop: 10 }}>
            <label>Email :</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Image :</label>
            <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)} />
            {!image && users.length > 0 && users.find(u => u.number === number)?.image && (
              <div style={{ marginTop: 10 }}>
                <img
                  src={`http://localhost:5000${users.find(u => u.number === number)?.image}`}
                  alt="User image"
                  width="100"
                  style={{ borderRadius: '8px', border: '1px solid #ccc' }}
                />
              </div>
            )}
          </div>

          <div style={{ marginTop: 15 }}>
            <button type="button" onClick={addUser}>Ajouter</button>
            <button type="button" onClick={editUser} style={{ marginLeft: 10 }}>Modifier</button>
            <button type="button" onClick={deleteUser} style={{ marginLeft: 10 }}>Supprimer</button>
          </div>
        </form>
      )}

      <button
        type="button"
        onClick={() => setShowList(!showList)}
        style={{ marginTop: 15 }}
      >
        {showList ? "Hide List" : "Show List"}
      </button>
    </main>
  )
}
