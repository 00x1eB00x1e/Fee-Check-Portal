import React, { createContext, useContext, useReducer, useEffect } from 'react'
import { sampleStudents, samplePayments } from '../data/sampleData'

const AppContext = createContext()

export function getStatus(student) {
  if (student.paidAmount >= student.monthlyFee) return 'paid'
  if (student.paidAmount > 0) return 'partial'
  return 'pending'
}

export function formatCurrency(amount) {
  return `Rf ${Number(amount).toLocaleString('en-MV')}`
}

export function formatDate(dateStr) {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('en-MV', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const DATA_VERSION = '3'

function load(key, fallback) {
  try {
    if (localStorage.getItem('fc_data_version') !== DATA_VERSION) {
      localStorage.removeItem('fc_students_v2')
      localStorage.removeItem('fc_payments_v2')
      localStorage.setItem('fc_data_version', DATA_VERSION)
      return fallback
    }
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

const initialState = {
  students: load('fc_students_v2', sampleStudents),
  payments: load('fc_payments_v2', samplePayments),
  isAdminLoggedIn: false,
}

function reducer(state, action) {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, isAdminLoggedIn: true }

    case 'LOGOUT':
      return { ...state, isAdminLoggedIn: false }

    case 'ADD_STUDENT':
      return { ...state, students: [...state.students, action.payload] }

    case 'UPDATE_STUDENT':
      return {
        ...state,
        students: state.students.map(s =>
          s.id === action.payload.id ? action.payload : s
        ),
      }

    case 'DELETE_STUDENT':
      return {
        ...state,
        students: state.students.filter(s => s.id !== action.payload),
        payments: state.payments.filter(p => p.studentId !== action.payload),
      }

    case 'RECORD_PAYMENT': {
      const { payment, studentId, amount } = action.payload
      return {
        ...state,
        payments: [...state.payments, payment],
        students: state.students.map(s => {
          if (s.id !== studentId) return s
          const newPaid = Math.min(s.paidAmount + amount, s.monthlyFee)
          return { ...s, paidAmount: newPaid, lastPaymentDate: payment.date }
        }),
      }
    }

    default:
      return state
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    localStorage.setItem('fc_students_v2', JSON.stringify(state.students))
  }, [state.students])

  useEffect(() => {
    localStorage.setItem('fc_payments_v2', JSON.stringify(state.payments))
  }, [state.payments])

  const students = state.students.map(s => ({ ...s, status: getStatus(s) }))

  const value = {
    students,
    payments: state.payments,
    isAdminLoggedIn: state.isAdminLoggedIn,

    getStudentByPhone: (phone) => {
      const normalized = phone.replace(/[\s-]/g, '')
      const found = state.students.find(
        s => s.phone.replace(/[\s-]/g, '') === normalized
      )
      return found ? { ...found, status: getStatus(found) } : null
    },

    login: () => dispatch({ type: 'LOGIN' }),
    logout: () => dispatch({ type: 'LOGOUT' }),

    addStudent: (student) =>
      dispatch({
        type: 'ADD_STUDENT',
        payload: { ...student, id: `s_${Date.now()}`, paidAmount: 0, lastPaymentDate: null },
      }),

    updateStudent: (student) =>
      dispatch({ type: 'UPDATE_STUDENT', payload: student }),

    deleteStudent: (id) =>
      dispatch({ type: 'DELETE_STUDENT', payload: id }),

    recordPayment: ({ studentId, amount, method, date, notes }) =>
      dispatch({
        type: 'RECORD_PAYMENT',
        payload: {
          payment: { id: `p_${Date.now()}`, studentId, amount, method, date, notes },
          studentId,
          amount,
        },
      }),
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => useContext(AppContext)
