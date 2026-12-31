"use client"

import { useTheme } from "next-themes"
import { MenubarRadioGroup, MenubarRadioItem } from "@/components/ui/menubar"

export function ViewOptions() {
  const { theme, setTheme } = useTheme()

  return (
    <MenubarRadioGroup value={theme ?? "system"} onValueChange={setTheme}>
      <MenubarRadioItem value="light">Light</MenubarRadioItem>
      <MenubarRadioItem value="dark">Dark</MenubarRadioItem>
      <MenubarRadioItem value="system">System</MenubarRadioItem>
    </MenubarRadioGroup>
  )
}
