import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    // Get current date start and end
    const today = new Date()
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate())
    const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)

    // Get total tourists count
    const totalTourists = await db.tourist.count()

    // Get online tourists count
    const onlineTourists = await db.tourist.count({
      where: { isOnline: true }
    })

    // Get active alerts count (not resolved)
    const activeAlerts = await db.alert.count({
      where: {
        status: {
          in: ['PENDING', 'ASSIGNED', 'IN_PROGRESS']
        }
      }
    })

    // Get resolved incidents today
    const resolvedToday = await db.incident.count({
      where: {
        resolvedAt: {
          gte: todayStart,
          lt: todayEnd
        }
      }
    })

    // Get alerts by severity
    const alertsBySeverity = await db.alert.groupBy({
      by: ['severity'],
      where: {
        status: {
          in: ['PENDING', 'ASSIGNED', 'IN_PROGRESS']
        }
      },
      _count: {
        severity: true
      }
    })

    // Get alerts by type
    const alertsByType = await db.alert.groupBy({
      by: ['type'],
      where: {
        status: {
          in: ['PENDING', 'ASSIGNED', 'IN_PROGRESS']
        }
      },
      _count: {
        type: true
      }
    })

    // Get recent alerts (last 24 hours)
    const recentAlerts = await db.alert.findMany({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
        }
      },
      include: {
        tourist: {
          select: {
            id: true,
            name: true,
            nationality: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 10
    })

    // Get incident resolution times (average)
    const incidents = await db.incident.findMany({
      where: {
        resolvedAt: {
          not: null
        }
      },
      select: {
        createdAt: true,
        resolvedAt: true
      }
    })

    const averageResolutionTime = incidents.length > 0 
      ? incidents.reduce((acc, incident) => {
          const resolutionTime = incident.resolvedAt!.getTime() - incident.createdAt.getTime()
          return acc + resolutionTime
        }, 0) / incidents.length
      : 0

    const stats = {
      totalTourists,
      onlineTourists,
      activeAlerts,
      resolvedToday,
      alertsBySeverity: alertsBySeverity.reduce((acc, item) => {
        acc[item.severity] = item._count.severity
        return acc
      }, {} as Record<string, number>),
      alertsByType: alertsByType.reduce((acc, item) => {
        acc[item.type] = item._count.type
        return acc
      }, {} as Record<string, number>),
      recentAlerts,
      averageResolutionTime: Math.round(averageResolutionTime / 1000 / 60), // in minutes
      incidentCount: incidents.length
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error('Error fetching stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    )
  }
}