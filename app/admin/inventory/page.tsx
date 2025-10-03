"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { SidebarNav } from "@/components/sidebar-nav"
import { NotificationBell } from "@/components/notification-bell"
import { useFetchItems, useCreateItem, useUpdateItem, useDeleteItem } from "@/hooks/admin-hooks"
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Edit, Trash2, Package, Upload } from "lucide-react"
import type { Item } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

export default function InventoryPage() {
  const { data: items, execute: fetchItems } = useFetchItems()
  const { execute: createItem } = useCreateItem()
  const { execute: updateItem } = useUpdateItem("")
  const { execute: deleteItem } = useDeleteItem("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Item | null>(null)
  const [deletingItemId, setDeletingItemId] = useState<string | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    stock: "",
    imageUrl: "",
  })

  useEffect(() => {
    fetchItems({ method: "GET" })
  }, [fetchItems])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        const result = reader.result as string
        setImagePreview(result)
        setFormData({ ...formData, imageUrl: result })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      if (editingItem) {
        await updateItem({
          method: "PUT",
          body: {
            ...formData,
            price: Number.parseFloat(formData.price),
            stock: Number.parseInt(formData.stock),
            isAvailable: true,
          },
        })
        toast({
          title: "Item Updated",
          description: "Menu item has been successfully updated.",
        })
      } else {
        await createItem({
          method: "POST",
          body: {
            ...formData,
            price: Number.parseFloat(formData.price),
            stock: Number.parseInt(formData.stock),
            isAvailable: true,
          },
        })
        toast({
          title: "Item Created",
          description: "New menu item has been successfully added.",
        })
      }
      setIsDialogOpen(false)
      setFormData({ name: "", description: "", price: "", category: "", stock: "", imageUrl: "" })
      setEditingItem(null)
      setImagePreview(null)
      fetchItems({ method: "GET" })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save item. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleEdit = (item: Item) => {
    setEditingItem(item)
    setFormData({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      category: item.category,
      stock: item.stock.toString(),
      imageUrl: item.imageUrl || "",
    })
    setImagePreview(item.imageUrl || null)
    setIsDialogOpen(true)
  }

  const handleDelete = async () => {
    if (!deletingItemId) return

    try {
      await deleteItem({
        method: "DELETE",
      })
      toast({
        title: "Item Deleted",
        description: "Menu item has been successfully removed.",
      })
      setIsDeleteDialogOpen(false)
      setDeletingItemId(null)
      fetchItems({ method: "GET" })
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete item. Please try again.",
        variant: "destructive",
      })
    }
  }

  const openDeleteDialog = (itemId: string) => {
    setDeletingItemId(itemId)
    setIsDeleteDialogOpen(true)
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
                <h1 className="text-3xl font-bold text-foreground">Inventory Management</h1>
                <p className="text-muted-foreground">Manage menu items and stock levels</p>
              </div>
              <div className="flex items-center gap-4">
                <NotificationBell />
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogTrigger asChild>
                    <Button
                      onClick={() => {
                        setEditingItem(null)
                        setFormData({ name: "", description: "", price: "", category: "", stock: "", imageUrl: "" })
                        setImagePreview(null)
                      }}
                      className="bg-primary text-primary-foreground hover:bg-primary/90"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Add Item
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-card border-border max-w-2xl">
                    <DialogHeader>
                      <DialogTitle className="text-card-foreground">
                        {editingItem ? "Edit Item" : "Add New Item"}
                      </DialogTitle>
                      <DialogDescription className="text-muted-foreground">
                        {editingItem ? "Update menu item details" : "Create a new menu item or product"}
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="name" className="text-card-foreground">
                          Item Name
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
                        <Label htmlFor="description" className="text-card-foreground">
                          Description
                        </Label>
                        <Input
                          id="description"
                          value={formData.description}
                          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                          required
                          className="bg-input border-border text-foreground"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="price" className="text-card-foreground">
                            Price ($)
                          </Label>
                          <Input
                            id="price"
                            type="number"
                            step="0.01"
                            value={formData.price}
                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                            required
                            className="bg-input border-border text-foreground"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="stock" className="text-card-foreground">
                            Stock
                          </Label>
                          <Input
                            id="stock"
                            type="number"
                            value={formData.stock}
                            onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                            required
                            className="bg-input border-border text-foreground"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="category" className="text-card-foreground">
                          Category
                        </Label>
                        <Input
                          id="category"
                          value={formData.category}
                          onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                          required
                          className="bg-input border-border text-foreground"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="image" className="text-card-foreground">
                          Item Image
                        </Label>
                        <div className="flex items-center gap-4">
                          <Input
                            id="image"
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="bg-input border-border text-foreground"
                          />
                          <Button type="button" variant="outline" size="icon">
                            <Upload className="h-4 w-4" />
                          </Button>
                        </div>
                        {imagePreview && (
                          <div className="mt-2">
                            <img
                              src={imagePreview || "/placeholder.svg"}
                              alt="Preview"
                              className="h-32 w-32 object-cover rounded-lg border border-border"
                            />
                          </div>
                        )}
                      </div>
                      <Button type="submit" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                        {editingItem ? "Update Item" : "Create Item"}
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="text-card-foreground flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  All Items
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow className="border-border">
                      <TableHead className="text-card-foreground">Name</TableHead>
                      <TableHead className="text-card-foreground">Category</TableHead>
                      <TableHead className="text-card-foreground">Price</TableHead>
                      <TableHead className="text-card-foreground">Stock</TableHead>
                      <TableHead className="text-card-foreground">Status</TableHead>
                      <TableHead className="text-card-foreground">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items && items.length > 0 ? (
                      items.map((item) => (
                        <TableRow key={item.id} className="border-border">
                          <TableCell className="font-medium text-card-foreground">{item.name}</TableCell>
                          <TableCell className="text-muted-foreground">{item.category}</TableCell>
                          <TableCell className="text-card-foreground">${item.price.toFixed(2)}</TableCell>
                          <TableCell className="text-card-foreground">{item.stock}</TableCell>
                          <TableCell>
                            <span
                              className={`px-2 py-1 rounded-full text-xs font-medium ${
                                item.isAvailable ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"
                              }`}
                            >
                              {item.isAvailable ? "Available" : "Unavailable"}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}>
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" onClick={() => openDeleteDialog(item.id)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground">
                          No items found. Add your first item to get started.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent className="bg-card border-border">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-card-foreground">Are you sure?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              This action cannot be undone. This will permanently delete the menu item.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </ProtectedRoute>
  )
}
