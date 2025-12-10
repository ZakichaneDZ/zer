"use client";

import { useState } from "react";
import '../Home.css'

export default function PvPage() {
  const filieres = [
    "TC",
    "2SC",
    "3ISIL",
    "3SI",
    "M1",
    "M2ISI",
    "M2WIC",
    "M2RSSI",
    "1ING",
    "2ING",
    "3ING",
    "4ING",
  ];

  const [selectedFiliere, setSelectedFiliere] = useState("");
  const [students, setStudents] = useState<any[]>([]);
  const [stats, setStats] = useState<{
    moyenneGeneral: string;
    moyenneMin: string;
    moyenneMax: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);

  const handleFiliereChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const filiere = e.target.value;
    setSelectedFiliere(filiere);
    if (!filiere) return;

    try {
      setLoading(true);
      const res = await fetch(`http://localhost:5000/api/pv/${filiere}`);
      const data = await res.json();

      if (!data.error) {
        setStudents(data.students);
        setStats({
          moyenneGeneral: data.moyenneGeneral,
          moyenneMin: data.moyenneMin,
          moyenneMax: data.moyenneMax,
        });
      } else {
        setStudents([]);
        setStats(null);
      }
    } catch (err) {
      console.error("Erreur lors du chargement du PV:", err);
      alert("Erreur lors du chargement du PV");
    } finally {
      setLoading(false);
    }
  };

  const handleSendEmail = async () => {
    if (!selectedFiliere) {
      alert("Veuillez sélectionner une filière d'abord");
      return;
    }

    if (students.length === 0) {
      alert("Aucun étudiant trouvé pour cette filière");
      return;
    }

    if (!confirm(`Envoyer le PV de la filière ${selectedFiliere} à tous les enseignants ?`)) {
      return;
    }

    try {
      setEmailLoading(true);
      
      // FIXED: Changed endpoint from '/api/mailpv/send' to '/api/mailpv/send'
      const res = await fetch('http://localhost:5000/api/mailpv/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filiere: selectedFiliere,
          students: students,
          stats: stats
        })
      });

      const result = await res.json();

      if (res.ok) {
        alert(`PV envoyé par email avec succès à ${result.success} enseignant(s)!`);
        if (result.errors > 0) {
          alert(`${result.errors} email(s) n'ont pas pu être envoyés.`);
        }
      } else {
        alert(`Erreur lors de l'envoi: ${result.error}`);
      }
    } catch (err) {
      console.error("Erreur lors de l'envoi de l'email:", err);
      alert("Erreur lors de l'envoi de l'email");
    } finally {
      setEmailLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>📋 Procès-Verbal des Notes</h1>

      {/* FILIÈRE SELECT */}
      <div style={{ margin: "20px 0" }}>
        <label htmlFor="filiere">Choisir une filière :</label>
        <select
          id="filiere"
          onChange={handleFiliereChange}
          value={selectedFiliere}
          style={{ marginLeft: "10px", padding: "5px" }}
        >
          <option value="">-- Sélectionner --</option>
          {filieres.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </div>

      {loading && <p>Chargement du PV...</p>}

      {/* TABLE OF STUDENTS */}
      {students.length > 0 && (
        <>
          <h2>Filière: {selectedFiliere}</h2>
          <table
            border={1}
            cellPadding={8}
            style={{ borderCollapse: "collapse", width: "100%", marginTop: "20px" }}
          >
            <thead>
              <tr style={{ backgroundColor: "#f5f5f5" }}>
                <th>Numéro</th>
                <th>Nom</th>
                <th>Moyenne Générale</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s, index) => (
                <tr key={s.number} style={{ backgroundColor: index % 2 === 0 ? '#f9f9f9' : 'white' }}>
                  <td>{s.number}</td>
                  <td>{s.name}</td>
                  <td style={{ fontWeight: 'bold' }}>{s.moyenne}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* STATS */}
          <div style={{ marginTop: 20, padding: "15px", backgroundColor: "#e8f4fd", borderRadius: "5px" }}>
            <h3>Statistiques de la Filière</h3>
            <p>
              <strong>Moyenne Générale de la Classe :</strong>{" "}
              {stats?.moyenneGeneral}
            </p>
            <p>
              <strong>Moyenne Minimum :</strong> {stats?.moyenneMin}
            </p>
            <p>
              <strong>Moyenne Maximum :</strong> {stats?.moyenneMax}
            </p>
          </div>

          {/* ACTION BUTTONS */}
          <div style={{ marginTop: 20, display: "flex", gap: "10px" }}>
            <button 
              onClick={handlePrint} 
              style={{ 
                padding: "10px 15px", 
                backgroundColor: "#007bff", 
                color: "white", 
                border: "none", 
                borderRadius: "4px",
                cursor: "pointer"
              }}
            >
              🖨️ Imprimer le PV
            </button>
            
            <button 
              onClick={handleSendEmail}
              disabled={emailLoading}
              style={{ 
                padding: "10px 15px", 
                backgroundColor: emailLoading ? "#6c757d" : "#28a745", 
                color: "white", 
                border: "none", 
                borderRadius: "4px",
                cursor: emailLoading ? "not-allowed" : "pointer"
              }}
            >
              {emailLoading ? "Envoi en cours..." : "📧 Envoyer par Email"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}