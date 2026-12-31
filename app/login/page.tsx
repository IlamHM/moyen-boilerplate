"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { isFirebaseConfigured, signInWithEmail, setDemoSession, clearDemoSession } from "@/lib/auth"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { ArrowRight, Eye, EyeOff, Sparkles, TriangleAlert } from "lucide-react"

const roles = [
  { label: "Admin", value: "admin" },
  { label: "Editor", value: "editor" },
  { label: "Viewer", value: "viewer" },
]

export default function LoginPage() {
  const router = useRouter()
  const [showPassword, setShowPassword] = React.useState(false)
  const [role, setRole] = React.useState("editor")
  const [otp, setOtp] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const guardActive = isFirebaseConfigured()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    if (guardActive) {
      const form = e.target as HTMLFormElement
      const email = (form.elements.namedItem("email") as HTMLInputElement).value
      const password = (form.elements.namedItem("password") as HTMLInputElement).value
      try {
        await signInWithEmail(email, password)
        clearDemoSession()
        toast.success("Signed in")
        router.push("/dashboard")
      } catch {
        toast.error("Sign-in failed", {
          description: "Check your credentials and try again.",
        })
        setLoading(false)
      }
      return
    }
    toast.success("Signed in (demo)", { description: `Role: ${role}` })
    setTimeout(() => router.push("/dashboard"), 600)
  }

  // One-click demo access — no credentials, no Firebase round-trip. Marks a
  // sessionStorage flag so the auth guard admits this tab in Mode B.
  function handleDemoLogin() {
    setDemoSession()
    setLoading(true)
    toast.success("Signed in with demo account")
    setTimeout(() => router.push("/dashboard"), 600)
  }

  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 p-4">
      <Alert variant={guardActive ? "default" : "destructive"} className="w-full max-w-sm">
        <TriangleAlert />
        <AlertTitle>
          {guardActive
            ? "Auth guard active — Firebase sign-in required"
            : "DEMO ONLY — no real authentication"}
        </AlertTitle>
        <AlertDescription>
          {guardActive
            ? "Firebase is configured. Enter valid credentials or use the demo account below."
            : "Any credentials work and nothing is verified or stored. Replace this page with a real auth flow (e.g. Firebase Auth) before shipping."}
        </AlertDescription>
      </Alert>
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-xl">Welcome back</CardTitle>
          <CardDescription>
            Enter your credentials to access the dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">Email</Label>
              <InputGroup>
                <InputGroupInput
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  required
                />
              </InputGroup>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">Password</Label>
              <InputGroup>
                <InputGroupInput
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  required
                />
                <InputGroupAddon align="inline-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    onClick={() => setShowPassword((v) => !v)}
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </Button>
                </InputGroupAddon>
              </InputGroup>
            </div>
            <div className="flex flex-col gap-2">
              <Label>Sign in as</Label>
              <RadioGroup
                value={role}
                onValueChange={setRole}
                className="gap-2"
              >
                {roles.map((r) => (
                  <Label
                    key={r.value}
                    htmlFor={`role-${r.value}`}
                    className="flex items-center gap-2 font-normal"
                  >
                    <RadioGroupItem id={`role-${r.value}`} value={r.value} />
                    {r.label}
                  </Label>
                ))}
              </RadioGroup>
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? <Spinner className="size-4" /> : null}
              {loading ? "Signing in…" : "Sign in"}
              {!loading && <ArrowRight />}
            </Button>
            <div className="relative flex items-center gap-2">
              <Separator className="flex-1" />
              <span className="text-xs text-muted-foreground">or</span>
              <Separator className="flex-1" />
            </div>
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={handleDemoLogin}
            >
              <Sparkles />
              Continue with demo account
            </Button>
          </form>
          <Separator className="my-4" />
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="workspace">Workspace (Combobox)</Label>
              <Combobox items={roles}>
                <ComboboxInput id="workspace" placeholder="Select a role…" />
                <ComboboxContent>
                  <ComboboxList>
                    {roles.map((item) => (
                      <ComboboxItem key={item.value} value={item}>
                        {item.label}
                      </ComboboxItem>
                    ))}
                    <ComboboxEmpty>No roles found.</ComboboxEmpty>
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="otp">Two-factor code (InputOTP)</Label>
              <InputOTP id="otp" maxLength={6} value={otp} onChange={setOtp}>
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                </InputOTPGroup>
                <InputOTPSeparator />
                <InputOTPGroup>
                  <InputOTPSlot index={3} />
                  <InputOTPSlot index={4} />
                  <InputOTPSlot index={5} />
                </InputOTPGroup>
              </InputOTP>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex-col gap-3">
          <p className="text-xs text-muted-foreground">
            Press{" "}
            <KbdGroup>
              <Kbd>Enter</Kbd>
            </KbdGroup>{" "}
            to submit the form.
          </p>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" className="w-full">
                Need help?
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Forgot your password?</AlertDialogTitle>
                <AlertDialogDescription>
                  This is a demo login page — no real authentication is
                  performed. Contact your administrator in a real deployment.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction asChild>
                  <Link href="/">Back to landing</Link>
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          <p className="text-xs text-muted-foreground">
            No account?{" "}
            <Link href="/login" className="underline underline-offset-4">
              Back to login
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
