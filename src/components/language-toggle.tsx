"use client"

import { useI18n, type Locale } from "./i18n"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export function LanguageToggle() {
  const { locale, setLocale } = useI18n()
  return (
    <Select value={locale} onValueChange={(v) => setLocale(v as Locale)}>
      <SelectTrigger className="w-28 h-8 text-xs">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="en">English</SelectItem>
        <SelectItem value="hi">हिन्दी</SelectItem>
        <SelectItem value="mr">मराठी</SelectItem>
        <SelectItem value="kn">ಕನ್ನಡ</SelectItem>
      </SelectContent>
    </Select>
  )
}


