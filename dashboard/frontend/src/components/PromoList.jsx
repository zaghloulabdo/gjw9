import './PromoList.css'

function PromoList({ promos, selectedPromo, onSelectPromo, promoDetails }) {
  return (
    <div className="promo-list-container">
      <div className="promo-grid">
        {promos.map(promo => (
          <div
            key={promo.year}
            className={`promo-card ${selectedPromo === promo.year ? 'selected' : ''}`}
            onClick={() => onSelectPromo(promo.year)}
          >
            <h4>Promo {promo.year}</h4>
            <div className="promo-stats">
              <span>Total: {promo.total}</span>
              <span className="working">💼 {promo.working}</span>
              <span className="unemployed">🔍 {promo.unemployed}</span>
            </div>
          </div>
        ))}
      </div>

      {promoDetails && (
        <div className="promo-details">
          <h3>Détails - Promo {promoDetails.year}</h3>
          <p className="details-count">{promoDetails.count} étudiants</p>
          <div className="students-list">
            {promoDetails.students.map((student, index) => (
              <div key={index} className="student-item">
                <div className="student-name">{student.name}</div>
                <div className="student-info">
                  {student.isWorking ? (
                    <>
                      <span className="status working">💼 {student.job_title || 'En poste'}</span>
                      <span className="company">{student.currentCompany || student.company}</span>
                    </>
                  ) : student.isUnemployed ? (
                    <span className="status unemployed">🔍 En recherche</span>
                  ) : (
                    <span className="status unknown">❓ Statut inconnu</span>
                  )}
                </div>
                <a 
                  href={student.linkedin_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="linkedin-link"
                >
                  LinkedIn →
                </a>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default PromoList

