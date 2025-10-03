"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { SidebarNav } from "@/components/sidebar-nav"
import { useFetchCheckedInOutStatus, useManageGuestCheckInOut } from "@/hooks/receptionist-hooks"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { DoorOpen, Plus } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"

export default function ReceptionistGuestsPage() {
  const { data: guestData, execute: fetchGuests } = useFetchCheckedInOutStatus()
  const { execute: manageCheckInOut } = useManageGuestCheckInOut()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    roomNumber: "",
  })

  useEffect(() => {
    fetchGuests({ method: "GET" })
  }, [fetchGuests])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      await manageCheckInOut({
        method: "POST",
        body: {
          ...formData,
          action: "check-in",
        },
      })

      toast({
        title: "Guest Checked In",
        description: `${formData.name} has been successfully checked in to room ${formData.roomNumber}.`,
      })

      setIsDialogOpen(false)
      setFormData({ name: "", email: "", phone: "", roomNumber: "" })
      fetchGuests({ method: "GET" })
    } catch (error) {
      toast({
        title: "Check-in Failed",
        description: "There was an error checking in the guest. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleCheckOut = async (guestId: string, guestName: string) => {
    try {
      await manageCheckInOut({
        method: "POST",
        body: {
          guestId,
          action: "check-out",
        },
      })

      toast({
        title: "Guest Checked Out",
        description: `${guestName} has been successfully checked out.`,
      })

      fetchGuests({ method: "GET" })
    } catch (error) {
      toast({
        title: "Check-out Failed",
        description: "There was an error checking out the guest. Please try again.",
        variant: "destructive",
      })
    }
  }

  const guests = guestData ? [...(guestData.checkedIn || []), ...(guestData.checkedOut || [])] : []

  return (
    <ProtectedRoute allowedRoles={["receptionist"]}>
      <div className="flex h-screen bg-background">
        <aside className="w-64 flex-shrink-0">
          <SidebarNav />
        </aside>
        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Guest Management</h1>
                <p className="text-muted-foreground">Check in and check out guests</p>
              </div>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <Plus className="h-4 w-4 mr-2" />
                    Check In Guest
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-border">
                  <DialogHeader>
                    <DialogTitle className="text-card-foreground">Check In Guest</DialogTitle>
                    <DialogDescription className="text-muted-foreground">
                      Register a new guest check-in
                    </DialogDescription>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-card-foreground">
                        Guest Name
                      </Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        className="bg-input border-border text-foreground"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-card-foreground">
                        Email
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                        className="bg-input border-border text-foreground"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-card-foreground">
                        Phone
                      </Label>
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        required
                        className="bg-input border-border text-foreground"
                      />
                    </div>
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
                    <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                      Check In
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {guests.length > 0 ? (
                guests.map((guest) => (
                  <Card key={guest.id} className="bg-card border-border">
                    <CardHeader>
                      <CardTitle className="text-card-foreground flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <DoorOpen className="h-5 w-5" />
                          {guest.name}
                        </span>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium border ${
                            guest.status === "checked-in"
                              ? "bg-success/10 text-success border-success/20"
                              : "bg-muted text-muted-foreground border-border"
                          }`}
                        >
                          {guest.status}
                        </span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Email:</span>
                          <span className="font-medium text-card-foreground text-sm">{guest.email}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Phone:</span>
                          <span className="font-medium text-card-foreground">{guest.phone}</span>
                        </div>
                        {guest.status === "checked-in" && (
                          <Button
                            onClick={() => handleCheckOut(guest.id, guest.name)}
                            className="w-full mt-4 bg-secondary text-secondary-foreground hover:bg-secondary/90"
                          >
                            Check Out
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Card className="col-span-full bg-card border-border">
                  <CardContent className="p-8 text-center">
                    <p className="text-muted-foreground">No guests found. Check in your first guest to get started.</p>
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
