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

  const handleFiliereChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const filiere = e.target.value;
    setSelectedFiliere(filiere);
    if (!filiere) return;

    try {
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
          style={{ marginLeft: "10px" }}
        >
          <option value="">-- Sélectionner --</option>
          {filieres.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </div>

      {/* TABLE OF STUDENTS */}
      {students.length > 0 && (
        <>
          <table
            border={1}
            cellPadding={8}
            style={{ borderCollapse: "collapse", width: "100%" }}
          >
            <thead>
              <tr>
                <th>Numéro</th>
                <th>Nom</th>
                <th>Moyenne Générale</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.number}>
                  <td>{s.number}</td>
                  <td>{s.name}</td>
                  <td>{s.moyenne}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* STATS */}
          <div style={{ marginTop: 20 }}>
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

          {/* PRINT BUTTON */}
          <button onClick={handlePrint} style={{ marginTop: 20 }}>
            🖨️ Imprimer
          </button>
        </>
      )}
    </div>
  );
}
