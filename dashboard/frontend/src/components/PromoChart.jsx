import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

function PromoChart({ promos }) {
  if (!promos || promos.length === 0) {
    return <div style={{ padding: '2rem', textAlign: 'center' }}>Aucune donnée de promo disponible</div>
  }

  const data = promos.map(promo => ({
    name: `Promo ${promo.year}`,
    Total: promo.total || 0,
    'En Poste': promo.working || 0,
    'En Recherche': promo.unemployed || 0
  }))

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="Total" fill="#667eea" />
        <Bar dataKey="En Poste" fill="#38ef7d" />
        <Bar dataKey="En Recherche" fill="#f5576c" />
      </BarChart>
    </ResponsiveContainer>
  )
}

export default PromoChart

