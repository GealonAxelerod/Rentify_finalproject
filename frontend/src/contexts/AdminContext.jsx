import { createContext, useContext, useState } from 'react'
import { demoAdmin } from '../data/adminMockData'

// DEMO ONLY: this check runs in the browser, so it is NOT real security.
// A real backend must verify the admin's login and role on the server.

const AdminContext = createContext(null)

// sessionStorage clears when the browser tab is closed.
const STORAGE_KEY = 'rentify_admin_session'

// Browser-side account store for registered admin accounts (demo only).
const REGISTERED_KEY = 'rentify_admin_accounts'

function readSavedAdmin() {
  try {
    const saved = sessionStorage.getItem(STORAGE_KEY)
    const parsed = saved ? JSON.parse(saved) : null
    return parsed && parsed.role === 'admin' ? parsed : null
  } catch {
    return null
  }
}

function readRegisteredAdmins() {
  try {
    const saved = localStorage.getItem(REGISTERED_KEY)
    const parsed = saved ? JSON.parse(saved) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function AdminProvider({ children }) {
  const [admin, setAdmin] = useState(readSavedAdmin)

  const signAdminIn = (account) => {
    // Save only safe fields. Never store the password.
    const safeAdmin = {
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
      avatar: account.avatar,
    }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(safeAdmin))
    setAdmin(safeAdmin)
  }

  const adminLogin = async ({ email, password }) => {
    const cleanEmail = (email || '').trim().toLowerCase()

    if (!cleanEmail || !password) {
      throw new Error('Email and password are required')
    }

    if (cleanEmail === demoAdmin.email && password === demoAdmin.password) {
      signAdminIn(demoAdmin)
      return
    }

    // Also accept admin accounts created through /admin/register (demo-only,
    // kept in localStorage in this browser).
    const registered = readRegisteredAdmins().find(
      (account) => account.email === cleanEmail && account.password === password
    )
    if (registered) {
      signAdminIn(registered)
      return
    }

    throw new Error('Invalid admin email or password')
  }

  const adminRegister = async ({ name, email, password }) => {
    const cleanName = (name || '').trim()
    const cleanEmail = (email || '').trim().toLowerCase()

    if (!cleanName) {
      throw new Error('Name is required')
    }
    if (!cleanEmail) {
      throw new Error('Email is required')
    }
    if (!password || password.length < 6) {
      throw new Error('Password must be at least 6 characters')
    }

    const accounts = readRegisteredAdmins()
    if (cleanEmail === demoAdmin.email || accounts.some((account) => account.email === cleanEmail)) {
      throw new Error('An admin account with this email already exists')
    }

    const initials = cleanName
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase()

    const newAdmin = {
      id: `admin-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      password,
      role: 'admin',
      avatar: initials || 'RA',
    }
    localStorage.setItem(REGISTERED_KEY, JSON.stringify([...accounts, newAdmin]))

    // Sign the new admin straight in so registration lands on the dashboard.
    signAdminIn(newAdmin)
  }

  const adminLogout = () => {
    sessionStorage.removeItem(STORAGE_KEY)
    setAdmin(null)
  }

  return (
    <AdminContext.Provider
      value={{ admin, isAdmin: Boolean(admin), adminLogin, adminRegister, adminLogout }}
    >
      {children}
    </AdminContext.Provider>
  )
}

export function useAdmin() {
  const context = useContext(AdminContext)
  if (!context) {
    throw new Error('useAdmin must be used inside an AdminProvider')
  }
  return context
}