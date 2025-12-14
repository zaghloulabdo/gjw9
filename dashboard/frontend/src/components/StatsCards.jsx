import './StatsCards.css'

function StatsCards({ stats }) {
  const workingPercentage = stats.total > 0 
    ? ((stats.working / stats.total) * 100).toFixed(1) 
    : 0
  
  const unemployedPercentage = stats.total > 0
    ? ((stats.unemployed / stats.total) * 100).toFixed(1)
    : 0

  return (
    <div className="stats-cards">
      <div className="stat-card total">
        <div className="stat-icon">👥</div>
        <div className="stat-content">
          <h3>Total Étudiants</h3>
          <p className="stat-number">{stats.total}</p>
        </div>
      </div>

      <div className="stat-card working">
        <div className="stat-icon">💼</div>
        <div className="stat-content">
          <h3>En Poste</h3>
          <p className="stat-number">{stats.working}</p>
          <p className="stat-percentage">{workingPercentage}%</p>
        </div>
      </div>

      <div className="stat-card unemployed">
        <div className="stat-icon">🔍</div>
        <div className="stat-content">
          <h3>En Recherche</h3>
          <p className="stat-number">{stats.unemployed}</p>
          <p className="stat-percentage">{unemployedPercentage}%</p>
        </div>
      </div>

      <div className="stat-card companies">
        <div className="stat-icon">🏢</div>
        <div className="stat-content">
          <h3>Entreprises</h3>
          <p className="stat-number">{stats.totalCompanies}</p>
        </div>
      </div>
    </div>
  )
}

export default StatsCards

