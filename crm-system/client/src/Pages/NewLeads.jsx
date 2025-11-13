'use client'

import React, { useEffect, useState } from 'react'
import {
  fetchLeads,
  createLead,
  updateLead,
  deleteLead,
  convertLeadToOpportunity,
} from '../services/leads'
import LeadManagementController from '../services/LeadManagementController'
import { useTheme } from '../theme/ThemeContext'

export default function NewLeads() {
  const { theme } = useTheme()
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [editing, setEditing] = useState(null)
  const [reps, setReps] = useState([])
  const [formError, setFormError] = useState('')
  const [shake, setShake] = useState(false)
  // lastCreatedId was used to show controls only for the latest lead.
  // We now always show assign/convert controls for every lead.
  const [lastCreatedId, setLastCreatedId] = useState(null)

  const [form, setForm] = useState({
    name: '',
    email: '',
    source: '',
    notes: '',
    potentialRevenue: ''
  })

  const load = async () => {
    setLoading(true)
    try {
      const res = await fetchLeads()
      setLeads(res.data || [])
    } catch (err) {
      console.error('load leads', err)
      setError('Failed to load leads')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    setReps(LeadManagementController.getReps())
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((s) => ({ ...s, [name]: value }))
    setFormError('')
  }

  const validateForm = () => {
    if (!form.name.trim()) return 'Name is required'
    if (!form.email.trim()) return 'Email is required'
    if (!form.source.trim()) return 'Source is required'
    if (!form.notes.trim()) return 'Notes are required'
    if (form.potentialRevenue && isNaN(Number(form.potentialRevenue))) return 'Potential revenue must be a number'
    return ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const err = validateForm()
    if (err) {
      setFormError(err)
      setShake(true)
      setTimeout(() => setShake(false), 400)
      return
    }

    try {
      if (editing) {
        const updated = await updateLead(editing._id, form)
        setLeads((prev) => prev.map((l) => (l._id === updated._id ? updated : l)))
      } else {
  // sanitize potentialRevenue before sending
  const payload = { ...form }
  if (payload.potentialRevenue !== undefined && payload.potentialRevenue !== '') {
    payload.potentialRevenue = Number(payload.potentialRevenue)
  } else {
    delete payload.potentialRevenue
  }

  const created = await createLead(payload)
  setLeads((prev) => [created, ...prev])
  // keep for potential future highlighting (no longer used to gate controls)
  setLastCreatedId(created._id)
      }
  setForm({ name: '', email: '', source: '', notes: '', potentialRevenue: '' })
      setEditing(null)
      setFormError('')
    } catch (err) {
      console.error('submit lead', err)
      setFormError('Failed to save lead')
    }
  }

  const handleEdit = (l) => {
    setEditing(l)
    setForm({
      name: l.name || '',
      email: l.email || '',
      source: l.source || '',
      notes: l.notes || ''
    })
    setFormError('')
  }

  const handleDelete = async (l) => {
    if (!confirm(`Delete lead ${l.name}?`)) return
    try {
      await deleteLead(l._id)
      setLeads((prev) => prev.filter((p) => p._id !== l._id))
    } catch (err) {
      console.error('delete lead', err)
      alert('Failed to delete lead')
    }
  }

  const assign = async (leadId, repId) => {
    try {
      const rep = LeadManagementController.getReps().find((r) => r.id === repId) || null
      const payload = {
        assignedTo: repId || undefined,
        assignedToName: rep ? rep.name : undefined,
      }

      const updated = await updateLead(leadId, payload)
      setLeads((prev) => prev.map((p) => (p._id === updated._id ? updated : p)))

      // keep a local fallback so UI works offline
      LeadManagementController.assignLead(leadId, repId)
    } catch (err) {
      console.error('assign lead', err)
      alert('Failed to assign lead')
    }
  }

  const handleConvert = async (lead) => {
    // Only allow convert if assigned (either server-side or local assignment)
    const assigned = lead.assignedTo || LeadManagementController.getAssignment(lead._id)
    if (!assigned) {
      alert('Assign the lead to a sales rep before converting to an opportunity.')
      return
    }

    const confirmed = window.confirm(
      `Convert \"${lead.name}\" to an opportunity?\\n\\n` +
        `This will create a new opportunity in the sales pipeline.`
    )

    if (!confirmed) return

    try {
      // pass potential revenue (if present) to conversion so opportunity value is set
  const payload = { issue: `Opportunity for ${lead.name}`, history: [] }
  // always include value if the field exists on the lead (allow 0)
  if (typeof lead.potentialRevenue !== 'undefined') payload.value = Number(lead.potentialRevenue) || 0
      await convertLeadToOpportunity(lead._id, payload)

      alert(`✓ Successfully converted!\\n\\n\"${lead.name}\" is now an opportunity in your sales pipeline.`)

      // reload leads to reflect conversion state
      await load()
      setLastCreatedId(null)
    } catch (err) {
      console.error('convert lead error:', err)
      const errorMsg = err.response?.data?.error || 'Failed to convert lead'
      alert(`Failed to convert lead: ${errorMsg}`)
    }
  }

  // Theme-driven UI utilities
  const card = {
    padding: theme.spacing.lg,
    borderRadius: theme.radii.large,
    background: theme.glassCard?.background || theme.colors.surface,
    backdropFilter: theme.glassCard?.backdropFilter || 'none',
    border: theme.glassCard?.border || `1px solid ${theme.colors.border}`,
    boxShadow: theme.shadows.card
  }

  const inputStyle = {
    padding: theme.spacing.md,
    borderRadius: theme.radii.medium,
    border: `1px solid ${theme.colors.border}`,
    background: theme.colors.surface,
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text
  }

  const button = {
    padding: `${theme.spacing.sm}px ${theme.spacing.lg}px`,
    borderRadius: theme.radii.medium,
    border: 'none',
    cursor: 'pointer',
    fontWeight: 700,
    background: theme.button.background,
    color: theme.button.color,
    transition: '0.2s'
  }

  // Shake animation
  const shakeStyle = shake
    ? { animation: 'shake 0.3s linear' }
    : {}

  return (
  <div style={{ padding: theme.spacing.lg, maxWidth: 900, margin: '0 auto', textAlign: 'left', color: theme.colors.text }}>
      <style>
        {`
        @keyframes shake {
          0% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          50% { transform: translateX(4px); }
          75% { transform: translateX(-4px); }
          100% { transform: translateX(0); }
        }
        `}
      </style>

      <h2 style={{ marginTop: 0, fontSize: theme.typography.fontSizes.xl, fontWeight: 700, color: theme.colors.primary, textAlign: 'center' }}>
        New Leads
      </h2>
      <p style={{ color: theme.colors.subtleText, marginTop: -8, textAlign: 'center' }}>
        Add and manage incoming leads with a cleaner, brighter layout.
      </p>

      <form
        onSubmit={handleSubmit}
        style={{
          ...card,
          margin: `${theme.spacing.lg}px 0`,
          display: 'grid',
          gap: theme.spacing.md,
          gridTemplateColumns: '1fr 1fr'
        }}
      >
        <input name="name" placeholder="Name *" value={form.name} onChange={handleChange} style={inputStyle} />
        <input name="email" placeholder="Email *" value={form.email} onChange={handleChange} style={inputStyle} />
  <input name="source" placeholder="Source *" value={form.source} onChange={handleChange} style={{ ...inputStyle, gridColumn: '1 / -1' }} />
        {/* stages removed - status is no longer managed here */}

        <textarea
          name="notes"
          placeholder="Notes *"
          value={form.notes}
          onChange={handleChange}
          style={{
            ...inputStyle,
            gridColumn: '1 / -1',
            minHeight: 90
          }}
        />

          <input
            name="potentialRevenue"
            type="number"
            placeholder="Potential Revenue (USD)"
            value={form.potentialRevenue}
            onChange={handleChange}
            style={{ ...inputStyle, gridColumn: '1 / -1' }}
          />

        {formError && (
          <div style={{ color: theme.colors.danger, fontWeight: 600, gridColumn: '1 / -1' }}>
            {formError}
          </div>
        )}

        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10 }}>
          <button type="submit" style={{ ...button, ...shakeStyle }}>
            {editing ? 'Update Lead' : 'Create Lead'}
          </button>

          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null)
                setForm({ name: '', email: '', source: '', status: 'new', notes: '' })
              }}
              style={{ ...button, background: theme.colors.subtleText, color: theme.colors.surface }}
            >
              Cancel
            </button>
          )}

          <button type="button" onClick={load} style={{ ...button, background: theme.colors.primary, color: theme.colors.surface }}>
            Refresh
          </button>
        </div>
      </form>

      {loading && <div>Loading...</div>}
      {error && <div style={{ color: 'red' }}>{error}</div>}

      <div style={{ marginTop: 20 }}>
        {leads.length === 0 && !loading ? (
          <div style={{ color: theme.colors.subtleText, padding: theme.spacing.lg }}>No leads yet.</div>
        ) : (
          <div style={{ display: 'grid', gap: 14 }}>
            {leads.map((l) => (
              <div key={l._id} style={{ ...card, padding: theme.spacing.md }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: theme.typography.fontSizes.lg }}>{l.name}</div>
                    <div style={{ fontSize: theme.typography.fontSizes.sm, color: theme.colors.subtleText, marginTop: 2 }}>
                      {l.email || ''} {l.source ? `• ${l.source}` : ''}
                    </div>
                  </div>
                  <div>
                    <button
                      onClick={() => handleEdit(l)}
                      style={{ ...button, padding: '6px 10px', marginRight: 8 }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(l)}
                      style={{ ...button, padding: '6px 10px', background: theme.colors.danger }}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {l.notes && <div style={{ marginTop: theme.spacing.sm, color: theme.colors.text }}>{l.notes}</div>}

                {/* Always show assign + convert controls. After conversion, keep them visible. */}
                <div style={{ marginTop: theme.spacing.sm, display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'flex-start' }}>
                  <select
                    value={l.assignedTo || LeadManagementController.getAssignment(l._id) || ''}
                    onChange={(e) => assign(l._id, e.target.value)}
                    disabled={!!l.converted}
                    style={{
                      padding: theme.spacing.sm,
                      borderRadius: theme.radii.medium,
                      border: `1px solid ${theme.colors.border}`,
                      background: theme.colors.surface,
                      width: 180,
                      boxSizing: 'border-box',
                      opacity: l.converted ? 0.7 : 1
                    }}
                    title={l.converted ? 'Converted leads keep their original assignee' : 'Assign to a sales rep'}
                  >
                    <option value="">Unassigned</option>
                    {reps.map((r) => (
                      <option key={r.id} value={r.id}>{r.name}</option>
                    ))}
                  </select>

                  <button
                    onClick={() => handleConvert(l)}
                    disabled={!(l.assignedTo || LeadManagementController.getAssignment(l._id)) || l.converted}
                    style={{
                      padding: `${theme.spacing.sm}px ${theme.spacing.lg}px`,
                      borderRadius: theme.radii.medium,
                      border: 'none',
                      background: !(l.assignedTo || LeadManagementController.getAssignment(l._id)) || l.converted ? '#95a5a6' : '#27ae60',
                      color: '#fff',
                      cursor: 'pointer',
                      minWidth: 160,
                      boxSizing: 'border-box'
                    }}
                  >
                    {l.converted ? 'Converted' : 'Convert'}
                  </button>
                </div>

                {/* stages removed - no status shown */}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
