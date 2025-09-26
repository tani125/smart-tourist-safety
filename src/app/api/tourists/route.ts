import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { blockchainService } from '@/lib/blockchain-service'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const isOnline = searchParams.get('online')
    
    let tourists
    if (isOnline === 'true') {
      tourists = await db.tourist.findMany({
        where: { isOnline: true },
        include: {
          alerts: {
            where: {
              status: {
                in: ['PENDING', 'ASSIGNED', 'IN_PROGRESS']
              }
            },
            orderBy: {
              createdAt: 'desc'
            },
            take: 1
          },
          _count: {
            select: {
              alerts: true,
              incidents: true
            }
          }
        },
        orderBy: {
          updatedAt: 'desc'
        }
      })
    } else {
      tourists = await db.tourist.findMany({
        include: {
          alerts: {
            where: {
              status: {
                in: ['PENDING', 'ASSIGNED', 'IN_PROGRESS']
              }
            },
            orderBy: {
              createdAt: 'desc'
            },
            take: 1
          },
          _count: {
            select: {
              alerts: true,
              incidents: true
            }
          }
        },
        orderBy: {
          updatedAt: 'desc'
        }
      })
    }

    // Parse lastLocation for each tourist
    const touristsWithParsedLocation = tourists.map(tourist => ({
      ...tourist,
      lastLocation: tourist.lastLocation ? JSON.parse(tourist.lastLocation) : null
    }))

    return NextResponse.json(touristsWithParsedLocation)
  } catch (error) {
    console.error('Error fetching tourists:', error)
    return NextResponse.json(
      { error: 'Failed to fetch tourists' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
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
      walletAddress,
      createBlockchainIdentity
    } = body

    // Validate required fields
    if (!name || !email || !phone || !nationality || !emergencyContact || !emergencyPhone) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Validate wallet address if blockchain identity is requested
    if (createBlockchainIdentity && !walletAddress) {
      return NextResponse.json(
        { error: 'Wallet address is required for blockchain identity creation' },
        { status: 400 }
      )
    }

    // Check if tourist with email already exists
    const existingTourist = await db.tourist.findUnique({
      where: { email }
    })

    if (existingTourist) {
      return NextResponse.json(
        { error: 'Tourist with this email already exists' },
        { status: 409 }
      )
    }

    let digitalId = null
    let blockchainIdentity = null

    // Create blockchain identity if requested
    if (createBlockchainIdentity) {
      try {
        digitalId = await blockchainService.createDigitalIdentity({
          name,
          email,
          nationality,
          passportNumber,
          emergencyContact,
          emergencyPhone,
          walletAddress
        })

        // Get the created blockchain identity details
        blockchainIdentity = await blockchainService.getDigitalIdentity(digitalId)
      } catch (blockchainError) {
        console.error('Error creating blockchain identity:', blockchainError)
        // Continue with database creation even if blockchain fails
        // In production, you might want to handle this differently
      }
    }

    // Create the tourist in database
    const tourist = await db.tourist.create({
      data: {
        name,
        email,
        phone,
        nationality,
        passportNumber,
        digitalId,
        emergencyContact,
        emergencyPhone
      }
    })

    return NextResponse.json({
      tourist,
      blockchainIdentity,
      message: createBlockchainIdentity 
        ? 'Tourist created with blockchain digital identity' 
        : 'Tourist created successfully'
    }, { status: 201 })
  } catch (error) {
    console.error('Error creating tourist:', error)
    return NextResponse.json(
      { error: 'Failed to create tourist' },
      { status: 500 }
    )
  }
}