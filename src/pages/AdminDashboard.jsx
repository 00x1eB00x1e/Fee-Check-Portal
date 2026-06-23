import React, { useState, useMemo } from 'react'
import { useApp, formatCurrency, formatDate } from '../context/AppContext'
import AddStudentModal from '../components/AddStudentModal'
import RecordPaymentModal from '../components/RecordPaymentModal'

const STATUS_LABELS = {
  paid: 'Paid',
  partial: 'Partially Paid',
  pending: 'Pending',
}

const FILTER_TABS = [
  { value: 'all', label: 'All' },
  { value: 'paid', label: 'Paid' },
  { value: 'partial', label: 'Partially Paid' },
  { value: 'pending', label: 'Pending' },
]

export default function AdminDashboard() {
  const { students, deleteStudent } = useApp()

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [addModal, setAddModal] = useState(false)
  const [editStudent, setEditStudent] = useState(null)
  const [payModal, setPayModal] = useState(false)
  const [payStudent, setPayStudent] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const filtered = useMemo(() => {
    let list = students
    if (filter !== 'all') list = list.filter(s => s.status === filter)
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      list = list.filter(
        s =>
          s.studentName.toLowerCase().includes(q) ||
          s.parentName.toLowerCase().includes(q) ||
          s.phone.includes(q)
      )
    }
    return list
  }, [students, filter, search])

  const stats = useMemo(() => {
    const paid = students.filter(s => s.status === 'paid').length
    const partial = students.filter(s => s.status === 'partial').length
    const pending = students.filter(s => s.status === 'pending').length
    const totalCollected = students.reduce((sum, s) => sum + s.paidAmount, 0)
    const totalPending = students.reduce(
      (sum, s) => sum + Math.max(s.monthlyFee - s.paidAmount, 0),
      0
    )
    return { total: students.length, paid, partial, pending, totalCollected, totalPending }
  }, [students])

  function openPay(student = null) {
    setPayStudent(student)
    setPayModal(true)
  }

  function openEdit(student) {
    setEditStudent(student)
    setAddModal(true)
  }

  function closeAddModal() {
    setAddModal(false)
    setEditStudent(null)
  }

  function handleDelete(id) {
    deleteStudent(id)
    setDeleteConfirm(null)
  }

  return (
    <div className="dashboard">
      {/* Header */}
      <div className="dashboard-header">
        <div className="dashboard-header-text">
          <h1 className="dashboard-title">Student Dashboard</h1>
          <p className="dashboard-subtitle">
            Manage students, track payments, and update fee records.
          </p>
        </div>
        <div className="dashboard-header-actions">
          <button className="btn btn-outline btn-sm" onClick={() => openPay(null)}>
            💳 Record Payment
          </button>
          <button className="btn btn-primary-sm" onClick={() => setAddModal(true)}>
            + Add Student
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <p className="stat-label">Total Students</p>
          <p className="stat-value stat-primary">{stats.total}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Fully Paid</p>
          <p className="stat-value stat-success">{stats.paid}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Partially Paid</p>
          <p className="stat-value stat-warning">{stats.partial}</p>
        </div>
        <div className="stat-card">
          <p className="stat-label">Pending</p>
          <p className="stat-value stat-danger">{stats.pending}</p>
        </div>
        <div className="stat-card stat-wide">
          <p className="stat-label">Total Collected</p>
          <p className="stat-value stat-success">{formatCurrency(stats.totalCollected)}</p>
        </div>
        <div className="stat-card stat-wide">
          <p className="stat-label">Total Outstanding</p>
          <p className="stat-value stat-danger">{formatCurrency(stats.totalPending)}</p>
        </div>
      </div>

      {/* Toolbar */}
      <div className="toolbar">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            type="search"
            className="search-input"
            placeholder="Search by name or phone…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="filter-tabs">
          {FILTER_TABS.map(tab => (
            <button
              key={tab.value}
              className={`filter-tab ${filter === tab.value ? `filter-tab-active filter-tab-${tab.value}` : ''}`}
              onClick={() => setFilter(tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="table-card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Phone</th>
                <th>Grade</th>
                <th>Monthly Fee</th>
                <th>Paid</th>
                <th>Pending</th>
                <th>Last Payment</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} className="table-empty">
                    <div className="empty-state">
                      <span className="empty-icon">📭</span>
                      <p className="empty-title">No students found</p>
                      <p className="empty-desc">
                        {search || filter !== 'all'
                          ? 'Try adjusting your search or filter.'
                          : 'Add a student to get started.'}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
              {filtered.map(student => {
                const pendingAmt = Math.max(student.monthlyFee - student.paidAmount, 0)
                return (
                  <tr key={student.id}>
                    <td>
                      <span className="cell-name">{student.studentName}</span>
                      <span className="cell-sub">{student.parentName}</span>
                    </td>
                    <td className="cell-phone">{student.phone}</td>
                    <td>{student.grade}</td>
                    <td className="cell-amount">{formatCurrency(student.monthlyFee)}</td>
                    <td className={`cell-amount ${student.paidAmount >= student.monthlyFee ? 'amount-success' : ''}`}>
                      {formatCurrency(student.paidAmount)}
                    </td>
                    <td className={`cell-amount ${pendingAmt > 0 ? 'amount-danger' : 'amount-success'}`}>
                      {formatCurrency(pendingAmt)}
                    </td>
                    <td className="cell-date">{formatDate(student.lastPaymentDate)}</td>
                    <td>
                      <span className={`badge badge-${student.status}`}>
                        {STATUS_LABELS[student.status]}
                      </span>
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="action-btn action-pay"
                          title="Record Payment"
                          onClick={() => openPay(student)}
                          disabled={student.status === 'paid'}
                        >
                          💳
                        </button>
                        <button
                          className="action-btn action-edit"
                          title="Edit Student"
                          onClick={() => openEdit(student)}
                        >
                          ✏️
                        </button>
                        <button
                          className="action-btn action-delete"
                          title="Delete Student"
                          onClick={() => setDeleteConfirm(student)}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <div className="table-footer">
          Showing {filtered.length} of {students.length} students
        </div>
      </div>

      {/* Modals */}
      {addModal && (
        <AddStudentModal
          student={editStudent}
          onClose={closeAddModal}
        />
      )}

      {payModal && (
        <RecordPaymentModal
          preselectedStudent={payStudent}
          onClose={() => { setPayModal(false); setPayStudent(null) }}
        />
      )}

      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal confirm-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Delete Student</h2>
              <button className="modal-close" onClick={() => setDeleteConfirm(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p className="confirm-text">
                Are you sure you want to delete <strong>{deleteConfirm.studentName}</strong>?
                This will also remove all payment records. This action cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteConfirm.id)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
