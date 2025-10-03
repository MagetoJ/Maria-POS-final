"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { SidebarNav } from "@/components/sidebar-nav"
import { NotificationBell } from "@/components/notification-bell"
import { useManageRooms, useCreateRoom } from "@/hooks/admin-hooks"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { DoorOpen, Plus } from "lucide-react"

export default function RoomsPage() {
  const { data: rooms, execute: fetchRooms } = useManageRooms()
  const { execute: createRoom } = useCreateRoom()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [formData, setFormData] = useState({
    roomNumber: "",
    roomType: "",
    pricePerNight: "",
    status: "available",
  })

  useEffect(() => {
    fetchRooms({ method: "GET" })
  }, [fetchRooms])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createRoom({
        method: "POST",
        body: {
          ...formData,
          pricePerNight: Number.parseFloat(formData.pricePerNight),
        },
      })
      setIsDialogOpen(false)
      setFormData({ roomNumber: "", roomType: "", pricePerNight: "", status: "available" })
      fetchRooms({ method: "GET" })
    } catch (error) {
      console.error("Failed to create room:", error)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "bg-success/10 text-success border-success/20"
      case "occupied":
        return "bg-warning/10 text-warning border-warning/20"
      case "maintenance":
        return "bg-destructive/10 text-destructive border-destructive/20"
      default:
        return "bg-muted text-muted-foreground"
    }
  }

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <div className="flex h-screen bg-background">
        <aside className="w-64 flex-shrink-0">
          <SidebarNav />
        </aside>
        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Room Management</h1>
                <p className="text-muted-foreground">Manage hotel rooms and availability</p>
              </div>
              <div className="flex items-center gap-4">
                <NotificationBell />
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Room
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-card border-border">
                    <DialogHeader>
                      <DialogTitle className="text-card-foreground">Add New Room</DialogTitle>
                      <DialogDescription className="text-muted-foreground">
                        Create a new room in the system
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="roomNumber" className="text-card-foreground">
                          Room Number
                        </Label>
                        <Input
                          id="roomNumber"
                          value={formData.roomNumber}
                          onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                          required
                          className="bg-input border-border text-foreground"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="roomType" className="text-card-foreground">
                          Room Type
                        </Label>
                        <Input
                          id="roomType"
                          value={formData.roomType}
                          onChange={(e) => setFormData({ ...formData, roomType: e.target.value })}
                          placeholder="e.g., Deluxe, Suite, Standard"
                          required
                          className="bg-input border-border text-foreground"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="pricePerNight" className="text-card-foreground">
                          Price Per Night ($)
                        </Label>
                        <Input
                          id="pricePerNight"
                          type="number"
                          step="0.01"
                          value={formData.pricePerNight}
                          onChange={(e) => setFormData({ ...formData, pricePerNight: e.target.value })}
                          required
                          className="bg-input border-border text-foreground"
                        />
                      </div>
                      <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                        Create Room
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {rooms && rooms.length > 0 ? (
                rooms.map((room) => (
                  <Card key={room.id} className="bg-card border-border">
                    <CardHeader>
                      <CardTitle className="text-card-foreground flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <DoorOpen className="h-5 w-5" />
                          Room {room.roomNumber}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(room.status)}`}
                        >
                          {room.status}
                        </span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Type:</span>
                          <span className="font-medium text-card-foreground">{room.roomType}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Price/Night:</span>
                          <span className="font-medium text-card-foreground">${room.pricePerNight.toFixed(2)}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card className="col-span-full bg-card border-border">
                  <CardContent className="p-8 text-center">
                    <p className="text-muted-foreground">No rooms found. Add your first room to get started.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
