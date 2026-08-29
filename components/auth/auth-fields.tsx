"use client"

import { useState, type ComponentType, type ReactNode } from "react"
import Link from "next/link"
import { Eye, EyeOff, Loader2, Lock, type LucideProps } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"

type FieldProps = {
  id: string
  label: string
  icon: ComponentType<LucideProps>
  type?: string
  placeholder?: string
  required?: boolean
  value: string
  onChange: (value: string) => void
  autoComplete?: string
  extra?: ReactNode
  onFocus?: () => void
}

export function AuthField({
  id,
  label,
  icon: Icon,
  type = "text",
  placeholder,
  required,
  value,
  onChange,
  autoComplete,
  extra,
  onFocus,
}: FieldProps) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-[13px] font-medium">
        {label}
      </Label>
      <div className="relative">
        <Icon
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          id={id}
          type={type}
          placeholder={placeholder}
          required={required}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={onFocus}
          className="h-12 rounded-lg bg-card pl-10"
        />
      </div>
      {extra}
    </div>
  )
}

export function AuthPasswordField({
  id,
  label,
  value,
  onChange,
  required,
  autoComplete,
  extra,
  onFocus,
  minLength,
  placeholder = "Enter your password",
}: Omit<FieldProps, "icon" | "type"> & { minLength?: number }) {
  const [visible, setVisible] = useState(false)

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={id} className="text-[13px] font-medium">
          {label}
        </Label>
        {extra}
      </div>
      <div className="relative">
        <Lock
          className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          id={id}
          type={visible ? "text" : "password"}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={onFocus}
          placeholder={placeholder}
          className="h-12 rounded-lg bg-card px-10"
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-sm p-1 text-muted-foreground hover:text-foreground"
          aria-label={visible ? "Hide Password" : "Show Password"}
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    </div>
  )
}

export function GoogleButton({
  onClick,
  disabled,
  loading,
  label,
}: {
  onClick: () => void
  disabled?: boolean
  loading?: boolean
  label: string
}) {
  return (
    <Button
      type="button"
      variant="outline"
      className="h-12 w-full rounded-lg"
      onClick={onClick}
      disabled={disabled}
    >
      {loading ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          Connecting…
        </>
      ) : (
        <>
          <svg className="size-4" viewBox="0 0 24 24" aria-hidden>
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          {label}
        </>
      )}
    </Button>
  )
}

export function AuthDivider({ label = "OR" }: { label?: string }) {
  return (
    <div className="flex items-center gap-3 py-1">
      <span className="h-px flex-1 bg-border" />
      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {label}
      </span>
      <span className="h-px flex-1 bg-border" />
    </div>
  )
}

export function AuthFooter({
  prompt,
  href,
  linkLabel,
}: {
  prompt: string
  href: string
  linkLabel: string
}) {
  return (
    <p className="pt-1 text-center text-sm text-muted-foreground">
      {prompt}{" "}
      <Link
        href={href}
        className="font-semibold text-primary underline-offset-4 hover:underline"
      >
        {linkLabel}
      </Link>
    </p>
  )
}
