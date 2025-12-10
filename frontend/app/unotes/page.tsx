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

  // 🔍 Search student
  const handleSearch = async () => {
    const res = await fetch(`http://localhost:5000/api/notes/students/${number}`)
    if (res.ok) {
      const data = await res.json()
      setStudent(data)

      const modRes = await fetch(`http://localhost:5000/api/notes/modules/${data.filiere}`)
      setModules(modRes.ok ? await modRes.json() : [])

      const notesRes = await fetch(`http://localhost:5000/api/notes/student/${data.number}`)
      setNotes(notesRes.ok ? await notesRes.json() : [])
    } else {
      alert('Étudiant introuvable')
      setStudent(null)
      setModules([])
      setNotes([])
    }
  }

  const handleSelectModule = (code: string) => {
    const module = modules.find(m => m.codeModule === code)
    setSelectedModule(module)

    if (!module) return

    const existingNote = notes.find(n => n.codeModule === code)
    if (existingNote) {
      setNote(existingNote.Note)
      setEditing(true)
    } else {
      setNote('')
      setEditing(false)
    }
  }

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

    const res = await fetch('http://localhost:5000/api/notes/add', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })

    if (res.ok) {
      alert('Note ajoutée !')
      setNote('')
      handleSearch()
    } else {
      const err = await res.json()
      alert(err.error || 'Erreur lors de l\'ajout')
    }
  }

  const handleEditNote = async () => {
    if (!selectedModule || !student) return
    
    const res = await fetch(`http://localhost:5000/api/notes/${selectedModule.codeModule}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        note,
        studentNumber: student.number
      })
    })

    if (res.ok) {
      alert('Note modifiée !')
      setEditing(false)
      handleSearch()
    } else {
      alert('Erreur de modification')
    }
  }

  const handleDeleteNote = async () => {
    if (!selectedModule || !student) return
    if (!confirm('Supprimer cette note ?')) return

    const res = await fetch(`http://localhost:5000/api/notes/${selectedModule.codeModule}`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        studentNumber: student.number
      })
    })

    if (res.ok) {
      alert('Note supprimée !')
      setNote('')
      setEditing(false)
      handleSearch()
    } else {
      alert('Erreur suppression')
    }
  }

  const handleShowBulletin = async () => {
    if (showBulletin) {
      setShowBulletin(false)
      return
    }

    if (!student) return alert("Veuillez d'abord rechercher un étudiant")

    const res = await fetch(`http://localhost:5000/api/notes/bulletin/${student.number}`)
    if (res.ok) {
      const data = await res.json()
      setBulletin(data)
      setShowBulletin(true)
    } else {
      alert('Erreur lors de la récupération du bulletin')
    }
  }

  // ✉️ FIXED SEND MAIL
  const sendMail = async (real: boolean) => {
    if (!student || !bulletin) return alert("Aucun bulletin");

    const res = await fetch("http://localhost:5000/api/mail/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: student.email,
        studentName: student.name,
        studentNumber: student.number,
        filiere: student.filiere,
        bulletin: bulletin,
        real
      })
    });

    let data;

    try {
      data = await res.json();
    } catch (e) {
      return alert("Erreur JSON backend");
    }

    alert(data.message || "Réponse reçue");
  };

  return (
    <div style={{ padding: 30 }}>
      <h2>Saisie du Bulletin de Notes</h2>

      <div style={{ marginBottom: 20 }}>
        <input
          placeholder="Numéro étudiant"
          value={number}
          onChange={e => setNumber(e.target.value)}
          style={{ padding: 8, marginRight: 10, width: 200 }}
        />
        <button onClick={handleSearch} style={{ padding: '8px 16px' }}>Rechercher</button>
      </div>

      {student && (
        <>
          <p><b>Civilité:</b> {student.civilite}</p>
          <p><b>Nom:</b> {student.name}</p>
          <p><b>Email:</b> {student.email}</p>
          <p><b>Filière:</b> {student.filiere}</p>

          {/* Module Selection and Note Input */}
          <div style={{ marginTop: 20 }}>
            <label><b>Sélectionner un module: </b></label>
            <select 
              onChange={e => handleSelectModule(e.target.value)}
              style={{ padding: 8, marginLeft: 10 }}
            >
              <option value="">Choisir un module</option>
              {modules.map(module => (
                <option key={module.codeModule} value={module.codeModule}>
                  {module.designationModule} (Coef: {module.coefficient})
                </option>
              ))}
            </select>
          </div>

          {selectedModule && (
            <div style={{ marginTop: 15 }}>
              <label><b>Note pour {selectedModule.designationModule}: </b></label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="20"
                value={note}
                onChange={e => setNote(e.target.value)}
                style={{ padding: 8, marginLeft: 10, width: 80 }}
              />
              
              <div style={{ marginTop: 10 }}>
                {editing ? (
                  <>
                    <button onClick={handleEditNote} style={{ marginRight: 10, padding: '8px 16px' }}>
                      Modifier
                    </button>
                    <button onClick={handleDeleteNote} style={{ padding: '8px 16px', background: '#dc3545' }}>
                      Supprimer
                    </button>
                  </>
                ) : (
                  <button onClick={handleAddNote} style={{ padding: '8px 16px' }}>
                    Ajouter Note
                  </button>
                )}
              </div>
            </div>
          )}

          <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
            <button onClick={() => setShowNotes(!showNotes)}>
              {showNotes ? '👁️ Cacher la liste des notes' : '📜 Afficher la liste des notes'}
            </button>

            <button onClick={handleShowBulletin}>
              {showBulletin ? '❌ Cacher le bulletin' : '📊 Afficher le bulletin'}
            </button>
          </div>
        </>
      )}

      {/* LISTE DES NOTES */}
      {showNotes && notes.length > 0 && (
        <table style={{ marginTop: 20, borderCollapse: "collapse", width: 500 }}>
          <thead>
            <tr style={{ background: "#eee" }}>
              <th style={{ border: "1px solid #999", padding: 8 }}>Code Module</th>
              <th style={{ border: "1px solid #999", padding: 8 }}>Module</th>
              <th style={{ border: "1px solid #999", padding: 8 }}>Note</th>
            </tr>
          </thead>

          <tbody>
            {notes.map((n, i) => (
              <tr key={i}>
                <td style={{ border: "1px solid #999", padding: 8 }}>{n.codeModule}</td>
                <td style={{ border: "1px solid #999", padding: 8 }}>{n.NomModule}</td>
                <td style={{ border: "1px solid #999", padding: 8 }}>{n.Note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {showBulletin && bulletin && (
        <div
          className="print-area"
          style={{
            marginTop: 30,
            border: "1px solid #aaa",
            borderRadius: 10,
            padding: 20,
            width: 400,
            background: "#f9f9f9",
            boxShadow: "0 4px 8px rgba(0,0,0,0.1)",
          }}
        >
          <h3 style={{ textAlign: "center", marginBottom: 15 }}>📘 Bulletin de Notes</h3>

          <p><b>Nom:</b> {student.name}</p>
          <p><b>Numéro:</b> {student.number}</p>
          <p><b>Email:</b> {student.email}</p>
          <p><b>Filière:</b> {student.filiere}</p>

          <hr />

          {/* Notes List in Bulletin */}
          {bulletin.notes && bulletin.notes.length > 0 && (
            <div style={{ margin: '15px 0' }}>
              <h4 style={{ marginBottom: 10 }}>Détail des notes:</h4>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#eee' }}>
                    <th style={{ border: '1px solid #999', padding: 6, textAlign: 'left' }}>Module</th>
                    <th style={{ border: '1px solid #999', padding: 6, textAlign: 'center' }}>Coef</th>
                    <th style={{ border: '1px solid #999', padding: 6, textAlign: 'center' }}>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {bulletin.notes.map((note: any, index: number) => (
                    <tr key={index}>
                      <td style={{ border: '1px solid #999', padding: 6 }}>{note.NomModule || note.moduleName}</td>
                      <td style={{ border: '1px solid #999', padding: 6, textAlign: 'center' }}>{note.coefficient}</td>
                      <td style={{ border: '1px solid #999', padding: 6, textAlign: 'center' }}>{note.Note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div style={{ marginTop: 15 }}>
            <p><b>Total Coef:</b> {bulletin.totalCoef}</p>
            <p><b>Total Pondéré:</b> {bulletin.totalWeighted}</p>
            <p><b>Moyenne:</b> <strong>{bulletin.average}</strong></p>
          </div>

          {/* 🖨 PRINT */}
          <button
            onClick={() => window.print()}
            style={{
              marginTop: 15,
              padding: "10px 20px",
              background: "#2c7be5",
              color: "white",
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
              width: "100%"
            }}
          >
            🖨️ Imprimer le bulletin
          </button>

          {/* ✉ FAKE EMAIL */}
          <button
            onClick={() => sendMail(false)}
            style={{
              marginTop: 10,
              padding: "10px 20px",
              background: "gray",
              color: "white",
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
              width: "100%"
            }}
          >
            ✉️ Enregistrer email (Fake)
          </button>

          {/* 📧 REAL EMAIL */}
          <button
            onClick={() => sendMail(true)}
            style={{
              marginTop: 10,
              padding: "10px 20px",
              background: "green",
              color: "white",
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
              width: "100%"
            }}
          >
            📧 Envoyer email (Réel)
          </button>
        </div>
      )}
    </div>
  )
}