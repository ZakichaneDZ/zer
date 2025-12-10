'use client'
import { useEffect, useState } from 'react'
import '../Home.css'

export default function TeacherPage() {
  const [teachers, setTeachers] = useState<any[]>([])
  const [showList, setShowList] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editId, setEditId] = useState<number | null>(null)

  // Form fields
  const [number, setNumber] = useState('')
  const [name, setName] = useState('')
  const [civilite, setCivilite] = useState('')
  const [address, setAddress] = useState('Sidi Bel Abbès')
  const [birthDay, setBirthDay] = useState('')
  const [birthPlace, setBirthPlace] = useState('')
  const [postal, setPostal] = useState('22000')
  const [localite, setLocalite] = useState('Rue de')
  const [pays, setPays] = useState('')
  const [codePays, setCodePays] = useState('')
  const [nationalite, setNationalite] = useState('')
  const [grade, setGrade] = useState('')
  const [email, setEmail] = useState('')
  const [image, setImage] = useState<File | null>(null)

  const countries = [
    { name: "Algérie", code: "DZ", nationality: "Algérienne" },
    { name: "France", code: "FR", nationality: "Française" },
    { name: "Tunisie", code: "TN", nationality: "Tunisienne" },
    { name: "Maroc", code: "MA", nationality: "Marocaine" },
    { name: "Turquie", code: "TR", nationality: "Turque" },
    { name: "États-Unis", code: "US", nationality: "Américaine" },
  ]

  const grades = ["Assistant", "MAB", "MAA", "MCB", "MCA", "Professeur"]

  // Load all teachers
  useEffect(() => {
    fetchTeachers()
  }, [])

  async function fetchTeachers() {
    try {
      const res = await fetch('http://localhost:5000/api/teachers')
      const data = await res.json()
      setTeachers(data)
    } catch (err) {
      console.error('Error loading teachers:', err)
    }
  }

  function handleCountryChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const selected = countries.find(c => c.name === e.target.value)
    if (selected) {
      setPays(selected.name)
      setCodePays(selected.code)
      setNationalite(selected.nationality)
    }
  }

  // ADD teacher
  async function addTeacher(e: React.FormEvent) {
    e.preventDefault()

    const formData = new FormData()
    formData.append('number', number)
    formData.append('name', name)
    formData.append('civilite', civilite)
    formData.append('address', address)
    formData.append('birthDay', birthDay)
    formData.append('birthPlace', birthPlace)
    formData.append('postal', postal)
    formData.append('localite', localite)
    formData.append('pays', pays)
    formData.append('codePays', codePays)
    formData.append('nationalite', nationalite)
    formData.append('grade', grade)
    formData.append('email', email)
    if (image) formData.append('image', image)

    const res = await fetch('http://localhost:5000/api/teachers', {
      method: 'POST',
      body: formData
    })

    if (res.ok) {
      alert('Enseignant ajouté')
      fetchTeachers()
      resetForm()
    } else {
      alert('Erreur lors de l\'ajout')
    }
  }

  // EDIT teacher
  async function editTeacher(e: React.FormEvent) {
    e.preventDefault()
    if (!editId) return alert('Aucun enseignant sélectionné pour modification.')

    const formData = new FormData()
    formData.append('number', number)
    formData.append('name', name)
    formData.append('civilite', civilite)
    formData.append('address', address)
    formData.append('birthDay', birthDay)
    formData.append('birthPlace', birthPlace)
    formData.append('postal', postal)
    formData.append('localite', localite)
    formData.append('pays', pays)
    formData.append('codePays', codePays)
    formData.append('nationalite', nationalite)
    formData.append('grade', grade)
    formData.append('email', email)
    if (image) formData.append('image', image)

    const res = await fetch(`http://localhost:5000/api/teachers/${editId}`, {
      method: 'PUT',
      body: formData
    })

    if (res.ok) {
      alert('Enseignant modifié')
      fetchTeachers()
      resetForm()
    } else {
      alert('Erreur lors de la modification')
    }
  }

  // SEARCH teacher by number
  async function searchTeacher() {
    if (!number) return alert('Veuillez entrer un numéro')
    const teacher = teachers.find(t => t.number === number)
    if (!teacher) return alert('Aucun enseignant trouvé')

    setEditId(teacher.id)
    setCivilite(teacher.civilite || '')
    setName(teacher.name || '')
    setAddress(teacher.address || '')
    setPostal(teacher.postal || '')
    setLocalite(teacher.localite || '')
    setPays(teacher.pays || '')
    setCodePays(teacher.code_pays || '')
    setNationalite(teacher.nationalite || '')
    setBirthDay(teacher.birth_day || '')
    setBirthPlace(teacher.birth_place || '')
    setGrade(teacher.grade || '')
    setEmail(teacher.email || '')
    setEditing(true)
  }

  // DELETE teacher
  async function deleteTeacher() {
    if (!editId) return alert('Aucun enseignant sélectionné')
    if (!confirm('Supprimer cet enseignant ?')) return

    const res = await fetch(`http://localhost:5000/api/teachers/${editId}`, {
      method: 'DELETE'
    })
    if (res.ok) {
      alert('Supprimé')
      fetchTeachers()
      resetForm()
    } else {
      alert('Erreur lors de la suppression')
    }
  }

  // RESET form
  function resetForm() {
    setNumber('')
    setCivilite('')
    setName('')
    setAddress('Sidi Bel Abbès')
    setPostal('22000')
    setLocalite('Rue de')
    setPays('')
    setCodePays('')
    setNationalite('')
    setGrade('')
    setEmail('')
    setBirthDay('')
    setBirthPlace('')
    setImage(null)
    setEditing(false)
    setEditId(null)
  }

  return (
    <main style={{ padding: 20, fontFamily: 'sans-serif' }}>
      {showList ? (
        <>
          <h1>Liste des enseignants</h1>
          <table
            border={1}
            cellPadding={6}
            style={{
              marginTop: 20,
              borderCollapse: 'collapse',
              width: '100%',
            }}
          >
            <thead>
              <tr>
                <th>Number</th>
                <th>Nom</th>
                <th>Civilité</th>
                <th>Email</th>
                <th>Pays</th>
                <th>Nationalité</th>
                <th>Grade</th>
                <th>Date de naissance</th>
                <th>Lieu de naissance</th>
                <th>Image</th>
              </tr>
            </thead>
            <tbody>
              {teachers.map((t: any) => (
                <tr key={t.id}>
                  <td>{t.number}</td>
                  <td>{t.name}</td>
                  <td>{t.civilite}</td>
                  <td>{t.email}</td>
                  <td>{t.pays}</td>
                  <td>{t.nationalite}</td>
                  <td>{t.grade}</td>
                  <td>{t.birth_day}</td>
                  <td>{t.birth_place}</td>
                  <td>
                    {t.image && (
                      <img
                        src={`http://localhost:5000${t.image}`}
                        alt={t.name}
                        width="50"
                        style={{ borderRadius: 8 }}
                      />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ): (
        <form onSubmit={editing ? editTeacher : addTeacher}>
          <h1>Gestion des enseignants</h1>

          <div>
            <label>Numéro :</label>
            <input 
              value={number} 
              onChange={e => setNumber(e.target.value)}
              required
            />
            <button type="button" onClick={searchTeacher}>Rechercher</button>
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Civilité :</label>
            {['Monsieur', 'Madame', 'Mademoiselle'].map(opt => (
              <span key={opt} style={{ marginLeft: 8 }}>
                <input
                  type="radio"
                  name="civilite"
                  value={opt}
                  checked={civilite === opt}
                  onChange={e => setCivilite(e.target.value)}
                  required
                />
                {opt}
              </span>
            ))}
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Nom / Prénom :</label>
            <input 
              value={name} 
              onChange={e => setName(e.target.value)}
              required
            />
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Email :</label>
            <input 
              type="email" 
              value={email} 
              onChange={e => setEmail(e.target.value)}
              placeholder="exemple@email.com"
            />
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Date de Naissance :</label>
            <input 
              type="date" 
              value={birthDay} 
              onChange={e => setBirthDay(e.target.value)} 
            />
            <label style={{ marginLeft: 10 }}>Lieu :</label>
            <input 
              value={birthPlace} 
              onChange={e => setBirthPlace(e.target.value)} 
            />
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Adresse :</label>
            <input 
              value={address} 
              onChange={e => setAddress(e.target.value)} 
            />
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Code postal :</label>
            <input 
              maxLength={5} 
              value={postal} 
              onChange={e => setPostal(e.target.value)} 
            />
            <label style={{ marginLeft: 10 }}>Localité :</label>
            <input 
              value={localite} 
              onChange={e => setLocalite(e.target.value)} 
            />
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
            <label>Code Pays :</label>
            <input value={codePays} readOnly />
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Nationalité :</label>
            <input value={nationalite} readOnly />
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Grade :</label>
            <select value={grade} onChange={e => setGrade(e.target.value)}>
              <option value="">-- Sélectionnez un grade --</option>
              {grades.map(g => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
          </div>

          <div style={{ marginTop: 10 }}>
            <label>Image :</label>
            <input 
              type="file" 
              accept="image/*" 
              onChange={e => setImage(e.target.files?.[0] || null)} 
            />
          </div>

          <div style={{ marginTop: 15 }}>
            {!editing ? (
              <button type="submit">Ajouter</button>
            ) : (
              <button type="submit">Modifier</button>
            )}
            {editing && (
              <button type="button" onClick={deleteTeacher} style={{ marginLeft: 10 }}>Supprimer</button>
            )}
            <button type="button" onClick={resetForm} style={{ marginLeft: 10 }}>Réinitialiser</button>
          </div>
        </form>
      )}

      <button
        type="button"
        onClick={() => setShowList(!showList)}
        style={{ marginTop: 15 }}
      >
        {showList ? "Masquer la liste" : "Afficher la liste"}
      </button>
    </main>
  )
}