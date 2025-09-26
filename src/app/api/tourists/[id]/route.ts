import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const tourist = await db.tourist.findUnique({
      where: { id: params.id },
      include: {
        alerts: {
          orderBy: {
            createdAt: 'desc'
          },
          take: 10
        },
        incidents: {
          orderBy: {
            createdAt: 'desc'
          },
          take: 5
        },
        _count: {
          select: {
            alerts: true,
            incidents: true,
            locations: true
          }
        }
      }
    })

    if (!tourist) {
      return NextResponse.json(
        { error: 'Tourist not found' },
        { status: 404 }
      )
    }

    // Parse lastLocation
    const touristWithParsedLocation = {
      ...tourist,
      lastLocation: tourist.lastLocation ? JSON.parse(tourist.lastLocation) : null
    }

    return NextResponse.json(touristWithParsedLocation)
  } catch (error) {
    console.error('Error fetching tourist:', error)
    return NextResponse.json(
      { error: 'Failed to fetch tourist' },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const { 
      name, 
      email, 
      phone, 
      nationality, 
      passportNumber, 
      emergencyContact, 
      emergencyPhone,
      isOnline,
      lastLocation 
    } = body

    // Check if tourist exists
    const existingTourist = await db.tourist.findUnique({
      where: { id: params.id }
    })

    if (!existingTourist) {
      return NextResponse.json(
        { error: 'Tourist not found' },
        { status: 404 }
      )
    }

    // Check if email is being changed and already exists
    if (email && email !== existingTourist.email) {
      const emailExists = await db.tourist.findUnique({
        where: { email }
      })

      if (emailExists) {
        return NextResponse.json(
          { error: 'Tourist with this email already exists' },
          { status: 409 }
        )
      }
    }

    // Update the tourist
    const updateData: any = {}
    if (name !== undefined) updateData.name = name
    if (email !== undefined) updateData.email = email
    if (phone !== undefined) updateData.phone = phone
    if (nationality !== undefined) updateData.nationality = nationality
    if (passportNumber !== undefined) updateData.passportNumber = passportNumber
    if (emergencyContact !== undefined) updateData.emergencyContact = emergencyContact
    if (emergencyPhone !== undefined) updateData.emergencyPhone = emergencyPhone
    if (isOnline !== undefined) updateData.isOnline = isOnline
    if (lastLocation !== undefined) updateData.lastLocation = JSON.stringify(lastLocation)

    const updatedTourist = await db.tourist.update({
      where: { id: params.id },
      data: updateData
    })

    // If location is provided, create a location history entry
    if (lastLocation && lastLocation.lat && lastLocation.lng) {
      await db.location.create({
        data: {
          touristId: params.id,
          latitude: lastLocation.lat,
          longitude: lastLocation.lng,
          accuracy: lastLocation.accuracy || null,
          timestamp: new Date()
        }
      })
    }

    return NextResponse.json(updatedTourist)
  } catch (error) {
    console.error('Error updating tourist:', error)
    return NextResponse.json(
      { error: 'Failed to update tourist' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Check if tourist exists
    const existingTourist = await db.tourist.findUnique({
      where: { id: params.id }
    })

    if (!existingTourist) {
      return NextResponse.json(
        { error: 'Tourist not found' },
        { status: 404 }
      )
    }

    // Delete the tourist (this will also delete related records due to cascade)
    await db.tourist.delete({
      where: { id: params.id }
    })

    return NextResponse.json({ message: 'Tourist deleted successfully' })
  } catch (error) {
    console.error('Error deleting tourist:', error)
    return NextResponse.json(
      { error: 'Failed to delete tourist' },
      { status: 500 }
    )
  }
}