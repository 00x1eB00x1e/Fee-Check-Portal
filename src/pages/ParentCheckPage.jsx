import React, { useState } from 'react'
import { useApp, formatCurrency, formatDate } from '../context/AppContext'

const STATUS_LABELS = {
  paid: { label: 'Paid', icon: '✓', cls: 'badge-paid' },
  partial: { label: 'Partially Paid', icon: '◑', cls: 'badge-partial' },
  pending: { label: 'Pending', icon: '!', cls: 'badge-pending' },
}

export default function ParentCheckPage() {
  const { getStudentByPhone } = useApp()
  const [phone, setPhone] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [searched, setSearched] = useState(false)

  function handleCheck(e) {
    e.preventDefault()
    const trimmed = phone.trim()
    if (!trimmed) {
      setError('Please enter your phone number.')
      setResult(null)
      setSearched(false)
      return
    }
    setError('')
    setSearched(true)
    const student = getStudentByPhone(trimmed)
    setResult(student || null)
  }

  const status = result ? STATUS_LABELS[result.status] : null
  const pending = result ? Math.max(result.monthlyFee - result.paidAmount, 0) : 0

  return (
    <div className="parent-page">
      <div className="parent-hero">
        <span className="hero-icon">📋</span>
        <h1 className="hero-title">Check Pending Fees</h1>
        <p className="hero-subtitle">
          Enter your registered phone number to view your child's fee details instantly.
        </p>
      </div>

      <div className="parent-content">
        <div className="check-card">
          <form className="check-form" onSubmit={handleCheck}>
            <div className="form-group">
              <label className="form-label" htmlFor="phone">
                Parent Phone Number
              </label>
              <input
                id="phone"
                type="tel"
                className="form-input form-input-lg"
                placeholder="e.g. 7654321"
                value={phone}
                onChange={e => { setPhone(e.target.value); setError(''); setSearched(false); setResult(null) }}
                autoComplete="tel"
                inputMode="tel"
              />
              {error && <p className="form-error">{error}</p>}
            </div>
            <button type="submit" className="btn btn-primary">
              Check Fees
            </button>
          </form>
        </div>

        {searched && !result && (
          <div className="result-card not-found-card">
            <div className="not-found-inner">
              <span className="not-found-icon">🔍</span>
              <h3>No record found</h3>
              <p>
                We couldn't find any student linked to <strong>{phone}</strong>.
                Please check your number or contact the admin.
              </p>
            </div>
          </div>
        )}

        {result && status && (
          <div className="result-card" key={result.id}>
            <div className="result-header">
              <div className="result-avatar">{result.studentName.charAt(0)}</div>
              <div className="result-header-info">
                <h2 className="result-student-name">{result.studentName}</h2>
                <div className="result-meta">
                  <span>Parent: {result.parentName}</span>
                  <span className="meta-dot">·</span>
                  <span>{result.grade}</span>
                </div>
              </div>
            </div>

            <div className="result-body">
              <div className="fee-grid">
                <div className="fee-row">
                  <span className="fee-label">Monthly Fee</span>
                  <span className="fee-value">{formatCurrency(result.monthlyFee)}</span>
                </div>
                <div className="fee-row">
                  <span className="fee-label">Amount Paid</span>
                  <span className={`fee-value ${result.paidAmount >= result.monthlyFee ? 'fee-success' : ''}`}>
                    {formatCurrency(result.paidAmount)}
                  </span>
                </div>
                <div className="fee-row fee-row-highlight">
                  <span className="fee-label fee-label-bold">Pending Amount</span>
                  <span className={`fee-value fee-value-lg ${pending > 0 ? 'fee-danger' : 'fee-success'}`}>
                    {formatCurrency(pending)}
                  </span>
                </div>
                <div className="fee-row">
                  <span className="fee-label">Last Payment</span>
                  <span className="fee-value">{formatDate(result.lastPaymentDate)}</span>
                </div>
              </div>

              <div className="result-status-row">
                <span className="fee-label">Payment Status</span>
                <span className={`badge ${status.cls}`}>
                  <span>{status.icon}</span>
                  {status.label}
                </span>
              </div>
            </div>

            <div className="result-note">
              <span className="note-icon">ℹ️</span>
              For payment confirmation or queries, please contact admin directly.
            </div>
          </div>
        )}
      </div>

      <div className="parent-footer">
        <p>Nifty Shine Tuition Center</p>
        <p>Eynaz, Boduthakurufaanu Magu Road, Dharavandhoo</p>
      </div>
    </div>
  )
}
