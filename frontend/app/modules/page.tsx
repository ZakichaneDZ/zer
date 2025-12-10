'use client'
import { useEffect, useState } from 'react'
import '../Home.css'

export default function ModulesPage() {
  const [modules, setModules] = useState<any[]>([])
  const [teachers, setTeachers] = useState<any[]>([])
  const [selectedTeachers, setSelectedTeachers] = useState<string[]>([])
  const [codeModule, setCodeModule] = useState('')
  const [designationModule, setDesignationModule] = useState('')
  const [coefficient, setCoefficient] = useState('')
  const [volumeHoraire, setVolumeHoraire] = useState('')
  const [filiere, setFiliere] = useState('')
  const [showList, setShowList] = useState(false)
  const [showTeachers, setShowTeachers] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)

  const filieres = ['TC', '2SC', '3ISIL', '3SI', 'M1', 'M2ISI', 'M2WIC', 'M2RSSI', '1ING', '2ING', '3ING', '4ING']

  const fetchModules = async () => {
    const res = await fetch('http://localhost:5000/api/modules')
    const data = await res.json()
    setModules(data)
  }

  const fetchTeachers = async () => {
    const res = await fetch('http://localhost:5000/api/teachers')
    const data = await res.json()
    setTeachers(data)
  }

  useEffect(() => { 
    fetchModules()
    fetchTeachers()
  }, [])

  const handleSubmit = async (e: any) => {
    e.preventDefault()
    const payload = { 
      codeModule, 
      designationModule, 
      coefficient, 
      volumeHoraire, 
      filiere 
    }

    const url = editingId
      ? `http://localhost:5000/api/modules/${editingId}`
      : 'http://localhost:5000/api/modules/add'

    const method = editingId ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (res.ok) {
      alert(editingId ? 'Module modifié !' : 'Module ajouté !')
      fetchModules()
      resetForm()
    } else {
      alert('Erreur.')
    }
  }

  const resetForm = () => {
    setCodeModule('')
    setDesignationModule('')
    setCoefficient('')
    setVolumeHoraire('')
    setFiliere('')
    setEditingId(null)
  }

  const handleEdit = (m: any) => {
    setCodeModule(m.codeModule)
    setDesignationModule(m.designationModule)
    setCoefficient(m.coefficient)
    setVolumeHoraire(m.volumeHoraire)
    setFiliere(m.filiere)
    setEditingId(m.codeModule)
  }

  const handleDelete = async (codeModule: string) => {
    if (!confirm('Supprimer ce module ?')) return
    const res = await fetch(`http://localhost:5000/api/modules/${codeModule}`, { method: 'DELETE' })
    if (res.ok) {
      alert('Supprimé !')
      fetchModules()
    } else {
      alert('Erreur suppression')
    }
  }

  const handleTeacherSelection = (teacherEmail: string) => {
    setSelectedTeachers(prev =>
      prev.includes(teacherEmail)
        ? prev.filter(email => email !== teacherEmail)
        : [...prev, teacherEmail]
    )
  }

  const sendModulesToTeachers = async () => {
    if (selectedTeachers.length === 0) {
      alert('Veuillez sélectionner au moins un enseignant.')
      return
    }

    if (modules.length === 0) {
      alert('Aucun module à envoyer.')
      return
    }

    try {
      const res = await fetch('http://localhost:5000/api/mail/modules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teachers: selectedTeachers,
          modules: modules
        }),
      })

      const result = await res.json()

      if (res.ok) {
        alert(`Modules envoyés à ${selectedTeachers.length} enseignant(s) avec succès !`)
        setSelectedTeachers([])
      } else {
        alert(`Erreur: ${result.error}`)
      }
    } catch (error) {
      console.error('Error sending modules:', error)
      alert('Erreur de connexion.')
    }
  }

  return (
    <div style={{ padding: 30 }}>
      <h2>Gestion des Modules</h2>
      
      {/* Module Form */}
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 10, maxWidth: 400 }}>
        <input placeholder="Code module" value={codeModule} onChange={e => setCodeModule(e.target.value)} required />
        <input placeholder="Désignation module" value={designationModule} onChange={e => setDesignationModule(e.target.value)} required />
        <input placeholder="Coefficient" type="number" step="0.01" value={coefficient} onChange={e => setCoefficient(e.target.value)} required />
        <input placeholder="Volume horaire" type="number" value={volumeHoraire} onChange={e => setVolumeHoraire(e.target.value)} required />
        <select value={filiere} onChange={e => setFiliere(e.target.value)} required>
          <option value="">-- Sélectionnez la filière --</option>
          {filieres.map(f => <option key={f} value={f}>{f}</option>)}
        </select>
        <button type="submit">{editingId ? 'Modifier' : 'Ajouter'} le module</button>
        {editingId && <button type="button" onClick={resetForm}>Annuler modification</button>}
      </form>

      {/* Teacher Selection Section */}
      <div style={{ marginTop: 30, border: '1px solid #ccc', padding: 20, borderRadius: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
          <h3>Envoyer les modules aux enseignants</h3>
          <button 
            onClick={() => setShowTeachers(!showTeachers)}
            style={{ padding: '8px 16px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: 4 }}
          >
            {showTeachers ? 'Masquer les enseignants' : 'Afficher les enseignants'}
          </button>
        </div>

        {showTeachers && (
          <div style={{ marginBottom: 15 }}>
            <h4>Sélectionnez les enseignants :</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 10, maxHeight: 200, overflowY: 'auto', padding: 10 }}>
              {teachers.map(teacher => (
                <label key={teacher.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 0' }}>
                  <input
                    type="checkbox"
                    checked={selectedTeachers.includes(teacher.email)}
                    onChange={() => handleTeacherSelection(teacher.email)}
                  />
                  <span>{teacher.name} ({teacher.email}) - {teacher.grade}</span>
                </label>
              ))}
            </div>
          </div>
        )}

        {selectedTeachers.length > 0 && (
          <div style={{ marginBottom: 15, padding: 10, backgroundColor: '#f8f9fa', borderRadius: 4 }}>
            <strong>Enseignants sélectionnés ({selectedTeachers.length}) :</strong>
            <div style={{ marginTop: 5, fontSize: '0.9em' }}>
              {selectedTeachers.join(', ')}
            </div>
          </div>
        )}

        <button 
          onClick={sendModulesToTeachers}
          disabled={selectedTeachers.length === 0 || modules.length === 0}
          style={{ 
            backgroundColor: (selectedTeachers.length === 0 || modules.length === 0) ? '#ccc' : '#28a745',
            color: 'white',
            padding: '10px 20px',
            border: 'none',
            borderRadius: 4,
            cursor: (selectedTeachers.length === 0 || modules.length === 0) ? 'not-allowed' : 'pointer',
            fontSize: '1em'
          }}
        >
          📧 Envoyer les modules ({selectedTeachers.length} enseignant(s) sélectionné(s))
        </button>
      </div>

      {/* Modules List */}
      <button 
        onClick={() => setShowList(!showList)} 
        style={{ marginTop: 20, padding: '10px 20px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: 4 }}
      >
        {showList ? 'Masquer la liste' : 'Afficher la liste des modules'}
      </button>

      {showList && (
        <div style={{ marginTop: 15, overflowX: 'auto' }}>
          <table border={1} cellPadding={8} style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#f8f9fa' }}>
                <th>Code</th>
                <th>Désignation</th>
                <th>Coefficient</th>
                <th>Volume</th>
                <th>Filière</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {modules.map((m: any) => (
                <tr key={m.id}>
                  <td style={{ textAlign: 'center' }}>{m.codeModule}</td>
                  <td>{m.designationModule}</td>
                  <td style={{ textAlign: 'center' }}>{m.coefficient}</td>
                  <td style={{ textAlign: 'center' }}>{m.volumeHoraire}</td>
                  <td style={{ textAlign: 'center' }}>{m.filiere}</td>
                  <td style={{ textAlign: 'center' }}>
                    <button 
                      onClick={() => handleEdit(m)}
                      style={{ margin: '0 5px', padding: '5px 10px', backgroundColor: '#ffc107', border: 'none', borderRadius: 3 }}
                    >
                      ✏️
                    </button>
                    <button 
                      onClick={() => handleDelete(m.codeModule)}
                      style={{ margin: '0 5px', padding: '5px 10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: 3 }}
                    >
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}