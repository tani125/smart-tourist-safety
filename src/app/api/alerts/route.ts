import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const status = searchParams.get('status')
    
    let alerts
    if (status) {
      alerts = await db.alert.findMany({
        where: { status: status as any },
        include: {
          tourist: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              nationality: true
            }
          },
          assignedToUser: {
            select: {
              id: true,
              name: true,
              badgeNumber: true,
              department: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      })
    } else {
      alerts = await db.alert.findMany({
        include: {
          tourist: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              nationality: true
            }
          },
          assignedToUser: {
            select: {
              id: true,
              name: true,
              badgeNumber: true,
              department: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      })
    }

    return NextResponse.json(alerts)
  } catch (error) {
    console.error('Error fetching alerts:', error)
    return NextResponse.json(
      { error: 'Failed to fetch alerts' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      type,
      severity,
      description,
      location,
      touristId
    } = body

    // Validate required fields
    if (!type || !severity || !location || !touristId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if tourist exists
    const tourist = await db.tourist.findUnique({
      where: { id: touristId }
    })

    if (!tourist) {
      return NextResponse.json(
        { error: 'Tourist not found' },
        { status: 404 }
      )
    }

    // Create the alert
    const alert = await db.alert.create({
      data: {
        type: type as any,
        severity: severity as any,
        description,
        location: JSON.stringify(location),
        touristId
      },
      include: {
        tourist: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            nationality: true
          }
        }
      }
    })

    // Update tourist's last location
    await db.tourist.update({
      where: { id: touristId },
      data: {
        lastLocation: JSON.stringify({
          ...location,
          timestamp: new Date().toISOString()
        })
      }
    })

    // TODO: Send real-time notification via WebSocket
    // This would notify all connected security personnel

    return NextResponse.json(alert, { status: 201 })
  } catch (error) {
    console.error('Error creating alert:', error)
    return NextResponse.json(
      { error: 'Failed to create alert' },
      { status: 500 }
    )
  }
}