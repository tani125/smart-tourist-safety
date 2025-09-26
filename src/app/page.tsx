"use client"

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { MapPin, Users, AlertTriangle, Shield, Clock, CheckCircle, XCircle } from 'lucide-react'
import { NavSwitch } from '@/components/nav-switch'
import InteractiveMap from '@/components/interactive-map'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend, LabelList, LineChart, Line } from 'recharts'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useI18n } from '@/components/i18n'

interface AlertData {
  id: string
  type: string
  severity: string
  status: string
  description: string
  touristName: string
  location: { lat: number; lng: number }
  createdAt: string
}

interface TouristData {
  id: string
  name: string
  nationality: string
  isOnline: boolean
  lastLocation?: { lat: number; lng: number }
}

export default function Home() {
  const { t } = useI18n()
  const [policeSection, setPoliceSection] = useState<'alerts' | 'tourists' | 'map' | 'analytics'>('alerts')
  const [alerts, setAlerts] = useState<AlertData[]>([])
  const [tourists, setTourists] = useState<TouristData[]>([])
  const [selectedAlert, setSelectedAlert] = useState<AlertData | null>(null)
  const [focusLocation, setFocusLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [highlightTouristId, setHighlightTouristId] = useState<string | null>(null)
  const [selectedTouristId, setSelectedTouristId] = useState<string | null>(null)
  const [selectedStatusAnchor, setSelectedStatusAnchor] = useState<string | null>(null)
  const [selectedCity, setSelectedCity] = useState<string>('All India')
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'>('ALL')
  const [touristSeverityFilter, setTouristSeverityFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'>('ALL')
  const [stats, setStats] = useState({
    totalTourists: 0,
    activeAlerts: 0,
    onlineTourists: 0,
    resolvedToday: 0
  })

  // Simulate real-time data updates
  useEffect(() => {
    // Build tourists first so we can reference their names in alerts
    const CITIES: Array<{ name: string; lat: number; lng: number }> = [
      { name: 'Delhi', lat: 28.6139, lng: 77.2090 },
      { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
      { name: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
      { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
      { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
      { name: 'Hyderabad', lat: 17.3850, lng: 78.4867 },
      { name: 'Jaipur', lat: 26.9124, lng: 75.7873 },
      { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
      { name: 'Pune', lat: 18.5204, lng: 73.8567 },
      { name: 'Kochi', lat: 9.9312, lng: 76.2673 },
      { name: 'Guwahati', lat: 26.1445, lng: 91.7362 },
      { name: 'Varanasi', lat: 25.3176, lng: 82.9739 },
      { name: 'Goa', lat: 15.2993, lng: 74.1240 },
      { name: 'Srinagar', lat: 34.0837, lng: 74.7973 },
      { name: 'Bhopal', lat: 23.2599, lng: 77.4126 },
    ]

    function jitter(base: number, delta: number) {
      return base + (Math.random() * 2 - 1) * delta
    }

    const mockTourists: TouristData[] = []
    let idCounter = 1
    for (const city of CITIES) {
      const count = 12 + Math.floor(Math.random() * 9) // 12-20 per city
      for (let i = 0; i < count; i++) {
        mockTourists.push({
          id: String(idCounter++),
          name: `${city.name} Visitor ${i + 1}`,
          nationality: 'India',
          isOnline: Math.random() > 0.25,
          lastLocation: { lat: jitter(city.lat, 0.05), lng: jitter(city.lng, 0.05) }
        })
      }
    }

    // Now create alerts that reference actual tourist names so Tourist Tracking can group by severity
    const pick = (idx: number) => mockTourists[idx % mockTourists.length]
    const mockAlerts: AlertData[] = [
      { id: '1', type: 'PANIC_BUTTON', severity: 'CRITICAL', status: 'PENDING', description: 'Immediate assistance required', touristName: pick(0).name, location: pick(0).lastLocation!, createdAt: new Date().toISOString() },
      { id: '2', type: 'MEDICAL_EMERGENCY', severity: 'HIGH', status: 'ASSIGNED', description: 'Medical emergency reported', touristName: pick(25).name, location: pick(25).lastLocation!, createdAt: new Date(Date.now() - 5 * 60_000).toISOString() },
      { id: '3', type: 'GEO_FENCE_BREACH', severity: 'MEDIUM', status: 'IN_PROGRESS', description: 'Entered restricted area', touristName: pick(50).name, location: pick(50).lastLocation!, createdAt: new Date(Date.now() - 10 * 60_000).toISOString() },
      { id: '4', type: 'THEFT', severity: 'MEDIUM', status: 'PENDING', description: 'Theft incident reported', touristName: pick(75).name, location: pick(75).lastLocation!, createdAt: new Date(Date.now() - 20 * 60_000).toISOString() },
      { id: '5', type: 'PANIC_BUTTON', severity: 'HIGH', status: 'PENDING', description: 'Suspicious activity nearby', touristName: pick(100).name, location: pick(100).lastLocation!, createdAt: new Date(Date.now() - 30 * 60_000).toISOString() },
      { id: '6', type: 'MEDICAL_EMERGENCY', severity: 'LOW', status: 'RESOLVED', description: 'Minor injury assistance', touristName: pick(125).name, location: pick(125).lastLocation!, createdAt: new Date(Date.now() - 60 * 60_000).toISOString() },
      { id: '7', type: 'GEO_FENCE_BREACH', severity: 'HIGH', status: 'IN_PROGRESS', description: 'Left assigned zone', touristName: pick(150).name, location: pick(150).lastLocation!, createdAt: new Date(Date.now() - 90 * 60_000).toISOString() },
      { id: '8', type: 'PANIC_BUTTON', severity: 'CRITICAL', status: 'PENDING', description: 'Personal safety threat reported', touristName: pick(175).name, location: pick(175).lastLocation!, createdAt: new Date(Date.now() - 2 * 60_000).toISOString() },
      { id: '9', type: 'THEFT', severity: 'MEDIUM', status: 'ASSIGNED', description: 'Wallet stolen near market', touristName: pick(200).name, location: pick(200).lastLocation!, createdAt: new Date(Date.now() - 15 * 60_000).toISOString() },
      { id: '10', type: 'MEDICAL_EMERGENCY', severity: 'HIGH', status: 'PENDING', description: 'Severe dehydration symptoms', touristName: pick(225).name, location: pick(225).lastLocation!, createdAt: new Date(Date.now() - 25 * 60_000).toISOString() },
      { id: '11', type: 'GEO_FENCE_BREACH', severity: 'LOW', status: 'IN_PROGRESS', description: 'Strayed from designated route', touristName: pick(250).name, location: pick(250).lastLocation!, createdAt: new Date(Date.now() - 35 * 60_000).toISOString() },
      { id: '12', type: 'PANIC_BUTTON', severity: 'HIGH', status: 'PENDING', description: 'Harassment complaint', touristName: pick(275).name, location: pick(275).lastLocation!, createdAt: new Date(Date.now() - 45 * 60_000).toISOString() },
      { id: '13', type: 'MEDICAL_EMERGENCY', severity: 'MEDIUM', status: 'ASSIGNED', description: 'Minor allergic reaction', touristName: pick(300).name, location: pick(300).lastLocation!, createdAt: new Date(Date.now() - 55 * 60_000).toISOString() },
      { id: '14', type: 'THEFT', severity: 'HIGH', status: 'IN_PROGRESS', description: 'Phone snatched at station', touristName: pick(325).name, location: pick(325).lastLocation!, createdAt: new Date(Date.now() - 65 * 60_000).toISOString() },
      { id: '15', type: 'GEO_FENCE_BREACH', severity: 'MEDIUM', status: 'PENDING', description: 'Restricted temple area breached', touristName: pick(350).name, location: pick(350).lastLocation!, createdAt: new Date(Date.now() - 75 * 60_000).toISOString() },
      { id: '16', type: 'PANIC_BUTTON', severity: 'CRITICAL', status: 'ASSIGNED', description: 'Immediate danger at crowded area', touristName: pick(375).name, location: pick(375).lastLocation!, createdAt: new Date(Date.now() - 85 * 60_000).toISOString() },
      { id: '17', type: 'MEDICAL_EMERGENCY', severity: 'LOW', status: 'PENDING', description: 'Lost medication, needs assistance', touristName: pick(400).name, location: pick(400).lastLocation!, createdAt: new Date(Date.now() - 95 * 60_000).toISOString() },
      { id: '18', type: 'THEFT', severity: 'MEDIUM', status: 'ASSIGNED', description: 'Bag missing at beach', touristName: pick(425).name, location: pick(425).lastLocation!, createdAt: new Date(Date.now() - 105 * 60_000).toISOString() },
    ]

    setAlerts(mockAlerts)
    setTourists(mockTourists)
    setStats({
      totalTourists: mockTourists.length,
      activeAlerts: mockAlerts.filter(a => a.status !== 'RESOLVED').length,
      onlineTourists: mockTourists.filter(t => t.isOnline).length,
      resolvedToday: 2
    })

    // Simulate real-time updates
    const interval = setInterval(() => {
      // Randomly update tourist online status
      setTourists(prev => {
        const updatedTourists = prev.map(tourist => ({
          ...tourist,
          isOnline: Math.random() > 0.3
        }))
        
        // Update stats based on the updated tourists
        setStats(prevStats => ({
          ...prevStats,
          onlineTourists: updatedTourists.filter(t => t.isOnline).length
        }))
        
        return updatedTourists
      })
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'bg-red-500'
      case 'HIGH': return 'bg-orange-500'
      case 'MEDIUM': return 'bg-yellow-500'
      case 'LOW': return 'bg-green-500'
      default: return 'bg-gray-500'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-red-100 text-red-800'
      case 'ASSIGNED': return 'bg-blue-100 text-blue-800'
      case 'IN_PROGRESS': return 'bg-yellow-100 text-yellow-800'
      case 'RESOLVED': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const handleAssignAlert = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId 
        ? { ...alert, status: 'ASSIGNED' }
        : alert
    ))
  }
  const severityRank = (sev: string) => {
    switch (sev) {
      case 'CRITICAL': return 3
      case 'HIGH': return 2
      case 'MEDIUM': return 1
      case 'LOW': return 0
      default: return -1
    }
  }

  const getLatestAlertForTourist = (touristName: string): AlertData | undefined => {
    const list = alerts.filter(a => a.touristName === touristName)
    if (list.length === 0) return undefined
    return list.slice().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]
  }

  const groupedTourists = (() => {
    const groups: Record<string, Array<{ tourist: TouristData; alert?: AlertData }>> = {}
    for (const t of tourists) {
      const latest = getLatestAlertForTourist(t.name)
      const key = latest?.status ?? 'NO_ALERT'
      if (!groups[key]) groups[key] = []
      groups[key].push({ tourist: t, alert: latest })
    }
    // sort within each group by severity desc then name
    Object.keys(groups).forEach(k => {
      groups[k].sort((a, b) => {
        const ar = severityRank(a.alert?.severity ?? 'LOW')
        const br = severityRank(b.alert?.severity ?? 'LOW')
        if (ar !== br) return br - ar
        return a.tourist.name.localeCompare(b.tourist.name)
      })
    })
    return groups
  })()

  // Analytics dataset: counts of ACTIVE alerts by status (with translated labels)
  const statusCounts = (() => {
    const active = alerts.filter(a => a.status !== 'RESOLVED')
    const map = new Map<string, number>()
    active.forEach(a => {
      map.set(a.status, (map.get(a.status) || 0) + 1)
    })
    const order = ['PENDING','ASSIGNED','IN_PROGRESS']
    const result = order.map(name => ({ name, label: t(`status.${name}`), value: map.get(name) || 0 }))
    // If all zero, fallback to previous logic to avoid empty pie
    return result.some(x => x.value > 0)
      ? result
      : Array.from(map.entries()).map(([name, value]) => ({ name, label: t(`status.${name}`), value }))
  })()

  const severityCounts = (() => {
    const map = new Map<string, number>()
    Object.values(groupedTourists).forEach(entries => {
      entries.forEach(({ alert }) => {
        const sev = alert?.severity || 'LOW'
        map.set(sev, (map.get(sev) || 0) + 1)
      })
    })
    const order = ['CRITICAL','HIGH','MEDIUM','LOW']
    return order.map(sev => ({ name: sev, value: map.get(sev) || 0 }))
  })()

  // Helper: city name from coordinates (nearest among known)
  function nearestCityName(lat: number, lng: number): string {
    const cities = [
      { name: 'Delhi', lat: 28.6139, lng: 77.2090 },
      { name: 'Mumbai', lat: 19.0760, lng: 72.8777 },
      { name: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
      { name: 'Chennai', lat: 13.0827, lng: 80.2707 },
      { name: 'Kolkata', lat: 22.5726, lng: 88.3639 },
      { name: 'Hyderabad', lat: 17.3850, lng: 78.4867 },
      { name: 'Jaipur', lat: 26.9124, lng: 75.7873 },
      { name: 'Pune', lat: 18.5204, lng: 73.8567 },
      { name: 'Ahmedabad', lat: 23.0225, lng: 72.5714 },
      { name: 'Kochi', lat: 9.9312, lng: 76.2673 },
      { name: 'Guwahati', lat: 26.1445, lng: 91.7362 },
      { name: 'Varanasi', lat: 25.3176, lng: 82.9739 },
      { name: 'Goa', lat: 15.2993, lng: 74.1240 },
      { name: 'Srinagar', lat: 34.0837, lng: 74.7973 },
      { name: 'Bhopal', lat: 23.2599, lng: 77.4126 },
    ]
    let best = cities[0]
    let bestDist = Number.MAX_VALUE
    for (const c of cities) {
      const d = Math.hypot(lat - c.lat, lng - c.lng)
      if (d < bestDist) { bestDist = d; best = c }
    }
    return best.name
  }

  // By-month series (minor vs serious)
  const byMonthData = (() => {
    const months = Array.from({ length: 12 }, (_, i) => ({
      name: new Date(2025, i, 1).toLocaleString(undefined, { month: 'short' }),
      minor: 0,
      serious: 0,
    }))
    for (const a of alerts) {
      const dt = new Date(a.createdAt)
      const m = dt.getMonth()
      const serious = a.severity === 'CRITICAL' || a.severity === 'HIGH'
      if (serious) months[m].serious += 1; else months[m].minor += 1
    }
    return months
  })()

  // Location distribution (top cities)
  const locationBars = (() => {
    const map = new Map<string, number>()
    alerts.forEach(a => {
      const city = nearestCityName(a.location.lat, a.location.lng)
      map.set(city, (map.get(city) || 0) + 1)
    })
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6)
  })()

  // KPIs for tourists tab
  const daysSinceIncident = (() => {
    if (alerts.length === 0) return 0
    const latest = alerts.slice().sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]
    const diffMs = Date.now() - new Date(latest.createdAt).getTime()
    return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)))
  })()
  const incidentsThisYear = alerts.filter(a => new Date(a.createdAt).getFullYear() === new Date().getFullYear()).length
  const onlineRate = Math.round((tourists.filter(t=>t.isOnline).length / Math.max(1, tourists.length)) * 100)

  const handleResolveAlert = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId 
        ? { ...alert, status: 'RESOLVED' }
        : alert
    ))
  }

  

  return (
    <div className="min-h-dvh bg-background p-4">
      <div className="max-w-7xl mx-auto">
        {/* Navigation */}
        <NavSwitch
          currentPoliceSection={policeSection}
          onPoliceSectionChange={setPoliceSection}
        />
        
        {/* Header removed: title now shown in navbar */}

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('kpi.total')}</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalTourists}</div>
              <p className="text-xs text-muted-foreground">{t('kpi.registered')}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('kpi.activeAlerts')}</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.activeAlerts}</div>
              <p className="text-xs text-muted-foreground">{t('kpi.requireAttention')}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('kpi.online')}</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.onlineTourists}</div>
              <p className="text-xs text-muted-foreground">{t('kpi.currentlyActive')}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('kpi.resolved')}</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.resolvedToday}</div>
              <p className="text-xs text-muted-foreground">{t('kpi.incidentsResolved')}</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content controlled by navbar */}
        <Tabs value={policeSection} className="space-y-4">

          <TabsContent value="alerts" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Alerts List */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <CardTitle>{t('alerts.title')}</CardTitle>
                      <CardDescription>{t('alerts.subtitle')}</CardDescription>
                    </div>
                    <div className="shrink-0">
                      <ToggleGroup
                        type="single"
                        value={severityFilter}
                        onValueChange={(v) => setSeverityFilter((v || 'ALL') as any)}
                        variant="outline"
                        size="sm"
                        className="whitespace-nowrap"
                      >
                        <ToggleGroupItem value="ALL" className="px-4 py-1.5">{t('severity.ALL')}</ToggleGroupItem>
                        <ToggleGroupItem value="CRITICAL" className="px-4 py-1.5">{t('severity.CRITICAL')}</ToggleGroupItem>
                        <ToggleGroupItem value="HIGH" className="px-4 py-1.5">{t('severity.HIGH')}</ToggleGroupItem>
                        <ToggleGroupItem value="MEDIUM" className="px-4 py-1.5">{t('severity.MEDIUM')}</ToggleGroupItem>
                        <ToggleGroupItem value="LOW" className="px-4 py-1.5">{t('severity.LOW')}</ToggleGroupItem>
                      </ToggleGroup>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-4">
                      {(severityFilter === 'ALL' ? alerts : alerts.filter(a => a.severity === severityFilter)).map((alert) => (
                        <Alert key={alert.id} className="cursor-pointer hover:bg-accent" 
                               onClick={() => setSelectedAlert(alert)}>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <div className={`w-3 h-3 rounded-full ${getSeverityColor(alert.severity)}`} />
                              <div>
                                <AlertDescription className="font-medium">
                                  {alert.touristName} - {alert.type.replace('_', ' ')}
                                </AlertDescription>
                                <p className="text-sm text-muted-foreground mt-1">{alert.description}</p>
                              </div>
                            </div>
                            <div className="flex flex-col items-end space-y-1">
                              <Badge className={getStatusColor(alert.status)}>
                                {alert.status}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {new Date(alert.createdAt).toLocaleTimeString()}
                              </span>
                            </div>
                          </div>
                        </Alert>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>

              {/* Alert Details */}
              <Card>
                <CardHeader>
                  <CardTitle>{t('alerts.details')}</CardTitle>
                  <CardDescription>{t('alerts.detailsSubtitle')}</CardDescription>
                </CardHeader>
                <CardContent>
                  {selectedAlert ? (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium">{t('label.touristName')}</label>
                          <p className="text-lg">{selectedAlert.touristName}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium">{t('label.alertType')}</label>
                          <p className="text-lg">{selectedAlert.type.replace('_', ' ')}</p>
                        </div>
                        <div>
                          <label className="text-sm font-medium">{t('label.severity')}</label>
                          <Badge className={getSeverityColor(selectedAlert.severity)}>
                            {selectedAlert.severity}
                          </Badge>
                        </div>
                        <div>
                          <label className="text-sm font-medium">{t('label.status')}</label>
                          <Badge className={getStatusColor(selectedAlert.status)}>
                            {selectedAlert.status}
                          </Badge>
                        </div>
                        <div className="col-span-2">
                          <label className="text-sm font-medium">{t('label.blockchainId')}</label>
                          <div className="flex items-center space-x-2 mt-1">
                            <Badge variant="outline" className="text-xs">
                              TDI_john.smith@email.com_123456789
                            </Badge>
                            <Badge variant="secondary" className="text-xs">
                              <Shield className="h-3 w-3 mr-1" />
                              {t('label.verified')}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium">{t('label.description')}</label>
                        <p className="mt-1">{selectedAlert.description}</p>
                      </div>

                      <div>
                        <label className="text-sm font-medium">{t('label.location')}</label>
                        <div className="flex items-center space-x-2 mt-1">
                          <MapPin className="h-4 w-4" />
                          <span>{selectedAlert.location.lat.toFixed(4)}, {selectedAlert.location.lng.toFixed(4)}</span>
                        </div>
                      </div>

                      <div className="flex space-x-2 pt-4">
                        {selectedAlert.status === 'PENDING' && (
                          <Button onClick={() => handleAssignAlert(selectedAlert.id)}>
                            {t('btn.assign')}
                          </Button>
                        )}
                        {selectedAlert.status === 'ASSIGNED' && (
                          <Button onClick={() => handleResolveAlert(selectedAlert.id)}>
                            {t('btn.resolve')}
                          </Button>
                        )}
                        <Button variant="outline" onClick={() => {
                          setFocusLocation(selectedAlert.location)
                          setPoliceSection('map')
                        }}>
                          {t('btn.viewOnMap')}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center text-gray-500 py-8">
                      {t('alerts.selectPrompt')}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="tourists" className="space-y-6">
            <div className="flex items-center justify-start gap-4 flex-wrap">
              <div className="text-sm text-muted-foreground">{t('filter.city')}</div>
              <Select value={selectedCity} onValueChange={setSelectedCity}>
                <SelectTrigger className="w-56">
                  <SelectValue placeholder="City" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All India">All India</SelectItem>
                  <SelectItem value="Delhi">Delhi</SelectItem>
                  <SelectItem value="Mumbai">Mumbai</SelectItem>
                  <SelectItem value="Bengaluru">Bengaluru</SelectItem>
                  <SelectItem value="Chennai">Chennai</SelectItem>
                  <SelectItem value="Kolkata">Kolkata</SelectItem>
                  <SelectItem value="Hyderabad">Hyderabad</SelectItem>
                  <SelectItem value="Jaipur">Jaipur</SelectItem>
                  <SelectItem value="Ahmedabad">Ahmedabad</SelectItem>
                  <SelectItem value="Pune">Pune</SelectItem>
                  <SelectItem value="Kochi">Kochi</SelectItem>
                  <SelectItem value="Guwahati">Guwahati</SelectItem>
                  <SelectItem value="Varanasi">Varanasi</SelectItem>
                  <SelectItem value="Goa">Goa</SelectItem>
                  <SelectItem value="Srinagar">Srinagar</SelectItem>
                  <SelectItem value="Bhopal">Bhopal</SelectItem>
                </SelectContent>
              </Select>
              <div className="ml-auto md:ml-0">
                <ToggleGroup
                  type="single"
                  value={touristSeverityFilter}
                  onValueChange={(v) => setTouristSeverityFilter((v || 'ALL') as any)}
                  variant="outline"
                  size="sm"
                  className="whitespace-nowrap"
                >
                  <ToggleGroupItem value="ALL" className="px-4 py-1.5">{t('severity.ALL')}</ToggleGroupItem>
                  <ToggleGroupItem value="CRITICAL" className="px-4 py-1.5">{t('severity.CRITICAL')}</ToggleGroupItem>
                  <ToggleGroupItem value="HIGH" className="px-4 py-1.5">{t('severity.HIGH')}</ToggleGroupItem>
                  <ToggleGroupItem value="MEDIUM" className="px-4 py-1.5">{t('severity.MEDIUM')}</ToggleGroupItem>
                  <ToggleGroupItem value="LOW" className="px-4 py-1.5">{t('severity.LOW')}</ToggleGroupItem>
                </ToggleGroup>
              </div>
            </div>

            {Object.entries(groupedTourists).map(([status, entries]) => (
              <Card key={status}>
              <CardHeader>
                  <CardTitle>{status === 'NO_ALERT' ? t('group.noRecentAlertsTitle') : `${t(`status.${status}`)} ${t('label.tourists')}`}</CardTitle>
                  <CardDescription>
                    {status === 'NO_ALERT' ? t('group.noRecentAlertsDesc') : t('group.groupedByStatusDesc')}
                  </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {entries
                      .filter(({ tourist }) => selectedCity === 'All India' ? true : (tourist.lastLocation ? nearestCityName(tourist.lastLocation.lat, tourist.lastLocation.lng) === selectedCity : false))
                      .filter(({ alert }) => touristSeverityFilter === 'ALL' ? true : (alert?.severity === touristSeverityFilter))
                      .map(({ tourist, alert }) => (
                      <Card
                        key={tourist.id}
                        data-tourist-id={tourist.id}
                        className={`hover:shadow-md transition-shadow cursor-pointer ${highlightTouristId === tourist.id ? 'ring-2 ring-primary' : ''}`}
                        onClick={() => setSelectedTouristId(tourist.id)}
                      >
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium">{tourist.name}</h3>
                          <div className={`w-2 h-2 rounded-full ${tourist.isOnline ? 'bg-green-500' : 'bg-gray-400'}`} />
                        </div>
                        <p className="text-sm text-gray-600 mb-2">
                          {tourist.lastLocation
                            ? nearestCityName(tourist.lastLocation.lat, tourist.lastLocation.lng)
                            : t('label.noLocation')}
                        </p>
                        <div className="flex items-center justify-between text-xs">
                          <span className={tourist.isOnline ? 'text-green-600' : 'text-gray-500'}>
                            {tourist.isOnline ? t('label.online') : t('label.offline')}
                          </span>
                          {tourist.lastLocation && (
                            <span className="text-gray-500">
                              <MapPin className="h-3 w-3 inline mr-1" />
                              {t('label.locationTracked')}
                            </span>
                          )}
                        </div>
                          {alert && (
                            <div className="mt-3 text-xs">
                              <span className={`px-2 py-0.5 rounded ${getStatusColor(alert.status)}`}>{alert.status}</span>
                              <span className="ml-2">{alert.type.replace('_',' ')} • {alert.severity}</span>
                            </div>
                          )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
            ))}

            <Dialog open={!!selectedTouristId} onOpenChange={(open) => !open && setSelectedTouristId(null)}>
              <DialogContent>
                {(() => {
                  const touristSel = tourists.find(x => x.id === selectedTouristId)
                  if (!touristSel) return null
                  const a = getLatestAlertForTourist(touristSel.name)
                  return (
                    <>
                      <DialogHeader>
                        <DialogTitle>{touristSel.name}</DialogTitle>
                        <DialogDescription>
                          {touristSel.lastLocation
                            ? nearestCityName(touristSel.lastLocation.lat, touristSel.lastLocation.lng)
                            : t('label.noLocation')}
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-2 text-sm">
                        <div>
                          <span className="font-medium">{t('label.statusShort')}</span> {touristSel.isOnline ? t('label.online') : t('label.offline')}
                        </div>
                        {touristSel.lastLocation && (
                          <div>
                            <span className="font-medium">{t('label.lastLocation')}</span> {touristSel.lastLocation.lat.toFixed(4)}, {touristSel.lastLocation.lng.toFixed(4)}
                          </div>
                        )}
                        {a ? (
                          <div className="mt-2">
                            <div className="font-medium mb-1">Latest Alert</div>
                            <div className="flex items-center gap-2">
                              <span className={`px-2 py-0.5 rounded ${getStatusColor(a.status)}`}>{a.status}</span>
                              <span>{a.type.replace('_',' ')} • {a.severity}</span>
                            </div>
                            <div className="text-muted-foreground mt-1">{a.description}</div>
                            <div className="text-xs text-muted-foreground">{new Date(a.createdAt).toLocaleString()}</div>
                          </div>
                        ) : (
                          <div className="text-muted-foreground">{t('msg.noRecentAlerts')}</div>
                        )}
                        <div className="pt-2">
                          <Button variant="outline" onClick={() => {
                            if (touristSel.lastLocation) setFocusLocation(touristSel.lastLocation)
                            setPoliceSection('map')
                          }}>
                            {t('btn.viewOnMap')}
                          </Button>
                        </div>
                      </div>
                    </>
                  )
                })()}
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* Analytics Tab - duplicates the above analytics but in its own view */}
          <TabsContent value="analytics" className="space-y-6">
            {/* KPI Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-muted-foreground">Days since an incident</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-5xl font-bold">{daysSinceIncident}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-muted-foreground">Incidents this year</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold">{incidentsThisYear}</div>
                  <div className="text-xs text-muted-foreground">based on alert records</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm text-muted-foreground">Online rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-4xl font-bold">{onlineRate}%</div>
                  <div className="text-xs text-muted-foreground">currently active</div>
                </CardContent>
              </Card>
            </div>

            {/* Analytics Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="col-span-1">
                <CardHeader>
                  <CardTitle>{t('analytics.byStatus')}</CardTitle>
                  <CardDescription>{t('analytics.byStatusDesc')}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={{}} className="aspect-auto h-48">
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie data={statusCounts} dataKey="value" nameKey="label" outerRadius={70} labelLine={false}>
                          {statusCounts.map((entry, index) => (
                            <Cell key={`cell-analytics-${index}`} fill={["#22c55e","#f59e0b","#3b82f6","#ef4444","#6b7280"][index % 5]} />
                          ))}
                        </Pie>
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Legend verticalAlign="bottom" height={24} />
                      </PieChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>

              <Card className="col-span-1 lg:col-span-2">
                <CardHeader>
                  <CardTitle>{t('analytics.byMonth')}</CardTitle>
                  <CardDescription>{t('analytics.byMonthDesc')}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={{}} className="aspect-auto h-48">
                    <ResponsiveContainer>
                      <BarChart data={byMonthData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis allowDecimals={false} />
                        <Bar dataKey="minor" name={t('legend.minor')} fill="#22c55e" stackId="a" radius={[4,4,0,0]} />
                        <Bar dataKey="serious" name={t('legend.serious')} fill="#2563eb" stackId="a" radius={[4,4,0,0]} />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Legend verticalAlign="bottom" height={24} />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>

              <Card className="col-span-1">
                <CardHeader>
                  <CardTitle>{t('analytics.topLocations')}</CardTitle>
                  <CardDescription>{t('analytics.topLocationsDesc')}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={{}} className="aspect-auto h-48">
                    <ResponsiveContainer>
                      <BarChart data={locationBars} layout="vertical" margin={{ left: 24 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" allowDecimals={false} hide />
                        <YAxis type="category" dataKey="name" width={90} />
                        <Bar dataKey="value" fill="#f59e0b" radius={[0,4,4,0]}>
                          <LabelList dataKey="value" position="right" />
                        </Bar>
                        <ChartTooltip content={<ChartTooltipContent />} />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="map" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Live Map View</CardTitle>
                <CardDescription>Real-time tourist locations and alert zones</CardDescription>
              </CardHeader>
              <CardContent>
                <InteractiveMap
                  alerts={alerts}
                  tourists={tourists}
                  focusLocation={focusLocation}
                  onTouristClick={(id) => {
                    setHighlightTouristId(id)
                    setPoliceSection('tourists')
                    // Allow DOM to render then scroll
                    setTimeout(() => {
                      const el = document.querySelector(`[data-tourist-id="${id}"]`)
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth', block: 'center' })
                      }
                    }, 0)
                  }}
                />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}