import Link from "next/link"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { AspectRatio } from "@/components/ui/aspect-ratio"
import {
  Avatar,
  AvatarFallback,
} from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { Empty, EmptyContent, EmptyDescription, EmptyTitle } from "@/components/ui/empty"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { ArrowRight } from "lucide-react"

const features = [
  {
    title: "Production-ready",
    description:
      "Preconfigured Next.js App Router, TypeScript, Tailwind CSS v4, and a theme provider with dark mode.",
  },
  {
    title: "52 UI components",
    description:
      "Every shadcn-style primitive you need: tables, charts, sidebar shell, combobox, command palette, and more.",
  },
  {
    title: "Docs-first workflow",
    description:
      "RULES, PROJECT_STATE, and CHANGELOG_AI docs keep every change auditable across sessions.",
  },
]

const testimonials = [
  {
    quote: "The kitchen-sink pages made it trivial to audit every component before shipping.",
    name: "Ayu P.",
    initials: "AP",
  },
  {
    quote: "Docs-first protocol means I never lose context between sessions.",
    name: "Budi S.",
    initials: "BS",
  },
  {
    quote: "Sidebar shell + charts out of the box saved me a week of work.",
    name: "Citra L.",
    initials: "CL",
  },
]

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Avatar className="size-8">
              <AvatarFallback>MB</AvatarFallback>
            </Avatar>
            <span>My Boilerplate</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button variant="ghost" asChild>
              <Link href="/login">Log in</Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard">
                Get started <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto w-full max-w-6xl px-4 py-16 text-center md:py-24">
          <Badge variant="secondary" className="mb-4">
            v1.0 · Next.js App Router
          </Badge>
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight md:text-6xl">
            Ship your next product on a boilerplate that has everything
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-balance text-muted-foreground">
            Landing, auth, dashboard, data, and settings pages — exercising all 52 UI
            components so you can verify the kit end to end.
          </p>
          <div className="mt-8 flex items-center justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/dashboard">
                Explore the dashboard <ArrowRight />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/login">View login page</Link>
            </Button>
          </div>
          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <span>Toggle dark mode with</span>
            <KbdGroup>
              <Kbd>d</Kbd>
            </KbdGroup>
          </div>
        </section>

        <Separator />

        <section id="features" className="mx-auto w-full max-w-6xl px-4 py-16">
          <div className="grid gap-6 md:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title}>
                <CardHeader>
                  <CardTitle>{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Progress value={72} />
                </CardContent>
              </Card>
            ))}
          </div>
        </section>



        <section className="mx-auto w-full max-w-6xl px-4 pb-16">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>What you get</CardTitle>
                <CardDescription>
                  Tabs, toggle groups, avatars, and more — all themed consistently.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="overview">
                  <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="details">Details</TabsTrigger>
                  </TabsList>
                  <TabsContent value="overview" className="mt-4 text-sm text-muted-foreground">
                    A full component library based on shadcn-style primitives, wired into
                    the Tailwind v4 theme tokens.
                  </TabsContent>
                  <TabsContent value="details" className="mt-4">
                    <div className="flex flex-wrap items-center gap-4">
                      <ToggleGroup type="multiple" variant="outline">
                        <ToggleGroupItem value="bold" aria-label="Toggle bold">
                          Bold
                        </ToggleGroupItem>
                        <ToggleGroupItem value="italic" aria-label="Toggle italic">
                          Italic
                        </ToggleGroupItem>
                      </ToggleGroup>
                      <Switch aria-label="Email notifications" defaultChecked />
                      <div className="flex items-center -space-x-2">
                        {["AP", "BS", "CL"].map((initials) => (
                          <Avatar key={initials} className="size-8 border-2 border-background">
                            <AvatarFallback>{initials}</AvatarFallback>
                          </Avatar>
                        ))}
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Preview</CardTitle>
                <CardDescription>Aspect-ratio media frame and skeleton loading.</CardDescription>
              </CardHeader>
              <CardContent>
                <AspectRatio ratio={16 / 9} className="rounded-lg border bg-muted">
                  <Skeleton className="size-full rounded-lg" />
                </AspectRatio>
              </CardContent>
              <CardFooter>
                <p className="text-xs text-muted-foreground">
                  Replace the skeleton with your hero image or video.
                </p>
              </CardFooter>
            </Card>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 pb-16">
          <h2 className="mb-6 text-center text-2xl font-bold tracking-tight">
            Trusted by builders
          </h2>
          <Carousel className="mx-auto max-w-md">
            <CarouselContent>
              {testimonials.map((t) => (
                <CarouselItem key={t.name}>
                  <Card>
                    <CardContent className="flex flex-col items-center gap-4 pt-6 text-center">
                      <Avatar>
                        <AvatarFallback>{t.initials}</AvatarFallback>
                      </Avatar>
                      <p className="text-sm text-muted-foreground">“{t.quote}”</p>
                      <p className="text-sm font-medium">{t.name}</p>
                    </CardContent>
                  </Card>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </section>

        <section id="faq" className="mx-auto w-full max-w-3xl px-4 pb-16">
          <h2 className="mb-6 text-center text-2xl font-bold tracking-tight">
            Frequently asked questions
          </h2>
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger>Is it ready for production?</AccordionTrigger>
              <AccordionContent>
                Yes. The boilerplate builds cleanly and every component is exercised by
                the demo pages.
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger>How do I verify all components?</AccordionTrigger>
              <AccordionContent>
                Browse the landing, login, dashboard, users, and settings pages. Every
                one of the 52 components appears at least once.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
          <Alert className="mt-6">
            <AlertTitle>Heads up</AlertTitle>
            <AlertDescription>
              This is a demo build. Authentication is mocked and no real data is stored.
            </AlertDescription>
          </Alert>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-4 px-4 py-8 text-sm text-muted-foreground">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink asChild>
                  <Link href="/">Home</Link>
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Landing</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hover:text-foreground">Login</Link>
            <Link href="/dashboard" className="hover:text-foreground">Dashboard</Link>
            <Link href="/users" className="hover:text-foreground">Users</Link>
            <Link href="/settings" className="hover:text-foreground">Settings</Link>
          </div>
          <p>© {new Date().getFullYear()} My Boilerplate. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}

