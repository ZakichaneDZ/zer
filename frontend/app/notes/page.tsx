// save as e.g. app/notes/page.tsx or wherever you need it
'use client'
import { useState } from 'react'
import '../Home.css'

export default function NotesPage() {
  const [number, setNumber] = useState('')
  const [student, setStudent] = useState<any>(null)
  const [modules, setModules] = useState<any[]>([])
  const [selectedModule, setSelectedModule] = useState<any>(null)
  const [note, setNote] = useState('')
  const [notes, setNotes] = useState<any[]>([])
  const [editing, setEditing] = useState(false)
  const [showNotes, setShowNotes] = useState(false)
  const [showBulletin, setShowBulletin] = useState(false)
  const [bulletin, setBulletin] = useState<any>(null)

  // fetch student + modules + notes
  const handleSearch = async () => {
    if (!number.trim()) return alert('Veuillez saisir un numéro étudiant')
    try {
      const res = await fetch(`http://localhost:5000/api/notes/students/${encodeURIComponent(number.trim())}`)
      if (!res.ok) throw new Error('Étudiant introuvable')
      const data = await res.json()
      setStudent(data)

      // modules for filiere
      const modRes = await fetch(`http://localhost:5000/api/notes/modules/${encodeURIComponent(data.filiere)}`)
      setModules(modRes.ok ? await modRes.json() : [])

      // student's notes
      const notesRes = await fetch(`http://localhost:5000/api/notes/student/${encodeURIComponent(data.number)}`)
      setNotes(notesRes.ok ? await notesRes.json() : [])
      setShowNotes(true) // open notes list after search (optional)
      setShowBulletin(false)
      setSelectedModule(null)
      setNote('')
      setEditing(false)
    } catch (err: any) {
      alert(err.message || 'Erreur recherche')
      setStudent(null)
      setModules([])
      setNotes([])
      setShowNotes(false)
      setShowBulletin(false)
    }
  }

  // fetch notes for the current student (used when toggling notes)
  const fetchNotesForStudent = async (studentNumber: string) => {
    try {
      const notesRes = await fetch(`http://localhost:5000/api/notes/student/${encodeURIComponent(studentNumber)}`)
      if (notesRes.ok) {
        const notesData = await notesRes.json()
        setNotes(notesData)
      } else {
        setNotes([])
      }
    } catch (err) {
      setNotes([])
    }
  }

  // toggle notes list (fetch fresh when opening)
  const handleToggleNotes = async () => {
    if (!student) return alert("Veuillez d'abord rechercher un étudiant")
    if (!showNotes) {
      await fetchNotesForStudent(student.number)
      setShowNotes(true)
    } else {
      setShowNotes(false)
    }
  }

  // select module
  const handleSelectModule = (code: string) => {
    const module = modules.find(m => m.codeModule === code) || null
    setSelectedModule(module)

    if (!module) {
      setNote('')
      setEditing(false)
      return
    }

    const existingNote = notes.find(n => n.codeModule === code)
    if (existingNote) {
      setNote(String(existingNote.Note ?? ''))
      setEditing(true)
    } else {
      setNote('')
      setEditing(false)
    }
  }

  // add note
  const handleAddNote = async (e: any) => {
    e.preventDefault()
    if (!student || !selectedModule) return alert("Veuillez choisir un module et un étudiant")

    const payload = {
      studentNumber: student.number,
      filiere: student.filiere,
      moduleName: selectedModule.designationModule,
      codeModule: selectedModule.codeModule,
      coefficient: selectedModule.coefficient,
      note: note
    }

    try {
      const res = await fetch('http://localhost:5000/api/notes/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      if (res.ok) {
        alert('Note ajoutée !')
        setNote('')
        setSelectedModule(null)
        await fetchNotesForStudent(student.number)
        setEditing(false)
      } else {
        const err = await res.json()
        alert(err.error || 'Erreur lors de l’ajout')
      }
    } catch (err) {
      alert('Erreur lors de l’ajout')
    }
  }

  // edit note (send studentNumber too)
  const handleEditNote = async () => {
    if (!student || !selectedModule) return alert('Étudiant ou module manquant')
    try {
      const res = await fetch(`http://localhost:5000/api/notes/${encodeURIComponent(selectedModule.codeModule)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note, studentNumber: student.number })
      })
      if (res.ok) {
        alert('Note modifiée !')
        setEditing(false)
        await fetchNotesForStudent(student.number)
        setSelectedModule(null)
        setNote('')
      } else {
        const err = await res.json()
        alert(err.error || 'Erreur de modification')
      }
    } catch (err) {
      alert('Erreur de modification')
    }
  }

  // delete note (send studentNumber)
  const handleDeleteNote = async () => {
    if (!student || !selectedModule) return alert('Étudiant ou module manquant')
    if (!confirm('Supprimer cette note ?')) return
    try {
      const res = await fetch(`http://localhost:5000/api/notes/${encodeURIComponent(selectedModule.codeModule)}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentNumber: student.number })
      })
      if (res.ok) {
        alert('Note supprimée !')
        setNote('')
        setSelectedModule(null)
        setEditing(false)
        await fetchNotesForStudent(student.number)
      } else {
        const err = await res.json()
        alert(err.error || 'Erreur suppression')
      }
    } catch (err) {
      alert('Erreur suppression')
    }
  }

  // show/hide bulletin (fetch fresh)
  const handleShowBulletin = async () => {
    if (!student) return alert("Veuillez d'abord rechercher un étudiant")
    if (showBulletin) {
      setShowBulletin(false)
      return
    }
    try {
      const res = await fetch(`http://localhost:5000/api/notes/bulletin/${encodeURIComponent(student.number)}`)
      if (res.ok) {
        const data = await res.json()
        setBulletin(data)
        setShowBulletin(true)
      } else {
        const err = await res.json()
        alert(err.error || 'Erreur lors de la récupération du bulletin')
      }
    } catch (err) {
      alert('Erreur lors de la récupération du bulletin')
    }
  }

  return (
    <div style={{ padding: 30 }}>
      <h2>Saisie du Bulletin de Notes</h2>

      <div style={{ marginBottom: 20 }}>
        <input placeholder="Numéro étudiant" value={number} onChange={e => setNumber(e.target.value)} />
        <button onClick={handleSearch}>Rechercher</button>
      </div>

      {student && (
        <>
          <p><b>Civilité:</b> {student.civilite}</p>
          <p><b>Nom:</b> {student.name}</p>
          <p><b>Filière:</b> {student.filiere}</p>
        </>
      )}

      {student && (
        <form onSubmit={handleAddNote} style={{ display: 'grid', gap: 10, maxWidth: 400 }}>
          <select
            value={selectedModule?.codeModule || ''}
            onChange={e => handleSelectModule(e.target.value)}
            required
          >
            <option value="">-- Sélectionnez un module --</option>
            {modules.map(m => (
              <option key={m.codeModule} value={m.codeModule}>{m.designationModule}</option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Note"
            value={note}
            onChange={e => setNote(e.target.value)}
            required
          />

          {!editing ? (
            <button type="submit">➕ Ajouter la note</button>
          ) : (
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" onClick={handleEditNote}>💾 Modifier</button>
              <button type="button" onClick={handleDeleteNote}>🗑️ Supprimer</button>
            </div>
          )}
        </form>
      )}

      {student && (
        <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
          <button onClick={handleToggleNotes}>
            {showNotes ? '👁️ Cacher la liste des notes' : '📜 Afficher la liste des notes'}
          </button>
          <button onClick={handleShowBulletin}>
            {showBulletin ? '❌ Cacher le bulletin' : '📊 Afficher le bulletin'}
          </button>
        </div>
      )}

      {/* NOTES LIST */}
      {showNotes && (
        <div style={{ marginTop: 20 }}>
          <h3>Liste des notes</h3>
          {notes.length > 0 ? (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ backgroundColor: '#f0f0f0' }}>
                  <th style={{ padding: '8px', textAlign: 'left', border: '1px solid #ddd' }}>Module</th>
                  <th style={{ padding: '8px', textAlign: 'left', border: '1px solid #ddd' }}>Note</th>
                </tr>
              </thead>
              <tbody>
                {notes.map((n, index) => (
                  <tr key={index}>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>{n.NomModule}</td>
                    <td style={{ padding: '8px', border: '1px solid #ddd' }}>{n.Note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>Aucune note trouvée pour cet étudiant.</p>
          )}
        </div>
      )}

      {showBulletin && bulletin && (
        <div
          style={{
            marginTop: 30,
            border: "1px solid #aaa",
            borderRadius: 10,
            padding: 20,
            width: 350,
            background: "#f9f9f9",
            boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
          }}
        >
          <h3 style={{ textAlign: "center", marginBottom: 15 }}>📘 Bulletin</h3>

          {student?.image && (
            <div style={{ textAlign: "center", marginBottom: 15 }}>
              <img
                src={
                  typeof student.image === 'string' && student.image.startsWith("http")
                    ? student.image
                    : `http://localhost:5000${student.image}`
                }
                alt={student.name}
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: "50%",
                  objectFit: "cover",
                  border: "2px solid #555",
                }}
              />
            </div>
          )}

          <p><b>Nom:</b> {student.name}</p>
          <p><b>Filière:</b> {student.filiere}</p>
          <hr style={{ margin: "10px 0" }} />
          <p><b>Somme des coefficients:</b> {bulletin.totalCoef}</p>
          <p><b>Somme coef × note:</b> {bulletin.totalWeighted}</p>
          <p><b>Moyenne:</b> {bulletin.average}</p>
        </div>
      )}
    </div>
  )
}
