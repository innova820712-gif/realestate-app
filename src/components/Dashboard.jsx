import { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import PropertyForm from './PropertyForm.jsx'
import PropertyList from './PropertyList.jsx'

export default function Dashboard({ session }) {
  const [signingOut, setSigningOut] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [editingProperty, setEditingProperty] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)

  const handleSignOut = async () => {
    setErrorMessage('')
    setSigningOut(true)
    const { error } = await supabase.auth.signOut()
    if (error) {
      setErrorMessage(error.message)
      setSigningOut(false)
    }
  }

  const handleOpenCreate = () => {
    setEditingProperty(null)
    setFormOpen(true)
  }

  const handleEdit = (property) => {
    setEditingProperty(property)
    setFormOpen(true)
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleCancel = () => {
    setFormOpen(false)
    setEditingProperty(null)
  }

  const handleSaved = () => {
    setReloadKey((key) => key + 1)
    if (editingProperty) {
      setFormOpen(false)
      setEditingProperty(null)
    }
  }

  const email = session?.user?.email ?? '(不明)'

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>ダッシュボード</h1>
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          className="dashboard-signout"
        >
          {signingOut ? 'ログアウト中...' : 'ログアウト'}
        </button>
      </header>

      <section className="dashboard-body">
        <p className="dashboard-welcome">ようこそ、{email}</p>

        <div className="dashboard-toolbar">
          <button
            type="button"
            className="dashboard-add"
            onClick={formOpen && !editingProperty ? handleCancel : handleOpenCreate}
          >
            {formOpen && !editingProperty ? '登録フォームを閉じる' : '+ 新しい物件を登録'}
          </button>
        </div>

        {formOpen && (
          <PropertyForm
            session={session}
            editingProperty={editingProperty}
            onSaved={handleSaved}
            onCancel={handleCancel}
          />
        )}

        <PropertyList reloadKey={reloadKey} onEdit={handleEdit} />

        {errorMessage && <p className="dashboard-error">{errorMessage}</p>}
      </section>
    </div>
  )
}
