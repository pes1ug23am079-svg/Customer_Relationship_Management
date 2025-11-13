"use client"

import React, { useEffect, useState } from 'react'
import { useTheme } from '../theme/ThemeContext'
import { fetchTickets, createTicket, updateTicket, deleteTicket } from '../services/tickets'
import { fetchEmployees } from '../services/employees'

export default function SupportTickets() {
  const { theme } = useTheme()
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [editing, setEditing] = useState(null)
  const [formError, setFormError] = useState('')
  const [shake, setShake] = useState(false)
  const [assigningTicket, setAssigningTicket] = useState(null)
  const [assigningEmployee, setAssigningEmployee] = useState('')
  const [employees, setEmployees] = useState([])

  // Load employees from backend on component mount
  useEffect(() => {
    const loadEmployees = async () => {
      try {
        const res = await fetchEmployees()
        console.log('Employees API response:', res)
        
        // Handle different response structures
        const empList = res.data || res || []
        setEmployees(empList)
        console.log('Loaded employees:', empList)
      } catch (err) {
        console.error('Failed to load employees:', err)
        // Fallback to hardcoded employees
        const fallbackEmployees = [
          { id: 'emp_john', name: 'John Smith' },
          { id: 'emp_priya', name: 'Priya Patel' },
          { id: 'emp_rahul', name: 'Rahul Verma' }
        ]
        setEmployees(fallbackEmployees)
        console.log('Using fallback employees:', fallbackEmployees)
      }
    }
    loadEmployees()
  }, [])

  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    description: '',
    priority: 'low',
    status: 'new',
  })

  // Helper to sort tickets by priority (high > medium > low) and by createdAt (older first) when priorities equal
  const sortTickets = (list) => {
    if (!Array.isArray(list)) return []
    const priorityMap = { high: 3, medium: 2, low: 1 }
    return [...list].sort((a, b) => {
      const pa = priorityMap[(a && a.priority) || 'low'] || 0
      const pb = priorityMap[(b && b.priority) || 'low'] || 0
      if (pa !== pb) return pb - pa // higher priority first

      // If same priority, place the one created earlier first
      const ta = a && a.createdAt ? new Date(a.createdAt).getTime() : 0
      const tb = b && b.createdAt ? new Date(b.createdAt).getTime() : 0
      return ta - tb
    })
  }

  const load = async () => {
    setLoading(true)
    try {
  const res = await fetchTickets()
  // support both shapes: fetchTickets may return the axios response or the .data payload
  const list = (res && res.data) || res || []
  setTickets(sortTickets(list))
    } catch (err) {
      console.error('load tickets', err)
      setError('Failed to load tickets')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((s) => ({ ...s, [name]: value }))
    setFormError('')
  }

  const validateForm = () => {
    if (!form.name.trim()) return 'Name is required'
    if (!form.email.trim()) return 'Email is required'
    if (!form.subject.trim()) return 'Subject is required'
    if (!form.description.trim()) return 'Description is required'
    if (!['low', 'medium', 'high'].includes(form.priority)) return 'Priority is required'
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
        const updated = await updateTicket(editing._id, form)
        setTickets((prev) => sortTickets(prev.map((t) => (t._id === updated._id ? updated : t))))
      } else {
        // ensure status is new on create unless explicitly changed
        const toCreate = { ...form, status: form.status || 'new' }
        const created = await createTicket(toCreate)
        setTickets((prev) => sortTickets([created, ...prev]))
      }
      setForm({ name: '', email: '', subject: '', description: '', priority: 'low', status: 'new' })
      setEditing(null)
      setFormError('')
    } catch (err) {
      console.error('submit ticket', err)
      setFormError('Failed to save ticket')
    }
  }

  const handleEdit = (t) => {
    setEditing(t)
    setForm({
      name: t.name || '',
      email: t.email || '',
      subject: t.subject || '',
      description: t.description || '',
      priority: t.priority || 'low',
      status: t.status || 'new',
    })
    setFormError('')
  }

  const handleDelete = async (t) => {
    if (!confirm(`Delete ticket ${t.subject || t._id}?`)) return
    try {
      await deleteTicket(t._id)
      setTickets((prev) => sortTickets(prev.filter((p) => p._id !== t._id)))
    } catch (err) {
      console.error('delete ticket', err)
      alert('Failed to delete ticket')
    }
  }

  const handleAssignEmployee = async () => {
    console.log('handleAssignEmployee called')
    console.log('assigningTicket:', assigningTicket)
    console.log('assigningEmployee:', assigningEmployee)
    console.log('employees list:', employees)
    
    if (!assigningTicket || !assigningEmployee) {
      alert('Please select an employee')
      return
    }

    try {
      const employee = employees.find((e) => e.id === assigningEmployee)
      console.log('Found employee:', employee)
      
      if (!employee) {
        alert('Employee not found')
        return
      }

      console.log('Assigning ticket', assigningTicket._id, 'to', employee.name)
      
      const response = await updateTicket(assigningTicket._id, {
        assignedTo: employee.name
      })
      
      console.log('Updated ticket response:', response)
      
      // Update the tickets list with the new ticket data
      if (response && response._id) {
        setTickets((prev) =>
          sortTickets(
            prev.map((t) =>
              t._id === response._id
                ? { ...t, assignedTo: response.assignedTo || employee.name }
                : t
            )
          )
        )
      }
      
      // Close modal and reset
      setAssigningTicket(null)
      setAssigningEmployee('')
      
      // Show success message
      console.log('Ticket assigned successfully')
    } catch (err) {
      console.error('assign ticket error:', err)
      alert('Failed to assign ticket: ' + (err.message || 'Unknown error'))
    }
  }

  // Theme-driven UI utilities (copied from NewLeads style patterns)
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

  const shakeStyle = shake
    ? { animation: 'shake 0.3s linear' }
    : {}

  const formatDate = (d) => {
    if (!d) return ''
    try {
      return new Date(d).toLocaleString()
    } catch (e) {
      return ''
    }
  }

  return (
    <div style={{ padding: theme.spacing.lg, maxWidth: 900, margin: '0 auto', textAlign: 'left', color: theme.colors.text }}>
      <style>
        {`@keyframes shake { 0%{transform:translateX(0)}25%{transform:translateX(-4px)}50%{transform:translateX(4px)}75%{transform:translateX(-4px)}100%{transform:translateX(0)} }`}
      </style>

      {/* Assignment Modal */}
      {assigningTicket && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0, 0, 0, 0.6)',
          backdropFilter: theme.glassCard?.backdropFilter || 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: theme.glassCard?.background || theme.colors.surface,
            border: theme.glassCard?.border || `1px solid ${theme.colors.border}`,
            backdropFilter: theme.glassCard?.backdropFilter || 'none',
            borderRadius: theme.radii.large,
            padding: `${theme.spacing.xl}px ${theme.spacing.lg}px`,
            maxWidth: 450,
            boxShadow: theme.shadows.float,
            fontFamily: theme.typography.fontFamily
          }}>
            {/* Modal Header */}
            <div style={{ 
              fontSize: theme.typography.fontSizes.lg, 
              fontWeight: 700, 
              marginBottom: theme.spacing.lg, 
              color: theme.colors.primary
            }}>
              Assign Employee
            </div>
            
            {/* Ticket Info */}
            <div style={{ 
              marginBottom: theme.spacing.lg, 
              padding: theme.spacing.md,
              background: theme.colors.surface,
              borderRadius: theme.radii.medium,
              border: `1px solid ${theme.colors.border}`
            }}>
              <div style={{ 
                fontSize: theme.typography.fontSizes.xs, 
                color: theme.colors.subtleText,
                marginBottom: theme.spacing.xs
              }}>
                TICKET
              </div>
              <div style={{ 
                fontSize: theme.typography.fontSizes.md, 
                fontWeight: 600,
                color: theme.colors.text
              }}>
                {assigningTicket.subject}
              </div>
            </div>
            
            {/* Employee Dropdown */}
            <div style={{ marginBottom: theme.spacing.lg }}>
              <label style={{
                display: 'block',
                fontSize: theme.typography.fontSizes.sm,
                color: theme.colors.subtleText,
                marginBottom: theme.spacing.sm,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Select Employee
              </label>
              <select
                value={assigningEmployee}
                onChange={(e) => {
                  console.log('Employee selected:', e.target.value)
                  setAssigningEmployee(e.target.value)
                }}
                style={{
                  ...inputStyle,
                  width: '100%',
                  fontFamily: theme.typography.fontFamily,
                  fontSize: theme.typography.fontSizes.md,
                  appearance: 'none',
                  WebkitAppearance: 'none',
                  MozAppearance: 'none',
                  backgroundImage: 'none'
                }}
              >
                <option value="" style={{ color: theme.colors.subtleText }}>Select an employee...</option>
                {employees && employees.length > 0 ? (
                  employees.map((emp) => {
                    console.log('Rendering employee option:', emp)
                    return (
                      <option key={emp.id} value={emp.id} style={{ color: theme.colors.text }}>
                        {emp.name}
                      </option>
                    )
                  })
                ) : (
                  <option disabled style={{ color: theme.colors.subtleText }}>No employees available</option>
                )}
              </select>
            </div>

            {/* Button Group */}
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: theme.spacing.md
            }}>
              <button
                onClick={handleAssignEmployee}
                style={{ 
                  ...button, 
                  background: theme.colors.primary,
                  color: theme.colors.surface,
                  fontFamily: theme.typography.fontFamily,
                  fontSize: theme.typography.fontSizes.sm,
                  fontWeight: 700,
                  padding: `${theme.spacing.md}px ${theme.spacing.lg}px`,
                  border: 'none',
                  cursor: 'pointer',
                  borderRadius: theme.radii.medium,
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.opacity = '0.9'
                  e.target.style.transform = 'translateY(-1px)'
                }}
                onMouseLeave={(e) => {
                  e.target.style.opacity = '1'
                  e.target.style.transform = 'translateY(0)'
                }}
              >
                ✓ Assign
              </button>
              <button
                onClick={() => {
                  setAssigningTicket(null)
                  setAssigningEmployee('')
                }}
                style={{ 
                  ...button, 
                  background: theme.colors.subtleText,
                  color: theme.colors.surface,
                  fontFamily: theme.typography.fontFamily,
                  fontSize: theme.typography.fontSizes.sm,
                  fontWeight: 700,
                  padding: `${theme.spacing.md}px ${theme.spacing.lg}px`,
                  border: 'none',
                  cursor: 'pointer',
                  borderRadius: theme.radii.medium,
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={(e) => {
                  e.target.style.opacity = '0.9'
                  e.target.style.transform = 'translateY(-1px)'
                }}
                onMouseLeave={(e) => {
                  e.target.style.opacity = '1'
                  e.target.style.transform = 'translateY(0)'
                }}
              >
                ✕ Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <h2 style={{ marginTop: 0, fontSize: theme.typography.fontSizes.xl, fontWeight: 700, color: theme.colors.primary, textAlign: 'center' }}>
        Support Tickets
      </h2>
      <p style={{ color: theme.colors.subtleText, marginTop: -8, textAlign: 'center' }}>
        Create and manage support tickets. Fields marked * are required.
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

        <input name="subject" placeholder="Subject *" value={form.subject} onChange={handleChange} style={inputStyle} />

        <div style={{ ...inputStyle, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ fontSize: theme.typography.fontSizes.sm, color: theme.colors.subtleText }}>Priority:</div>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <input type="radio" name="priority" value="low" checked={form.priority === 'low'} onChange={handleChange} /> Low
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <input type="radio" name="priority" value="medium" checked={form.priority === 'medium'} onChange={handleChange} /> Medium
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <input type="radio" name="priority" value="high" checked={form.priority === 'high'} onChange={handleChange} /> High
          </label>
        </div>

        <select name="status" value={form.status} onChange={handleChange} style={inputStyle}>
          <option value="new">New</option>
          <option value="in-progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="escalated">Escalated</option>
        </select>

        <textarea
          name="description"
          placeholder="Description *"
          value={form.description}
          onChange={handleChange}
          style={{
            ...inputStyle,
            gridColumn: '1 / -1',
            minHeight: 110
          }}
        />

        {formError && (
          <div style={{ color: theme.colors.danger, fontWeight: 600, gridColumn: '1 / -1' }}>
            {formError}
          </div>
        )}

        <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 10 }}>
          <button type="submit" style={{ ...button, ...shakeStyle }}>
            {editing ? 'Update Ticket' : 'Create Ticket'}
          </button>

          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null)
                setForm({ name: '', email: '', subject: '', description: '', priority: 'low', status: 'new' })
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
        {tickets.length === 0 && !loading ? (
          <div style={{ color: theme.colors.subtleText, padding: theme.spacing.lg }}>No tickets yet.</div>
        ) : (
          <div style={{ display: 'grid', gap: 14 }}>
            {tickets.map((t) => (
              <div key={t._id} style={{ ...card, padding: theme.spacing.md }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm }}>
                      <div style={{ fontWeight: 700, fontSize: theme.typography.fontSizes.lg }}>{t.subject}</div>
                      {t.isCustomerCreated && (
                        <span style={{ 
                          fontSize: theme.typography.fontSizes.xs,
                          background: theme.colors.primary,
                          color: theme.colors.surface,
                          padding: '2px 6px',
                          borderRadius: theme.radii.small,
                          fontWeight: 600
                        }}>
                          CUSTOMER
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: theme.typography.fontSizes.sm, color: theme.colors.subtleText, marginTop: 2 }}>
                      {t.name || ''} • {t.email || ''}
                    </div>
                  </div>
                  <div>
                    <button
                      onClick={() => handleEdit(t)}
                      style={{ ...button, padding: '6px 10px', marginRight: 8 }}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => {
                        setAssigningTicket(t)
                        setAssigningEmployee('')
                      }}
                      style={{ ...button, padding: '6px 10px', marginRight: 8, background: theme.colors.primary }}
                    >
                      Assign
                    </button>
                    <button
                      onClick={() => handleDelete(t)}
                      style={{ ...button, padding: '6px 10px', background: theme.colors.danger }}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {t.description && <div style={{ marginTop: theme.spacing.sm, color: theme.colors.text }}>{t.description}</div>}

                <div style={{ marginTop: theme.spacing.md, padding: `${theme.spacing.sm} ${theme.spacing.md}`, background: theme.glassCard?.background || theme.colors.surface, borderRadius: theme.radii.medium, border: `1px solid ${theme.colors.border}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: theme.spacing.sm, transition: 'all 0.2s ease' }}>
                  <div>
                    <div style={{ fontSize: theme.typography.fontSizes.xs, color: theme.colors.subtleText, marginBottom: 2, textTransform: 'uppercase', letterSpacing: 0.5 }}>Assigned Employee</div>
                    <div style={{ fontSize: theme.typography.fontSizes.md, fontWeight: 600, color: t.assignedTo && t.assignedTo !== 'Unassigned' ? theme.colors.primary : theme.colors.subtleText }}>
                      {t.assignedTo || 'Unassigned'}
                    </div>
                  </div>
                  {t.assignedTo && t.assignedTo !== 'Unassigned' && (
                    <div style={{ fontSize: '1.4em', opacity: 0.7 }}>✓</div>
                  )}
                </div>

                <div style={{ marginTop: theme.spacing.sm, fontSize: theme.typography.fontSizes.sm, color: theme.colors.subtleText }}>
                  Ticket ID: {t._id} • Priority: {t.priority} • Status: {t.status}
                  {t.customerId && <span> • Customer ID: {t.customerId}</span>}
                </div>

                <div style={{ marginTop: 6, fontSize: theme.typography.fontSizes.xs || 12, color: theme.colors.subtleText }}>
                  Created: {formatDate(t.createdAt)}{t.updatedAt && t.updatedAt !== t.createdAt ? ` • Last updated: ${formatDate(t.updatedAt)}` : ''}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
