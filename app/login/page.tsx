"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { UtensilsCrossed, AlertCircle } from "lucide-react"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      await login(email, password)
      const role = email.split("@")[0].toLowerCase()

      const roleRoutes: Record<string, string> = {
        admin: "/admin",
        waiter: "/waiter",
        kitchen: "/kitchen",
        guest: "/guest",
        receptionist: "/receptionist",
      }

      const redirectPath = roleRoutes[role] || "/admin"
      router.push(redirectPath)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Invalid email or password. Please try again."
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md border-border">
        <CardHeader className="space-y-4 text-center">
          <div className="flex justify-center">
            <div className="h-16 w-16 rounded-full bg-primary flex items-center justify-center">
              <UtensilsCrossed className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>
          <div>
            <CardTitle className="text-2xl font-bold text-card-foreground">Maria Havens POS</CardTitle>
            <CardDescription className="text-muted-foreground">Sign in to access your dashboard</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-card-foreground">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="role@mariahavens.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-input border-border text-foreground"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-card-foreground">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="lokeshen"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="bg-input border-border text-foreground"
              />
            </div>
            {error && (
              <div className="p-3 rounded-md bg-destructive/10 border border-destructive">
                <div className="flex gap-2">
                  <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-destructive">Login Failed</p>
                    <p className="text-xs text-destructive/80 mt-1">{error}</p>
                  </div>
                </div>
              </div>
            )}
            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>
          <div className="mt-6 p-4 rounded-md bg-muted/50 border border-border">
            <p className="text-xs font-semibold text-card-foreground mb-2">Role-Based Access:</p>
            <div className="space-y-1 text-xs text-muted-foreground">
              <p>• admin@mariahavens.com - Admin Dashboard</p>
              <p>• waiter@mariahavens.com - Waiter Dashboard</p>
              <p>• kitchen@mariahavens.com - Kitchen Dashboard</p>
              <p>• receptionist@mariahavens.com - Receptionist Dashboard</p>
              <p>• guest@mariahavens.com - Guest Interface</p>
            </div>
            <p className="text-xs text-muted-foreground mt-3">Password: lokeshen</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
