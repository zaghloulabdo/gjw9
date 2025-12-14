import { useState, useEffect } from 'react'
import axios from 'axios'
import StatsCards from './StatsCards'
import PromoChart from './PromoChart'
import CompaniesChart from './CompaniesChart'
import PromoList from './PromoList'
import './Dashboard.css'

const API_URL = 'http://localhost:5000/api'

function Dashboard({ stats, onRefresh }) {
  const [promos, setPromos] = useState([])
  const [selectedPromo, setSelectedPromo] = useState(null)
  const [promoDetails, setPromoDetails] = useState(null)

  useEffect(() => {
    fetchPromos()
  }, [])

  useEffect(() => {
    if (selectedPromo) {
      fetchPromoDetails(selectedPromo)
    }
  }, [selectedPromo])

  const fetchPromos = async () => {
    try {
      const response = await axios.get(`${API_URL}/promos`)
      setPromos(response.data)
    } catch (error) {
      console.error('Error fetching promos:', error)
    }
  }

  const fetchPromoDetails = async (year) => {
    try {
      const response = await axios.get(`${API_URL}/promo/${year}`)
      setPromoDetails(response.data)
    } catch (error) {
      console.error('Error fetching promo details:', error)
    }
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>📈 Statistiques</h2>
        <button onClick={onRefresh} className="refresh-btn">
          🔄 Actualiser
        </button>
      </div>

      {stats ? (
        <>
          <StatsCards stats={stats} />
          
          <div className="charts-section">
            <div className="chart-container">
              <h3>Répartition par Promo</h3>
              <PromoChart promos={promos} />
            </div>

            <div className="chart-container">
              <h3>Top Entreprises</h3>
              <CompaniesChart companies={stats.topCompanies || []} />
            </div>
          </div>

          <div className="promo-section">
            <h3>Détails par Promo</h3>
            <PromoList 
              promos={promos}
              selectedPromo={selectedPromo}
              onSelectPromo={setSelectedPromo}
              promoDetails={promoDetails}
            />
          </div>
        </>
      ) : (
        <div style={{ padding: '2rem', textAlign: 'center' }}>
          <p>Aucune statistique disponible</p>
        </div>
      )}
    </div>
  )
}

export default Dashboard

