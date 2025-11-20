import React, { useEffect, useState } from 'react'
import axios from 'axios'
import Login from './Login'

const DEFAULT_API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('rms_token') || null)
  const [hotels, setHotels] = useState([])
  const [selectedHotel, setSelectedHotel] = useState(null)
  const [latestPrices, setLatestPrices] = useState([])
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [query, setQuery] = useState('')
  const apiBase = DEFAULT_API_BASE

  useEffect(() => { if (token) fetchOverview() }, [apiBase, token])

  function onLogin(newToken) {
    localStorage.setItem('rms_token', newToken)
    setToken(newToken)
  }
  function onLogout() {
    localStorage.removeItem('rms_token')
    setToken(null)
    setHotels([]); setLatestPrices([]); setHistory([]); setSelectedHotel(null)
  }

  async function fetchOverview() {
    setLoading(true); setError(null)
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {}
      const [hRes, pRes] = await Promise.all([
        axios.get(`${apiBase}/hotels`, { headers }).then(r => r.data).catch(() => []),
        axios.get(`${apiBase}/prices/latest`, { headers }).then(r => r.data).catch(() => [])
      ])
      setHotels(Array.isArray(hRes) ? hRes : [])
      setLatestPrices(Array.isArray(pRes) ? pRes : [])
    } catch (err) { setError(err.message || String(err)) } finally { setLoading(false) }
  }

  async function fetchHistory(hotelId) {
    setLoading(true); setError(null)
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {}
      const res = await axios.get(`${apiBase}/prices/history`, { headers, params: { hotel_id: hotelId } })
      setHistory(Array.isArray(res.data) ? res.data : [])
    } catch (err) { setError(err.message || String(err)) } finally { setLoading(false) }
  }

  function onSelectHotel(h) {
    setSelectedHotel(h)
    const id = h.id || h.hotel_id || h._id
    if (id) fetchHistory(id)
  }

  const filteredHotels = hotels.filter(h => `${h.name || h.hotel_name || ''}`.toLowerCase().includes(query.toLowerCase()))

  if (!token) return <Login onLogin={onLogin} apiBase={apiBase} />

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <header className="mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">RMS — Painel</h1>
              <p className="text-sm text-gray-600">API: <code className="bg-gray-100 px-1 rounded">{apiBase}</code></p>
            </div>
            <div>
              <button className="px-3 py-1 border rounded mr-2" onClick={onLogout}>Logout</button>
            </div>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="col-span-1 bg-white rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">Hotéis</h2>
              <div>
                <button className="px-3 py-1 text-sm rounded-xl border" onClick={fetchOverview}>Atualizar</button>
              </div>
            </div>

            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Pesquisar hotel..." className="w-full mb-3 p-2 border rounded" />

            {loading && <div className="text-sm text-gray-500 mb-2">A carregar...</div>}
            {error && <div className="text-sm text-red-600 mb-2">Erro: {error}</div>}

            <div className="space-y-2 max-h-96 overflow-auto">
              {filteredHotels.length === 0 && <div className="text-sm text-gray-500">Nenhum hotel encontrado.</div>}
              {filteredHotels.map(h => (
                <div key={h.id || h.hotel_id || h._id} className={`p-3 rounded-lg border cursor-pointer ${selectedHotel && (selectedHotel.id || selectedHotel.hotel_id) === (h.id || h.hotel_id) ? 'bg-sky-50 border-sky-200' : 'bg-white'}`} onClick={() => onSelectHotel(h)}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{h.name || h.hotel_name || '—'}</div>
                      <div className="text-xs text-gray-500">ID: {h.id || h.hotel_id || h._id}</div>
                    </div>
                    <div className="text-sm text-gray-700">{latestPrices.find(p => (p.hotel_id || p.hotelId || p.hotel) === (h.id || h.hotel_id || h._id))?.price || '—'} €</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="col-span-1 lg:col-span-2 bg-white rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">Detalhes / Histórico</h2>
              <div className="text-sm text-gray-500">Última atualização: {new Date().toLocaleString()}</div>
            </div>

            {!selectedHotel && <div className="text-sm text-gray-500">Selecione um hotel à esquerda para ver detalhes.</div>}

            {selectedHotel && (
              <div>
                <div className="mb-4">
                  <h3 className="font-semibold">{selectedHotel.name || selectedHotel.hotel_name}</h3>
                  <div className="text-xs text-gray-500">ID: {selectedHotel.id || selectedHotel.hotel_id || selectedHotel._id}</div>
                </div>

                <HistoryTable data={history} />
              </div>
            )}

            <div className="mt-6">
              <h3 className="font-semibold mb-2">Preços recentes (amostra)</h3>
              <div className="overflow-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="text-left text-gray-600">
                      <th className="pr-4">Hotel</th>
                      <th className="pr-4">Data</th>
                      <th className="pr-4">Canal</th>
                      <th className="pr-4">Preço</th>
                    </tr>
                  </thead>
                  <tbody>
                    {latestPrices.slice(0, 50).map((p, i) => (
                      <tr key={i} className="border-t">
                        <td className="py-2">{p.hotel_name || p.hotel || p.hotel_id || '—'}</td>
                        <td className="py-2">{p.date || p.checkin_date || '—'}</td>
                        <td className="py-2">{p.channel || p.source || '—'}</td>
                        <td className="py-2">{p.price ? `${p.price} €` : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-6 text-xs text-gray-500">Ajusta VITE_API_BASE para apontar para a tua API.</div>
          </section>
        </main>

        <footer className="mt-6 text-sm text-gray-500">Frontend com autenticação básica — pede filtros, export ou gráficos.</footer>
      </div>
    </div>
  )
}

function HistoryTable({ data }) {
  if (!data || data.length === 0) return <div className="text-sm text-gray-500">Sem histórico disponível.</div>

  return (
    <div className="overflow-auto border rounded">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2 text-left">Data</th>
            <th className="p-2 text-left">Canal</th>
            <th className="p-2 text-left">Preço</th>
            <th className="p-2 text-left">Observações</th>
          </tr>
        </thead>
        <tbody>
          {data.map((r, i) => (
            <tr key={i} className="border-t">
              <td className="p-2">{r.date || r.scrape_date || '—'}</td>
              <td className="p-2">{r.source || r.channel || '—'}</td>
              <td className="p-2">{r.price ? `${r.price} €` : '—'}</td>
              <td className="p-2">{r.note || r.note_text || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
