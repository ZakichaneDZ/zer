"use client";

import { useEffect, useState, useRef } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend,
  PieChart, Pie, Cell, ResponsiveContainer
} from "recharts";
import html2canvas from "html2canvas";

import '../Home.css'

export default function StatistiquesPage() {
  const [sexeData, setSexeData] = useState<any[]>([]);
  const [platformData, setPlatformData] = useState<any[]>([]);
  const [rolesData, setRolesData] = useState<any[]>([]);
  const [filiere, setFiliere] = useState("");
  const [sending, setSending] = useState(false);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  
  // Refs for capturing charts
  const sexeBarChartRef = useRef<HTMLDivElement>(null);
  const sexePieChartRef = useRef<HTMLDivElement>(null);
  const platformBarChartRef = useRef<HTMLDivElement>(null);
  const platformPieChartRef = useRef<HTMLDivElement>(null);
  const rolesBarChartRef = useRef<HTMLDivElement>(null);
  const rolesPieChartRef = useRef<HTMLDivElement>(null);

  const filieres = [
    "TC", "2SC", "3ISIL", "3SI",
    "M1", "M2ISI", "M2WIC", "M2RSSI",
    "1ING", "2ING", "3ING", "4ING"
  ];

  // Debug function to test image capture
  const debugImageCapture = async () => {
    try {
      setMessage("🐛 Capture des images en cours...");
      const charts = await captureCharts();
      console.log('Captured charts:', charts);
      
      // Check each chart
      let successCount = 0;
      Object.entries(charts).forEach(([key, value]) => {
        if (value && value.startsWith('data:image')) {
          console.log(`${key}: Captured successfully`);
          successCount++;
          // Create a preview in the browser
          const img = document.createElement('img');
          img.src = value;
          img.style.width = '300px';
          img.style.margin = '10px';
          img.style.border = '2px solid green';
          img.alt = key;
          img.title = key;
          document.body.appendChild(img);
        } else {
          console.log(`${key}: NULL or EMPTY`);
          const errorDiv = document.createElement('div');
          errorDiv.textContent = `${key}: Échec de capture`;
          errorDiv.style.color = 'red';
          errorDiv.style.margin = '10px';
          document.body.appendChild(errorDiv);
        }
      });
      
      setMessage(`🐛 Capture terminée: ${successCount}/6 images capturées`);
    } catch (error) {
      console.error('Debug capture error:', error);
      setMessage('🐛 Erreur lors de la capture debug');
    }
  };

  const loadStats = async () => {
    try {
      setMessage("Chargement des statistiques...");
      
      const urlSexe = filiere
        ? `http://localhost:5000/api/statistiques/sexe?filiere=${filiere}`
        : `http://localhost:5000/api/statistiques/sexe`;

      const urlPlatform = filiere
        ? `http://localhost:5000/api/statistiques/platforms?filiere=${filiere}`
        : `http://localhost:5000/api/statistiques/platforms`;

      const urlRoles = `http://localhost:5000/api/statistiques/roles`;

      const [res1, res2, res3] = await Promise.all([
        fetch(urlSexe),
        fetch(urlPlatform),
        fetch(urlRoles),
      ]);

      if (!res1.ok || !res2.ok || !res3.ok) {
        throw new Error("Failed to fetch statistics data");
      }

      const sexe = await res1.json();
      const platforms = await res2.json();
      const roles = await res3.json();

      setSexeData(sexe);
      setPlatformData(platforms);
      setRolesData(roles);
      setMessage("");
    } catch (error) {
      console.error("Error loading stats:", error);
      setMessage("Erreur lors du chargement des statistiques");
    }
  };

  useEffect(() => { 
    loadStats(); 
  }, [filiere]);

  // Improved capture function with better settings
  const captureCharts = async () => {
    const charts: any = {};

    try {
      // Wait for charts to render completely
      setMessage("⏳ Préparation des graphiques...");
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const captureOptions = {
        backgroundColor: '#ffffff',
        scale: 1.0, // Reduced scale for better email compatibility
        useCORS: true,
        allowTaint: true,
        logging: false,
        removeContainer: true,
        width: 500,
        height: 350,
        onclone: (clonedDoc: Document, element: HTMLElement) => {
          // Force visible and proper styling in clone
          element.style.visibility = 'visible';
          element.style.opacity = '1';
          element.style.display = 'block';
          element.style.position = 'relative';
        }
      };

      // Improved capture function with retry logic
      const captureChart = async (ref: React.RefObject<HTMLDivElement>, chartName: string, retries = 2) => {
        for (let attempt = 0; attempt <= retries; attempt++) {
          try {
            if (!ref.current) {
              console.warn(`${chartName} ref is null`);
              return null;
            }

            // Ensure the chart container is properly visible
            const container = ref.current;
            container.style.visibility = 'visible';
            container.style.opacity = '1';
            container.style.display = 'block';
            container.style.position = 'relative';
            
            // Wait for any transitions or renders
            await new Promise(resolve => setTimeout(resolve, 300));
            
            const canvas = await html2canvas(container, {
              ...captureOptions,
              scale: 1.0 - (attempt * 0.1) // Reduce scale on retry
            });
            
            // Convert to JPEG with quality based on attempt
            const quality = 0.8 - (attempt * 0.1);
            const dataUrl = canvas.toDataURL('image/jpeg', Math.max(0.6, quality));
            
            console.log(`✅ ${chartName} captured successfully (attempt ${attempt + 1})`);
            return dataUrl;
            
          } catch (error) {
            console.warn(`Attempt ${attempt + 1} failed for ${chartName}:`, error);
            if (attempt === retries) {
              console.error(`❌ All attempts failed for ${chartName}`);
              return null;
            }
            await new Promise(resolve => setTimeout(resolve, 500));
          }
        }
        return null;
      };

      // Capture charts sequentially to avoid memory issues
      setMessage("📸 Capture du graphique Sexe (Barres)...");
      charts.sexeBar = await captureChart(sexeBarChartRef, 'sexeBar');
      
      setMessage("📸 Capture du graphique Sexe (Secteurs)...");
      charts.sexePie = await captureChart(sexePieChartRef, 'sexePie');
      
      setMessage("📸 Capture du graphique Plateformes (Barres)...");
      charts.platformBar = await captureChart(platformBarChartRef, 'platformBar');
      
      setMessage("📸 Capture du graphique Plateformes (Secteurs)...");
      charts.platformPie = await captureChart(platformPieChartRef, 'platformPie');
      
      setMessage("📸 Capture du graphique Rôles (Barres)...");
      charts.rolesBar = await captureChart(rolesBarChartRef, 'rolesBar');
      
      setMessage("📸 Capture du graphique Rôles (Secteurs)...");
      charts.rolesPie = await captureChart(rolesPieChartRef, 'rolesPie');

      // Verify we have at least some images
      const validCharts = Object.values(charts).filter(chart => 
        chart && chart.startsWith('data:image/jpeg')
      );
      
      console.log(`🎉 Successfully captured ${validCharts.length}/6 charts`);
      
      if (validCharts.length === 0) {
        throw new Error("Aucun graphique valide n'a été capturé");
      }

      return charts;

    } catch (error) {
      console.error("❌ Error capturing charts:", error);
      // Return whatever we have, even if some failed
      return charts;
    }
  };

  // Function to send email with chart images
  const sendEmailWithCharts = async () => {
    // Validation
    if (!email) {
      setMessage("❌ Veuillez entrer une adresse email");
      return;
    }

    if (!email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setMessage("❌ Veuillez entrer une adresse email valide");
      return;
    }

    if (sexeData.length === 0 && platformData.length === 0 && rolesData.length === 0) {
      setMessage("❌ Aucune donnée statistique disponible. Veuillez charger les données d'abord.");
      return;
    }

    setSending(true);
    setMessage("📸 Capture des graphiques en cours...");
    
    try {
      // Capture charts as images
      const charts = await captureCharts();
      
      if (!charts) {
        setMessage("❌ Erreur lors de la capture des graphiques");
        setSending(false);
        return;
      }

      // Count successful captures
      const successfulCaptures = Object.values(charts).filter(chart => 
        chart && chart.startsWith('data:image')
      ).length;

      setMessage(`📤 Envoi de l'email avec ${successfulCaptures} graphiques...`);

      // Send to backend with chart images
      const response = await fetch("http://localhost:5000/api/mail/send-statistics", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email,
          filiere: filiere || "Toutes les filières",
          charts: charts
        })
      });

      const result = await response.json();
      
      if (response.ok && result.success) {
        setMessage(`✅ Email envoyé avec succès! ${result.message}`);
        setEmail(""); // Clear email field after successful send
      } else {
        setMessage(`❌ Erreur: ${result.message || "Erreur lors de l'envoi"}`);
      }
    } catch (error: any) {
      console.error("Error sending email:", error);
      setMessage(`❌ Erreur: ${error.message || "Erreur lors de l'envoi de l'email"}`);
    } finally {
      setSending(false);
    }
  };

  const COLORS = ["#0088FE", "#FF69B4", "#AA66CC", "#33CC33", "#FFBB28"];

  return (
    <div style={{ padding: "30px", textAlign: "center" }}>
      <h1 style={{ color: "#2c3e50", marginBottom: "30px" }}>
        📊 Statistiques des Étudiants et Utilisateurs
      </h1>

      {/* Message Display */}
      {message && (
        <div style={{
          padding: "12px 20px",
          margin: "15px 0",
          borderRadius: "8px",
          backgroundColor: message.includes("✅") ? "#d4edda" : 
                          message.includes("❌") ? "#f8d7da" : 
                          message.includes("🐛") ? "#fff3cd" : "#d1ecf1",
          color: message.includes("✅") ? "#155724" : 
                message.includes("❌") ? "#721c24" : 
                message.includes("🐛") ? "#856404" : "#0c5460",
          border: `2px solid ${message.includes("✅") ? "#c3e6cb" : 
                            message.includes("❌") ? "#f5c6cb" : 
                            message.includes("🐛") ? "#ffeaa7" : "#bee5eb"}`,
          fontWeight: "bold"
        }}>
          {message}
        </div>
      )}

      {/* FILTERS AND CONTROLS */}
      <div style={{ 
        marginBottom: 30, 
        padding: 20, 
        backgroundColor: "#f8f9fa", 
        borderRadius: 8,
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
      }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "15px", justifyContent: "center", alignItems: "center" }}>
          {/* Filiere Select */}
          <div>
            <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", color: "#495057" }}>
              Filière:
            </label>
            <select
              value={filiere}
              onChange={(e) => setFiliere(e.target.value)}
              style={{ 
                padding: "8px 12px", 
                border: "1px solid #ced4da", 
                borderRadius: "4px",
                minWidth: "200px"
              }}
            >
              <option value="">-- Toutes les filières --</option>
              {filieres.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>

          {/* Email Input */}
          <div>
            <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold", color: "#495057" }}>
              Email:
            </label>
            <input
              type="email"
              placeholder="Entrez votre email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ 
                padding: "8px 12px", 
                width: "250px",
                border: "1px solid #ced4da",
                borderRadius: "4px"
              }}
              required
            />
          </div>

          {/* Send Button */}
          <div style={{ alignSelf: "flex-end" }}>
            <button
              onClick={sendEmailWithCharts}
              disabled={sending}
              style={{
                padding: "10px 25px",
                backgroundColor: sending ? "#6c757d" : "#28a745",
                color: "white",
                border: "none",
                borderRadius: "5px",
                cursor: sending ? "not-allowed" : "pointer",
                fontSize: "16px",
                fontWeight: "bold",
                minWidth: "180px",
                margin: "5px"
              }}
            >
              {sending ? "⏳ Envoi en cours..." : "📧 Envoyer par Email"}
            </button>
            
            {/* Debug Button */}
            <button 
              onClick={debugImageCapture}
              style={{
                padding: "10px 15px",
                backgroundColor: "#ffc107",
                color: "#212529",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "bold",
                margin: "5px"
              }}
            >
              🐛 Tester Capture
            </button>
          </div>
        </div>
      </div>

      {/* SEXE STATS */}
      <div className="chart-container" style={{ marginBottom: 40, pageBreakInside: "avoid" }}>
        <h2 style={{ color: "#34495e", marginBottom: 20 }}>Répartition des Étudiants par Sexe</h2>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "30px" }}>
          <div 
            ref={sexeBarChartRef} 
            className="chart-for-capture"
            style={{ 
              backgroundColor: '#ffffff', 
              padding: '20px', 
              borderRadius: '8px', 
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              border: '1px solid #e0e0e0'
            }}
          >
            <ResponsiveContainer width={500} height={350}>
              <BarChart data={sexeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="sexe" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="nombre" fill="#82ca9d" name="Nombre d'étudiants" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div 
            ref={sexePieChartRef}
            className="chart-for-capture"
            style={{ 
              backgroundColor: '#ffffff', 
              padding: '20px', 
              borderRadius: '8px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              border: '1px solid #e0e0e0'
            }}
          >
            <ResponsiveContainer width={400} height={350}>
              <PieChart>
                <Pie 
                  data={sexeData} 
                  dataKey="nombre" 
                  nameKey="sexe" 
                  cx="50%" 
                  cy="50%" 
                  outerRadius={120}
                  label={({ sexe, nombre }) => `${sexe}: ${nombre}`}
                >
                  {sexeData.map((_, i) => (
                    <Cell key={`cell-sexe-${i}`} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* PLATFORM STATS */}
      <div className="chart-container" style={{ marginBottom: 40, pageBreakInside: "avoid" }}>
        <h2 style={{ color: "#34495e", marginBottom: 20 }}>Répartition des Étudiants par Plateformes</h2>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "30px" }}>
          <div 
            ref={platformBarChartRef}
            className="chart-for-capture"
            style={{ 
              backgroundColor: '#ffffff', 
              padding: '20px', 
              borderRadius: '8px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              border: '1px solid #e0e0e0'
            }}
          >
            <ResponsiveContainer width={500} height={350}>
              <BarChart data={platformData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="platform" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" name="Nombre d'étudiants" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div 
            ref={platformPieChartRef}
            className="chart-for-capture"
            style={{ 
              backgroundColor: '#ffffff', 
              padding: '20px', 
              borderRadius: '8px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              border: '1px solid #e0e0e0'
            }}
          >
            <ResponsiveContainer width={400} height={350}>
              <PieChart>
                <Pie 
                  data={platformData} 
                  dataKey="count" 
                  nameKey="platform" 
                  cx="50%" 
                  cy="50%" 
                  outerRadius={120}
                  label={({ platform, count }) => `${platform}: ${count}`}
                >
                  {platformData.map((_, i) => (
                    <Cell key={`cell-platform-${i}`} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* ROLES STATS */}
      <div className="chart-container" style={{ marginBottom: 40, pageBreakInside: "avoid" }}>
        <h2 style={{ color: "#34495e", marginBottom: 20 }}>Répartition des Utilisateurs (Admin / User)</h2>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "30px" }}>
          <div 
            ref={rolesBarChartRef}
            className="chart-for-capture"
            style={{ 
              backgroundColor: '#ffffff', 
              padding: '20px', 
              borderRadius: '8px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              border: '1px solid #e0e0e0'
            }}
          >
            <ResponsiveContainer width={500} height={350}>
              <BarChart data={rolesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="role" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#ffc658" name="Nombre d'utilisateurs" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div 
            ref={rolesPieChartRef}
            className="chart-for-capture"
            style={{ 
              backgroundColor: '#ffffff', 
              padding: '20px', 
              borderRadius: '8px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
              border: '1px solid #e0e0e0'
            }}
          >
            <ResponsiveContainer width={400} height={350}>
              <PieChart>
                <Pie 
                  data={rolesData} 
                  dataKey="count" 
                  nameKey="role" 
                  cx="50%" 
                  cy="50%" 
                  outerRadius={120}
                  label={({ role, count }) => `${role}: ${count}`}
                >
                  {rolesData.map((_, i) => (
                    <Cell key={`cell-roles-${i}`} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}