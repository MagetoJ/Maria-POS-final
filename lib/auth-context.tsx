"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import type { User, AuthState } from "./types"

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  setUser: (user: User | null) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
  })

  useEffect(() => {
    const token = localStorage.getItem("auth_token")
    const userStr = localStorage.getItem("user")

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr)
        setAuthState({
          user,
          token,
          isAuthenticated: true,
        })
      } catch (error) {
        console.error("Failed to parse stored user:", error)
        localStorage.removeItem("auth_token")
        localStorage.removeItem("user")
      }
    }
  }, [])

  const login = async (email: string, password: string) => {
    // Simple validation
    if (!email || !password) {
      throw new Error("Email and password are required")
    }

    // Extract role from email (e.g., admin@mariahavens.com -> admin)
    const emailParts = email.split("@")

    if (emailParts.length !== 2 || emailParts[1] !== "mariahavens.com") {
      throw new Error("Invalid email format. Use role@mariahavens.com")
    }

    const role = emailParts[0].toLowerCase()

    const validRoles = ["admin", "waiter", "kitchen", "receptionist", "guest"]

    if (!validRoles.includes(role)) {
      throw new Error(`Invalid role. Must be one of: ${validRoles.join(", ")}`)
    }

    // Check password (for demo purposes)
    if (password !== "lokeshen") {
      throw new Error("Invalid password")
    }

    const mockUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      email: email,
      role: role as "admin" | "waiter" | "kitchen" | "receptionist" | "guest",
      name: role.charAt(0).toUpperCase() + role.slice(1),
      shift: role !== "guest" && role !== "admin" ? "morning" : undefined,
    }

    const mockToken = `mock_token_${Date.now()}`

    // Store in localStorage
    localStorage.setItem("auth_token", mockToken)
    localStorage.setItem("user", JSON.stringify(mockUser))

    // Update state
    setAuthState({
      user: mockUser,
      token: mockToken,
      isAuthenticated: true,
    })
  }

  const logout = () => {
    localStorage.removeItem("auth_token")
    localStorage.removeItem("user")
    setAuthState({
      user: null,
      token: null,
      isAuthenticated: false,
    })
  }

  const setUser = (user: User | null) => {
    setAuthState((prev) => ({
      ...prev,
      user,
    }))
    if (user) {
      localStorage.setItem("user", JSON.stringify(user))
    }
  }

  return <AuthContext.Provider value={{ ...authState, login, logout, setUser }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
