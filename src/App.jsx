import { useState, useEffect } from 'react'
import './App.css'

// URL tvého API na Renderu
const API_URL = 'https://items-api-1-072f.onrender.com'

function App() {
  // --- Stav ---
  const [items, setItems] = useState([])       // seznam itemů
  const [loading, setLoading] = useState(true)  // načítání
  const [error, setError] = useState(null)      // chyba

  // Formulář pro nový item
  const [newName, setNewName] = useState('')
  const [newType, setNewType] = useState('zbraň')
  const [newPower, setNewPower] = useState(10)

  // --- Načtení itemů z API ---
  const fetchItems = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`${API_URL}/items`)
      if (!res.ok) throw new Error('Chyba při načítání')
      const data = await res.json()
      setItems(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Načti itemy při prvním zobrazení
  useEffect(() => {
    fetchItems()
  }, [])

  // --- Přidání nového itemu ---
  const handleAdd = async (e) => {
    e.preventDefault()
    if (!newName.trim()) return

    try {
      const res = await fetch(`${API_URL}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          type: newType,
          power: Number(newPower),
        }),
      })
      if (!res.ok) throw new Error('Chyba při přidávání')
      setNewName('')
      setNewPower(10)
      fetchItems() // znovu načti seznam
    } catch (err) {
      setError(err.message)
    }
  }

  // --- Smazání itemu ---
  const handleDelete = async (id) => {
    try {
      const res = await fetch(`${API_URL}/items/${id}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error('Chyba při mazání')
      fetchItems()
    } catch (err) {
      setError(err.message)
    }
  }

  // --- Emoji podle typu ---
  const typeEmoji = (type) => {
    const map = { 'zbraň': '⚔️', 'brnění': '🛡️', 'lektvar': '🧪', 'doplněk': '💍' }
    return map[type] || '📦'
  }

  // --- Power bar barva ---
  const powerColor = (power) => {
    if (power >= 50) return '#ef4444'
    if (power >= 30) return '#f59e0b'
    return '#4ade80'
  }

  return (
    <div className="app">
      <h1 className="title">⚔️ Inventář Itemů</h1>
      <p className="subtitle">
        Data z API: <code>{API_URL}/items</code>
      </p>

      {/* Chybová hláška */}
      {error && (
        <div className="error">
          ❌ {error}
          <button onClick={fetchItems}>Zkusit znovu</button>
        </div>
      )}

      {/* Formulář pro přidání */}
      <form className="add-form" onSubmit={handleAdd}>
        <input
          type="text"
          placeholder="Název itemu..."
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          maxLength={100}
        />
        <select value={newType} onChange={(e) => setNewType(e.target.value)}>
          <option value="zbraň">⚔️ Zbraň</option>
          <option value="brnění">🛡️ Brnění</option>
          <option value="lektvar">🧪 Lektvar</option>
          <option value="doplněk">💍 Doplněk</option>
        </select>
        <label className="power-label">
          Síla: <strong>{newPower}</strong>
          <input
            type="range"
            min="1"
            max="100"
            value={newPower}
            onChange={(e) => setNewPower(e.target.value)}
          />
        </label>
        <button type="submit" className="btn-add">+ Přidat</button>
      </form>

      {/* Loading */}
      {loading && <div className="loading">⏳ Načítám itemy z API...</div>}

      {/* Seznam itemů */}
      {!loading && items.length === 0 && (
        <div className="empty">Žádné itemy. Přidej první!</div>
      )}

      <div className="items-grid">
        {items.map((item) => (
          <div key={item.id} className="item-card">
            <div className="item-header">
              <span className="item-emoji">{typeEmoji(item.type)}</span>
              <span className="item-name">{item.name}</span>
              <button
                className="btn-delete"
                onClick={() => handleDelete(item.id)}
                title="Smazat"
              >
                🗑️
              </button>
            </div>
            <div className="item-type">{item.type}</div>
            <div className="item-power">
              <div className="power-bar">
                <div
                  className="power-fill"
                  style={{
                    width: `${Math.min(item.power, 100)}%`,
                    background: powerColor(item.power),
                  }}
                />
              </div>
              <span className="power-value">{item.power}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="footer">
        <button className="btn-refresh" onClick={fetchItems}>
          🔄 Obnovit data z API
        </button>
        <span className="item-count">{items.length} itemů</span>
      </div>
    </div>
  )
}

export default App
