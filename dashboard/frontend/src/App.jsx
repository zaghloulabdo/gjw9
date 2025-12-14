import { useState, useEffect } from 'react'
import axios from 'axios'
import Dashboard from './components/Dashboard'
import Chatbot from './components/Chatbot'
import './App.css'

const API_URL = 'http://localhost:5000/api'

function App() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/stats`)
      setStats(response.data)
      setLoading(false)
      setError(null)
    } catch (error) {
      console.error('Error fetching stats:', error)
      setLoading(false)
      setError('Impossible de se connecter au serveur. Assurez-vous que le backend est démarré sur http://localhost:5000')
    }
  }

  useEffect(() => {
    fetchStats()
  }, [])

  if (loading) {
    return (
      <div className="loading">
        <h2>Chargement des données...</h2>
      </div>
    )
  }

  if (error) {
    return (
      <div className="error-container">
        <h2>⚠️ Erreur de connexion</h2>
        <p>{error}</p>
        <button onClick={fetchStats} className="retry-btn">Réessayer</button>
      </div>
    )
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>📊 Dashboard Analytics EMSI</h1>
        <p>Analyse des étudiants et leur insertion professionnelle</p>
      </header>
      
      <main className="app-main">
        <Dashboard stats={stats} onRefresh={fetchStats} />
        <Chatbot />
      </main>
    </div>
  )
}

export default App

