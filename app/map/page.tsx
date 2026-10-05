"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { AppShell } from "@/components/app-shell"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { MapPin } from "lucide-react"

// Leaflet is browser-only; the view component handles its own CSS import.
const MapView = dynamic(
  () => import("@/components/map-view").then((m) => m.MapView),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-full w-full items-center justify-center">
        <Skeleton className="h-full w-full rounded-none" />
      </div>
    ),
  }
)

const locations = [
  {
    id: 1,
    name: "Jakarta HQ",
    description: "Main office — operations & support",
    lat: -6.2088,
    lng: 106.8456,
    status: "active",
  },
  {
    id: 2,
    name: "Bandung Branch",
    description: "Regional branch — West Java",
    lat: -6.9175,
    lng: 107.6191,
    status: "active",
  },
  {
    id: 3,
    name: "Surabaya Branch",
    description: "Regional branch — East Java",
    lat: -7.2575,
    lng: 112.7521,
    status: "maintenance",
  },
  {
    id: 4,
    name: "Denpasar Node",
    description: "Satellite node — Bali",
    lat: -8.6705,
    lng: 115.2126,
    status: "planned",
  },
]

const statusVariant = {
  active: "secondary",
  maintenance: "outline",
  planned: "destructive",
} as const

export default function MapPage() {
  const [selectedId, setSelectedId] = React.useState<number | undefined>(1)
  const selected = locations.find((l) => l.id === selectedId)

  return (
    <AppShell
      title="Map"
      description="Workspace locations on an interactive Leaflet map."
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card className="overflow-hidden p-0">
          <div className="h-[480px] w-full">
            <MapView
              points={locations}
              center={[-6.9, 110.5]}
              zoom={6}
              selectedId={selectedId}
            />
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Locations</CardTitle>
            <CardDescription>Select a point to highlight it</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <ScrollArea className="h-[400px] pr-3">
              <div className="flex flex-col gap-2">
                {locations.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setSelectedId(l.id)}
                    className={
                      l.id === selectedId
                        ? "flex flex-col gap-1 rounded-md border-2 border-primary p-3 text-left"
                        : "flex flex-col gap-1 rounded-md border p-3 text-left"
                    }
                  >
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium">{l.name}</span>
                      <Badge variant={statusVariant[l.status as keyof typeof statusVariant]}>
                        {l.status}
                      </Badge>
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {l.description}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="size-3" />
                      {l.lat.toFixed(3)}, {l.lng.toFixed(3)}
                    </span>
                  </button>
                ))}
              </div>
            </ScrollArea>
            {selected && (
              <Button
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() =>
                  window.open(
                    `https://www.openstreetmap.org/?mlat=${selected.lat}&mlon=${selected.lng}#map=13/${selected.lat}/${selected.lng}`,
                    "_blank",
                    "noopener"
                  )
                }
              >
                View {selected.name} on OpenStreetMap
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  )
}
