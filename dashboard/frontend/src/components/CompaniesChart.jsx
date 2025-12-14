import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

function CompaniesChart({ companies }) {
  if (!companies || companies.length === 0) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Aucune entreprise disponible</div>
  }

  const data = companies.slice(0, 10).map(company => ({
    name: company.name && company.name.length > 20 ? company.name.substring(0, 20) + '...' : (company.name || 'N/A'),
    Étudiants: company.count || 0
  }))

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} layout="vertical">
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis type="number" />
        <YAxis dataKey="name" type="category" width={150} />
        <Tooltip />
        <Bar dataKey="Étudiants" fill="#4facfe" />
      </BarChart>
    </ResponsiveContainer>
  )
}

export default CompaniesChart

