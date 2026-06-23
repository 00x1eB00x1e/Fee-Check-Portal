import React, { useState, useEffect } from 'react'
import { useApp, formatCurrency } from '../context/AppContext'

const today = new Date().toISOString().split('T')[0]

export default function RecordPaymentModal({ preselectedStudent, onClose }) {
  const { students, recordPayment } = useApp()

  const [studentId, setStudentId] = useState(preselectedStudent?.id || '')
  const [amount, setAmount] = useState('')
  const [method, setMethod] = useState('cash')
  const [date, setDate] = useState(today)
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState({})
  const [saved, setSaved] = useState(false)

  const unpaidStudents = students.filter(s => s.status !== 'paid')
  const selectedStudent = students.find(s => s.id === studentId)
  const maxAmount = selectedStudent
    ? Math.max(selectedStudent.monthlyFee - selectedStudent.paidAmount, 0)
    : null

  useEffect(() => {
    setErrors(e => ({ ...e, amount: '' }))
  }, [studentId])

  function setField(setter, field) {
    return (e) => {
      setter(e.target.value)
      setErrors(err => ({ ...err, [field]: '' }))
    }
  }

  function validate() {
    const errs = {}
    if (!studentId) errs.studentId = 'Please select a student.'
    const amt = Number(amount)
    if (!amount || isNaN(amt) || amt <= 0) {
      errs.amount = 'Enter a valid payment amount.'
    } else if (maxAmount !== null && amt > maxAmount) {
      errs.amount = `Amount cannot exceed the pending balance (${formatCurrency(maxAmount)}).`
    }
    if (!date) errs.date = 'Please select a payment date.'
    return errs
  }

  function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }
    recordPayment({
      studentId,
      amount: Number(amount),
      method,
      date,
      notes,
    })
    setSaved(true)
  }

  if (saved) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal" onClick={e => e.stopPropagation()}>
          <div className="modal-header">
            <h2 className="modal-title">Payment Recorded</h2>
            <button className="modal-close" onClick={onClose}>✕</button>
          </div>
          <div className="modal-body payment-success">
            <div className="success-icon">✅</div>
            <h3 className="success-title">Payment saved successfully!</h3>
            <p className="success-desc">
              <strong>{formatCurrency(Number(amount))}</strong> recorded for{' '}
              <strong>{selectedStudent?.studentName}</strong>.
              {Number(amount) >= maxAmount
                ? ' Their balance is now fully settled.'
                : ` Remaining balance: ${formatCurrency(maxAmount - Number(amount))}.`}
            </p>
          </div>
          <div className="modal-footer">
            <button className="btn btn-primary-sm" onClick={onClose}>Done</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Record Payment</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label className="form-label required" htmlFor="pay-student">
                Student
              </label>
              <select
                id="pay-student"
                className={`form-select ${errors.studentId ? 'form-input-error' : ''}`}
                value={studentId}
                onChange={setField(setStudentId, 'studentId')}
                disabled={Boolean(preselectedStudent)}
              >
                <option value="">Select student…</option>
                {unpaidStudents.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.studentName} — {s.grade} (Pending: {formatCurrency(Math.max(s.monthlyFee - s.paidAmount, 0))})
                  </option>
                ))}
              </select>
              {errors.studentId && <p className="form-error">{errors.studentId}</p>}
            </div>

            {selectedStudent && (
              <div className="payment-summary-box">
                <div className="pay-sum-row">
                  <span>Monthly Fee</span>
                  <span>{formatCurrency(selectedStudent.monthlyFee)}</span>
                </div>
                <div className="pay-sum-row">
                  <span>Already Paid</span>
                  <span>{formatCurrency(selectedStudent.paidAmount)}</span>
                </div>
                <div className="pay-sum-row pay-sum-highlight">
                  <span>Balance Due</span>
                  <span className="pay-balance">{formatCurrency(maxAmount)}</span>
                </div>
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label required" htmlFor="pay-amount">
                  Payment Amount (Rf)
                </label>
                <input
                  id="pay-amount"
                  type="number"
                  min="1"
                  max={maxAmount || undefined}
                  className={`form-input ${errors.amount ? 'form-input-error' : ''}`}
                  placeholder={maxAmount ? `Max ${formatCurrency(maxAmount)}` : 'e.g. 2000'}
                  value={amount}
                  onChange={setField(setAmount, 'amount')}
                  inputMode="numeric"
                />
                {errors.amount && <p className="form-error">{errors.amount}</p>}
                {maxAmount && !errors.amount && (
                  <button
                    type="button"
                    className="pay-full-btn"
                    onClick={() => { setAmount(String(maxAmount)); setErrors(e => ({ ...e, amount: '' })) }}
                  >
                    Pay full amount ({formatCurrency(maxAmount)})
                  </button>
                )}
              </div>

              <div className="form-group">
                <label className="form-label required" htmlFor="pay-method">
                  Payment Method
                </label>
                <select
                  id="pay-method"
                  className="form-select"
                  value={method}
                  onChange={setField(setMethod, 'method')}
                >
                  <option value="cash">Cash</option>
                  <option value="bank_transfer">Bank Transfer</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label required" htmlFor="pay-date">
                Payment Date
              </label>
              <input
                id="pay-date"
                type="date"
                className={`form-input ${errors.date ? 'form-input-error' : ''}`}
                value={date}
                max={today}
                onChange={setField(setDate, 'date')}
              />
              {errors.date && <p className="form-error">{errors.date}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pay-notes">
                Notes (optional)
              </label>
              <textarea
                id="pay-notes"
                className="form-textarea"
                placeholder="e.g. First installment, receipt #123…"
                rows={2}
                value={notes}
                onChange={e => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-success btn-sm">
              Save Payment
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
