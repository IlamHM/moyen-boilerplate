"use client"

import * as React from "react"
import { toast } from "sonner"
import { AppShell } from "@/components/app-shell"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Toggle } from "@/components/ui/toggle"
import { Button } from "@/components/ui/button"
import { CalendarIcon, PanelLeft } from "lucide-react"
import { DatePicker, DateRangePicker } from "@/components/date-picker"
import type { DateRange } from "react-day-picker"
import { ImageField } from "@/components/image-field"
import { useSearchParams } from "next/navigation"

const timezones = [
  { label: "WIB (Jakarta)", value: "asia/jakarta" },
  { label: "WITA (Makassar)", value: "asia/makassar" },
  { label: "WIT (Jayapura)", value: "asia/jayapura" },
]

export default function SettingsPage() {
  // useSearchParams requires a Suspense boundary during static prerender.
  return (
    <React.Suspense fallback={null}>
      <SettingsContent />
    </React.Suspense>
  )
}

function SettingsContent() {
  const searchParams = useSearchParams()
  const tab = searchParams.get("tab") ?? "profile"
  const [name, setName] = React.useState("Ayu Pratama")
  const [date, setDate] = React.useState<Date | undefined>(new Date())
  const [twoFactor, setTwoFactor] = React.useState(true)
  const [avatar, setAvatar] = React.useState<string | null>(null)
  const [joinedRange, setJoinedRange] = React.useState<DateRange | undefined>(
    undefined
  )

  return (
    <AppShell title="Settings" description="Manage your profile and workspace preferences.">
      <Tabs defaultValue={tab}>
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>
                Fields, inputs, textareas, selects, and switches.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <ImageField
                id="avatar"
                label="Avatar"
                description="PNG, JPG, WEBP or GIF up to 5 MB."
                value={avatar}
                onChange={setAvatar}
              />
              <Field>
                <FieldLabel htmlFor="name">Display name</FieldLabel>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
                <FieldDescription>This is how teammates will see you.</FieldDescription>
                <FieldError />
              </Field>
              <Field>
                <FieldLabel htmlFor="bio">Bio</FieldLabel>
                <Textarea id="bio" placeholder="Tell us about yourself…" />
                <FieldDescription>Max 280 characters.</FieldDescription>
              </Field>
              <Field>
                <FieldLabel htmlFor="renewal">Workspace renewal</FieldLabel>
                <DatePicker
                  value={date}
                  onChange={setDate}
                  placeholder="Pick your billing anniversary"
                />
                <FieldDescription>Pick your billing anniversary.</FieldDescription>
              </Field>
            </CardContent>
          </Card>
        </TabsContent>


        <TabsContent value="preferences" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Preferences</CardTitle>
              <CardDescription>Selects, switches, collapsibles, and a sheet.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <Label htmlFor="tz">Timezone</Label>
                <Select defaultValue="asia/jakarta">
                  <SelectTrigger id="tz" className="w-64">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {timezones.map((t) => (
                      <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <Label htmlFor="2fa">Two-factor authentication</Label>
                  <p className="text-xs text-muted-foreground">
                    Require a code at each sign-in.
                  </p>
                </div>
                <Switch id="2fa" checked={twoFactor} onCheckedChange={setTwoFactor} />
              </div>
              <Separator />
              <div className="flex flex-col gap-2">
                <Label>Joined between</Label>
                <div className="max-w-64">
                  <DateRangePicker
                    value={joinedRange}
                    onChange={setJoinedRange}
                    placeholder="Filter by join date"
                  />
                </div>
              </div>
              <Separator />
              <Collapsible>
                <CollapsibleTrigger asChild>
                  <Button variant="outline" size="sm">
                    <CalendarIcon /> Schedule digest
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="pt-3 text-sm text-muted-foreground">
                  We send a weekly summary every Monday at 09:00 in your local timezone.
                </CollapsibleContent>
              </Collapsible>
              <div className="flex items-center gap-2">
                <span className="text-sm">Density:</span>
                <Toggle size="sm" variant="outline" pressed defaultPressed aria-label="Compact density">
                  Compact
                </Toggle>
              </div>
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm">
                    <PanelLeft /> Open sheet
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Session details</SheetTitle>
                    <SheetDescription>
                      This side panel is a demo of the Sheet component.
                    </SheetDescription>
                  </SheetHeader>
                </SheetContent>
              </Sheet>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advanced" className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Advanced</CardTitle>
              <CardDescription>Dialogs, drawers, and resizable panels.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">Delete workspace…</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Are you absolutely sure?</DialogTitle>
                      <DialogDescription>
                        This demo action does nothing. In production this would be
                        destructive and irreversible.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <DialogClose asChild>
                        <Button variant="outline">Cancel</Button>
                      </DialogClose>
                      <DialogClose asChild>
                        <Button variant="destructive" onClick={() => toast.error("Deleted (demo)")}>
                          Delete
                        </Button>
                      </DialogClose>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
                <Drawer>
                  <DrawerTrigger asChild>
                    <Button variant="outline" size="sm">Open drawer</Button>
                  </DrawerTrigger>
                  <DrawerContent>
                    <DrawerHeader>
                      <DrawerTitle>Mobile drawer</DrawerTitle>
                      <DrawerDescription>
                        A bottom-sheet style drawer, great for mobile layouts.
                      </DrawerDescription>
                    </DrawerHeader>
                    <DrawerFooter>
                      <DrawerClose asChild>
                        <Button>Done</Button>
                      </DrawerClose>
                    </DrawerFooter>
                  </DrawerContent>
                </Drawer>
              </div>
              <div className="min-h-48 rounded-lg border">
                <ResizablePanelGroup orientation="horizontal">
                  <ResizablePanel defaultSize={50}>
                    <div className="flex h-full items-center justify-center p-4 text-sm text-muted-foreground">
                      Panel A
                    </div>
                  </ResizablePanel>
                  <ResizableHandle withHandle />
                  <ResizablePanel defaultSize={50}>
                    <div className="flex h-full items-center justify-center p-4 text-sm text-muted-foreground">
                      Panel B
                    </div>
                  </ResizablePanel>
                </ResizablePanelGroup>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </AppShell>
  )
}

