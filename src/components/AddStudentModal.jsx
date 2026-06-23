import React, { useState } from 'react'
import { useApp } from '../context/AppContext'

const GRADES = [
  'Nursery', 'KG', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4',
  'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10',
  'O-Level', 'A-Level',
]

const EMPTY_FORM = {
  studentName: '',
  parentName: '',
  phone: '',
  grade: '',
  monthlyFee: '',
  notes: '',
}

export default function AddStudentModal({ student, onClose }) {
  const { addStudent, updateStudent } = useApp()
  const isEdit = Boolean(student)

  const [form, setForm] = useState(
    isEdit
      ? {
          studentName: student.studentName,
          parentName: student.parentName,
          phone: student.phone,
          grade: student.grade,
          monthlyFee: String(student.monthlyFee),
          notes: student.notes || '',
        }
      : EMPTY_FORM
  )
  const [errors, setErrors] = useState({})

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }))
    setErrors(e => ({ ...e, [field]: '' }))
  }

  function validate() {
    const errs = {}
    if (!form.studentName.trim()) errs.studentName = 'Student name is required.'
    if (!form.parentName.trim()) errs.parentName = 'Parent name is required.'
    if (!form.phone.trim()) errs.phone = 'Phone number is required.'
    else if (!/^\d{7}$/.test(form.phone.replace(/[\s-]/g, '')))
      errs.phone = 'Enter a valid 7-digit Maldivian number (e.g. 7654321).'
    if (!form.grade) errs.grade = 'Please select a grade.'
    if (!form.monthlyFee || isNaN(Number(form.monthlyFee)) || Number(form.monthlyFee) <= 0)
      errs.monthlyFee = 'Enter a valid monthly fee.'
    return errs
  }

  function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) {
      setErrors(errs)
      return
    }
    const data = {
      ...form,
      phone: form.phone.replace(/[\s-]/g, ''),
      monthlyFee: Number(form.monthlyFee),
    }
    if (isEdit) {
      updateStudent({ ...student, ...data })
    } else {
      addStudent(data)
    }
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">{isEdit ? 'Edit Student' : 'Add New Student'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-row">
              <div className="form-group">
                <label className="form-label required" htmlFor="studentName">
                  Student Name
                </label>
                <input
                  id="studentName"
                  type="text"
                  className={`form-input ${errors.studentName ? 'form-input-error' : ''}`}
                  placeholder="Full name"
                  value={form.studentName}
                  onChange={e => set('studentName', e.target.value)}
                />
                {errors.studentName && <p className="form-error">{errors.studentName}</p>}
              </div>

              <div className="form-group">
                <label className="form-label required" htmlFor="parentName">
                  Parent Name
                </label>
                <input
                  id="parentName"
                  type="text"
                  className={`form-input ${errors.parentName ? 'form-input-error' : ''}`}
                  placeholder="Parent / guardian name"
                  value={form.parentName}
                  onChange={e => set('parentName', e.target.value)}
                />
                {errors.parentName && <p className="form-error">{errors.parentName}</p>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label required" htmlFor="phone">
                  Parent Phone Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  className={`form-input ${errors.phone ? 'form-input-error' : ''}`}
                  placeholder="7654321"
                  value={form.phone}
                  onChange={e => set('phone', e.target.value)}
                  inputMode="tel"
                />
                {errors.phone && <p className="form-error">{errors.phone}</p>}
              </div>

              <div className="form-group">
                <label className="form-label required" htmlFor="grade">
                  Class / Grade
                </label>
                <select
                  id="grade"
                  className={`form-select ${errors.grade ? 'form-input-error' : ''}`}
                  value={form.grade}
                  onChange={e => set('grade', e.target.value)}
                >
                  <option value="">Select grade…</option>
                  {GRADES.map(g => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
                {errors.grade && <p className="form-error">{errors.grade}</p>}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label required" htmlFor="monthlyFee">
                Monthly Fee (Rf)
              </label>
              <input
                id="monthlyFee"
                type="number"
                min="0"
                className={`form-input ${errors.monthlyFee ? 'form-input-error' : ''}`}
                placeholder="e.g. 4000"
                value={form.monthlyFee}
                onChange={e => set('monthlyFee', e.target.value)}
                inputMode="numeric"
              />
              {errors.monthlyFee && <p className="form-error">{errors.monthlyFee}</p>}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="notes">
                Notes (optional)
              </label>
              <textarea
                id="notes"
                className="form-textarea"
                placeholder="Any additional notes…"
                rows={3}
                value={form.notes}
                onChange={e => set('notes', e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary-sm btn-full-mobile">
              {isEdit ? 'Save Changes' : 'Add Student'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
