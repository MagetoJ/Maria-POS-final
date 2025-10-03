"use client"

import { useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { SidebarNav } from "@/components/sidebar-nav"
import { NotificationBell } from "@/components/notification-bell"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Users, Search, Plus, Edit, Trash2, Clock, Sun, Sunset, Moon } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import type { Staff } from "@/lib/types"

export default function StaffPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [shiftFilter, setShiftFilter] = useState<"all" | "morning" | "afternoon" | "night">("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null)
  const [staffList, setStaffList] = useState<Staff[]>([])
  const { toast } = useToast()

  const [newStaff, setNewStaff] = useState({
    name: "",
    email: "",
    role: "waiter" as const,
    shift: "morning" as const,
    phone: "",
  })

  const [editStaff, setEditStaff] = useState({
    name: "",
    email: "",
    role: "waiter" as const,
    shift: "morning" as const,
    phone: "",
    newPassword: "",
  })

  const handleAddStaff = () => {
    if (!newStaff.name || !newStaff.email || !newStaff.phone) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    const staff: Staff = {
      id: `staff-${Date.now()}`,
      ...newStaff,
      hireDate: new Date().toISOString(),
      status: "active",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    setStaffList([...staffList, staff])
    setIsAddDialogOpen(false)
    setNewStaff({
      name: "",
      email: "",
      role: "waiter",
      shift: "morning",
      phone: "",
    })

    toast({
      title: "Success",
      description: `Staff member ${staff.name} has been added`,
    })
  }

  const handleEditClick = (staff: Staff) => {
    setSelectedStaff(staff)
    setEditStaff({
      name: staff.name,
      email: staff.email,
      role: staff.role,
      shift: staff.shift,
      phone: staff.phone,
      newPassword: "",
    })
    setIsEditDialogOpen(true)
  }

  const handleSaveEdit = () => {
    if (!selectedStaff) return

    if (!editStaff.name || !editStaff.email || !editStaff.phone) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      })
      return
    }

    const updatedStaff: Staff = {
      ...selectedStaff,
      name: editStaff.name,
      email: editStaff.email,
      role: editStaff.role,
      shift: editStaff.shift,
      phone: editStaff.phone,
      updatedAt: new Date().toISOString(),
    }

    setStaffList(staffList.map((s) => (s.id === selectedStaff.id ? updatedStaff : s)))
    setIsEditDialogOpen(false)

    let message = `Staff member ${updatedStaff.name} has been updated`
    if (editStaff.newPassword) {
      message += " and password has been changed"
    }

    toast({
      title: "Success",
      description: message,
    })
  }

  const handleDeleteStaff = (id: string) => {
    setStaffList(staffList.filter((s) => s.id !== id))
    toast({
      title: "Success",
      description: "Staff member has been removed",
    })
  }

  const filteredStaff = staffList.filter((staff) => {
    const matchesSearch =
      staff.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.id.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesShift = shiftFilter === "all" || staff.shift === shiftFilter

    return matchesSearch && matchesShift
  })

  const getStaffCountByShift = (shift: "morning" | "afternoon" | "night") => {
    return staffList.filter((s) => s.shift === shift).length
  }

  const getShiftIcon = (shift: string) => {
    switch (shift) {
      case "morning":
        return <Sun className="h-4 w-4" />
      case "afternoon":
        return <Sunset className="h-4 w-4" />
      case "night":
        return <Moon className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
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
                <h1 className="text-3xl font-bold text-foreground">Staff Management</h1>
                <p className="text-muted-foreground">Manage staff members and their roles</p>
              </div>
              <NotificationBell />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card className="bg-card border-border">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Staff</p>
                      <p className="text-2xl font-bold text-foreground">{staffList.length}</p>
                    </div>
                    <Users className="h-8 w-8 text-primary" />
                  </div>
                </CardContent>
              </Card>
              <Card
                className="bg-card border-border cursor-pointer hover:bg-accent/50 transition-colors"
                onClick={() => setShiftFilter("morning")}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Morning Shift</p>
                      <p className="text-2xl font-bold text-foreground">{getStaffCountByShift("morning")}</p>
                      <p className="text-xs text-muted-foreground">6AM - 2PM</p>
                    </div>
                    <Sun className="h-8 w-8 text-amber-500" />
                  </div>
                </CardContent>
              </Card>
              <Card
                className="bg-card border-border cursor-pointer hover:bg-accent/50 transition-colors"
                onClick={() => setShiftFilter("afternoon")}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Afternoon Shift</p>
                      <p className="text-2xl font-bold text-foreground">{getStaffCountByShift("afternoon")}</p>
                      <p className="text-xs text-muted-foreground">2PM - 10PM</p>
                    </div>
                    <Sunset className="h-8 w-8 text-orange-500" />
                  </div>
                </CardContent>
              </Card>
              <Card
                className="bg-card border-border cursor-pointer hover:bg-accent/50 transition-colors"
                onClick={() => setShiftFilter("night")}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Night Shift</p>
                      <p className="text-2xl font-bold text-foreground">{getStaffCountByShift("night")}</p>
                      <p className="text-xs text-muted-foreground">10PM - 6AM</p>
                    </div>
                    <Moon className="h-8 w-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-card border-border mb-6">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row items-start md:items-center gap-4 mb-4">
                  <Tabs
                    value={shiftFilter}
                    onValueChange={(value: any) => setShiftFilter(value)}
                    className="w-full md:w-auto"
                  >
                    <TabsList className="grid w-full md:w-auto grid-cols-4">
                      <TabsTrigger value="all" className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        All
                      </TabsTrigger>
                      <TabsTrigger value="morning" className="flex items-center gap-2">
                        <Sun className="h-4 w-4" />
                        Morning
                      </TabsTrigger>
                      <TabsTrigger value="afternoon" className="flex items-center gap-2">
                        <Sunset className="h-4 w-4" />
                        Afternoon
                      </TabsTrigger>
                      <TabsTrigger value="night" className="flex items-center gap-2">
                        <Moon className="h-4 w-4" />
                        Night
                      </TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
                <div className="flex items-center gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search staff by name, email or ID..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 bg-input border-border text-foreground"
                    />
                  </div>
                  <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                    <DialogTrigger asChild>
                      <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Staff
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="bg-card border-border">
                      <DialogHeader>
                        <DialogTitle className="text-card-foreground">Add New Staff Member</DialogTitle>
                        <DialogDescription className="text-muted-foreground">
                          Create a new staff account with role and shift assignment
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="name" className="text-foreground">
                            Full Name
                          </Label>
                          <Input
                            id="name"
                            placeholder="John Doe"
                            value={newStaff.name}
                            onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                            className="bg-input border-border text-foreground"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email" className="text-foreground">
                            Email
                          </Label>
                          <Input
                            id="email"
                            type="email"
                            placeholder="john@mariahavens.com"
                            value={newStaff.email}
                            onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                            className="bg-input border-border text-foreground"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="phone" className="text-foreground">
                            Phone Number
                          </Label>
                          <Input
                            id="phone"
                            type="tel"
                            placeholder="+1 (555) 000-0000"
                            value={newStaff.phone}
                            onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })}
                            className="bg-input border-border text-foreground"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="role" className="text-foreground">
                            Role
                          </Label>
                          <Select
                            value={newStaff.role}
                            onValueChange={(value: any) => setNewStaff({ ...newStaff, role: value })}
                          >
                            <SelectTrigger className="bg-input border-border text-foreground">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="waiter">Waiter</SelectItem>
                              <SelectItem value="kitchen">Kitchen Staff</SelectItem>
                              <SelectItem value="receptionist">Receptionist</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="shift" className="text-foreground">
                            Shift
                          </Label>
                          <Select
                            value={newStaff.shift}
                            onValueChange={(value: any) => setNewStaff({ ...newStaff, shift: value })}
                          >
                            <SelectTrigger className="bg-input border-border text-foreground">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="morning">Morning (6AM - 2PM)</SelectItem>
                              <SelectItem value="afternoon">Afternoon (2PM - 10PM)</SelectItem>
                              <SelectItem value="night">Night (10PM - 6AM)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="flex justify-end gap-3">
                        <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleAddStaff} className="bg-primary text-primary-foreground">
                          Add Staff
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  {shiftFilter === "all"
                    ? `All Staff Members (${filteredStaff.length})`
                    : `${shiftFilter.charAt(0).toUpperCase() + shiftFilter.slice(1)} Shift Staff (${filteredStaff.length})`}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {filteredStaff.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    {searchQuery
                      ? "No staff members found matching your search"
                      : shiftFilter !== "all"
                        ? `No staff members assigned to ${shiftFilter} shift`
                        : "No staff members added yet"}
                  </p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Shift</TableHead>
                        <TableHead>Phone</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredStaff.map((staff) => (
                        <TableRow key={staff.id}>
                          <TableCell className="font-medium">{staff.name}</TableCell>
                          <TableCell>{staff.email}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">
                              {staff.role}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getShiftIcon(staff.shift)}
                              <span className="capitalize">{staff.shift}</span>
                            </div>
                          </TableCell>
                          <TableCell>{staff.phone}</TableCell>
                          <TableCell>
                            <Badge variant={staff.status === "active" ? "default" : "secondary"}>{staff.status}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" size="sm" onClick={() => handleEditClick(staff)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleDeleteStaff(staff.id)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>

            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
              <DialogContent className="bg-card border-border max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-card-foreground">Edit Staff Member</DialogTitle>
                  <DialogDescription className="text-muted-foreground">
                    Update staff information, change shift assignment, and reset password
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="edit-name" className="text-foreground">
                      Full Name
                    </Label>
                    <Input
                      id="edit-name"
                      value={editStaff.name}
                      onChange={(e) => setEditStaff({ ...editStaff, name: e.target.value })}
                      className="bg-input border-border text-foreground"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-email" className="text-foreground">
                      Email
                    </Label>
                    <Input
                      id="edit-email"
                      type="email"
                      value={editStaff.email}
                      onChange={(e) => setEditStaff({ ...editStaff, email: e.target.value })}
                      className="bg-input border-border text-foreground"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-phone" className="text-foreground">
                      Phone Number
                    </Label>
                    <Input
                      id="edit-phone"
                      type="tel"
                      value={editStaff.phone}
                      onChange={(e) => setEditStaff({ ...editStaff, phone: e.target.value })}
                      className="bg-input border-border text-foreground"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-role" className="text-foreground">
                      Role
                    </Label>
                    <Select
                      value={editStaff.role}
                      onValueChange={(value: any) => setEditStaff({ ...editStaff, role: value })}
                    >
                      <SelectTrigger className="bg-input border-border text-foreground">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="waiter">Waiter</SelectItem>
                        <SelectItem value="kitchen">Kitchen Staff</SelectItem>
                        <SelectItem value="receptionist">Receptionist</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="edit-shift" className="text-foreground">
                      Shift Assignment
                    </Label>
                    <Select
                      value={editStaff.shift}
                      onValueChange={(value: any) => setEditStaff({ ...editStaff, shift: value })}
                    >
                      <SelectTrigger className="bg-input border-border text-foreground">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="morning">
                          <div className="flex items-center gap-2">
                            <Sun className="h-4 w-4 text-amber-500" />
                            Morning (6AM - 2PM)
                          </div>
                        </SelectItem>
                        <SelectItem value="afternoon">
                          <div className="flex items-center gap-2">
                            <Sunset className="h-4 w-4 text-orange-500" />
                            Afternoon (2PM - 10PM)
                          </div>
                        </SelectItem>
                        <SelectItem value="night">
                          <div className="flex items-center gap-2">
                            <Moon className="h-4 w-4 text-blue-500" />
                            Night (10PM - 6AM)
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">Change the staff member's shift assignment</p>
                  </div>
                  <div className="border-t border-border pt-4 mt-4">
                    <div className="space-y-2">
                      <Label htmlFor="edit-password" className="text-foreground">
                        New Password (Optional)
                      </Label>
                      <Input
                        id="edit-password"
                        type="password"
                        placeholder="Leave blank to keep current password"
                        value={editStaff.newPassword}
                        onChange={(e) => setEditStaff({ ...editStaff, newPassword: e.target.value })}
                        className="bg-input border-border text-foreground"
                      />
                      <p className="text-xs text-muted-foreground">Enter a new password only if you want to reset it</p>
                    </div>
                  </div>
                </div>
                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSaveEdit} className="bg-primary text-primary-foreground">
                    Save Changes
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}
