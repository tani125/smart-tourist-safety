"use client"

import { useI18n } from "@/components/i18n"

export function HeaderTagline() {
  const { t } = useI18n()
  return (
    <div className="flex-1 text-center">
      <div className="text-xl md:text-2xl font-extrabold leading-tight">
        {t("app.title")}
      </div>
      <div className="text-xs md:text-sm text-muted-foreground">
        {t("app.subtitle")}
      </div>
    </div>
  )
}


