"use client"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Shield, MapPin } from 'lucide-react'
import { useI18n } from '@/components/i18n'
// Theme toggle shown in global header; not needed here

interface NavSwitchProps {
  currentPoliceSection?: 'alerts' | 'tourists' | 'map' | 'analytics'
  onPoliceSectionChange?: (section: 'alerts' | 'tourists' | 'map' | 'analytics') => void
}

export function NavSwitch({ currentPoliceSection, onPoliceSectionChange }: NavSwitchProps) {
  const { t } = useI18n()
  return (
    <Card className="mb-6">
      <CardContent className="p-4">
        <div className="mb-3 text-sm text-muted-foreground">
          {t('nav.brand')}
        </div>
        {onPoliceSectionChange && (
          <div className="mt-4 grid grid-cols-4 gap-2">
            <Button
              variant={currentPoliceSection === 'alerts' ? 'default' : 'outline'}
              className="h-9"
              onClick={() => onPoliceSectionChange('alerts')}
            >
              {t('nav.alerts')}
            </Button>
            <Button
              variant={currentPoliceSection === 'tourists' ? 'default' : 'outline'}
              className="h-9"
              onClick={() => onPoliceSectionChange('tourists')}
            >
              {t('nav.tourists')}
            </Button>
            <Button
              variant={currentPoliceSection === 'analytics' ? 'default' : 'outline'}
              className="h-9"
              onClick={() => onPoliceSectionChange('analytics')}
            >
              {t('nav.analytics')}
            </Button>
            <Button
              variant={currentPoliceSection === 'map' ? 'default' : 'outline'}
              className="h-9"
              onClick={() => onPoliceSectionChange('map')}
            >
              {t('nav.map')}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}