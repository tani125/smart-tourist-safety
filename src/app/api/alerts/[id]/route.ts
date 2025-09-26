import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { status, assignedTo, resolution } = body

    // Find the alert first
    const existingAlert = await db.alert.findUnique({
      where: { id: params.id },
      include: { tourist: true }
    })

    if (!existingAlert) {
      return NextResponse.json(
        { error: 'Alert not found' },
        { status: 404 }
      )
    }

    // Update the alert
    const updatedAlert = await db.alert.update({
      where: { id: params.id },
      data: {
        ...(status && { status: status as any }),
        ...(assignedTo && { assignedTo }),
        ...(resolution && { 
          incident: {
            create: {
              touristId: existingAlert.touristId,
              title: `${existingAlert.type} - ${existingAlert.tourist.name}`,
              description: existingAlert.description || '',
              resolution,
              resolvedBy: assignedTo,
              resolvedAt: new Date()
            }
          }
        })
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
        },
        assignedToUser: {
          select: {
            id: true,
            name: true,
            badgeNumber: true,
            department: true
          }
        }
      }
    })

    // TODO: Send real-time notification via WebSocket
    // This would notify relevant parties about the status change

    return NextResponse.json(updatedAlert)
  } catch (error) {
    console.error('Error updating alert:', error)
    return NextResponse.json(
      { error: 'Failed to update alert' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check if alert exists
    const existingAlert = await db.alert.findUnique({
      where: { id: params.id }
    })

    if (!existingAlert) {
      return NextResponse.json(
        { error: 'Alert not found' },
        { status: 404 }
      )
    }

    // Delete the alert
    await db.alert.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'Alert deleted successfully' })
  } catch (error) {
    console.error('Error deleting alert:', error)
    return NextResponse.json(
      { error: 'Failed to delete alert' },
      { status: 500 }
    )
  }
}