"use client"

import * as React from "react"
import * as SwitchPrimitives from "@radix-ui/react-switch"
import { cn } from "@/lib/utils"
import "../pay/looks.css";

// before: 뒤에 bg-primary·bg-secondary 를 바로 붙이지 않는다(2026-12-28) — Tailwind 가 globals.css 의 :where(.bg-primary, .bg-electric) 규칙까지 ::before 로 한 벌 더 만들어,
// 사이트의 모든 .bg-electric 단추와 상자 앞에 빈 칸이 하나씩 끼었다(글이 간격만큼 오른쪽으로 밀리고, 홈의 시즌 배너는 글이 가운데로 갔다).
const Switch = React.forwardRef<
 React.ElementRef<typeof SwitchPrimitives.Root>,
 React.ComponentPropsWithoutRef<typeof SwitchPrimitives.Root>
>(({ className, ...props }, ref) => (
 <SwitchPrimitives.Root
 className={cn(
 "peer relative inline-flex h-11 w-12 shrink-0 cursor-pointer items-center rounded-full bg-transparent before:absolute before:inset-x-0 before:inset-y-2 before:rounded-full before:border before:border-border before:bg-[hsl(var(--secondary))] data-[state=checked]:before:border-primary data-[state=checked]:before:bg-[hsl(var(--primary))] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50",
 className
 )}
 {...props}
 ref={ref}
 >
 <SwitchPrimitives.Thumb
 className={cn(
 "pointer-events-none relative ml-1 block h-5 w-5 rounded-full bg-foreground shadow-sm pay-ring-0 data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"
 )}
 />
 </SwitchPrimitives.Root>
))
Switch.displayName = SwitchPrimitives.Root.displayName

export { Switch }
