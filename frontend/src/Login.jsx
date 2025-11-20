import React, { useState } from 'react'
import axios from 'axios'

export default function Login({ onLogin, apiBase }) {
  const [user, setUser] = useState('')
  const [pass, setPass] = useState('')
  const [err, setErr] = useState(null)
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setLoading(true); setErr(null)
    try {
      const res = await axios.post(`${apiBase}/auth/token`, { username: user, password: pass })
      if (res.data && res.data.access_token) {
        onLogin(res.data.access_token)
      } else {
        setErr('Resposta inválida do servidor')
      }
    } catch (error) {
      setErr(error.response?.data?.detail || error.message || 'Erro ao autenticar')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="max-w-md w-full bg-white p-6 rounded shadow">
        <h2 className="text-xl font-semibold mb-4">Login RMS</h2>
        {err && <div className="text-sm text-red-600 mb-2">{err}</div>}
        <form onSubmit={submit}>
          <label className="block text-sm">Utilizador</label>
          <input value={user} onChange={e => setUser(e.target.value)} className="w-full p-2 border rounded mb-3" />
          <label className="block text-sm">Password</label>
          <input type="password" value={pass} onChange={e => setPass(e.target.value)} className="w-full p-2 border rounded mb-3" />
          <button className="w-full p-2 bg-sky-600 text-white rounded">{loading ? 'A autenticar...' : 'Entrar'}</button>
        </form>
        <div className="text-xs text-gray-500 mt-3">Credenciais de exemplo: admin / secret123 (ver backend_example).</div>
      </div>
    </div>
  )
}
