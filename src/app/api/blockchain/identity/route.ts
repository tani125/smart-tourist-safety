import { NextRequest, NextResponse } from 'next/server'
import { blockchainService } from '@/lib/blockchain-service'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      name,
      email,
      nationality,
      passportNumber,
      emergencyContact,
      emergencyPhone,
      walletAddress
    } = body

    // Validate required fields
    if (!name || !email || !nationality || !emergencyContact || !emergencyPhone || !walletAddress) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Create digital identity on blockchain
    const digitalId = await blockchainService.createDigitalIdentity({
      name,
      email,
      nationality,
      passportNumber,
      emergencyContact,
      emergencyPhone,
      walletAddress
    })

    return NextResponse.json({
      success: true,
      digitalId,
      message: 'Digital identity created successfully on blockchain'
    })

  } catch (error) {
    console.error('Error creating blockchain identity:', error)
    return NextResponse.json(
      { 
        error: 'Failed to create digital identity',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const digitalId = searchParams.get('digitalId')
    const walletAddress = searchParams.get('walletAddress')

    if (digitalId) {
      // Get specific identity by digital ID
      const identity = await blockchainService.getDigitalIdentity(digitalId)
      
      if (!identity) {
        return NextResponse.json(
          { error: 'Digital identity not found' },
          { status: 404 }
        )
      }

      return NextResponse.json({
        success: true,
        identity
      })
    }

    if (walletAddress) {
      // Get digital ID by wallet address
      const digitalId = await blockchainService.getDigitalIdByWallet(walletAddress)
      
      if (!digitalId) {
        return NextResponse.json(
          { error: 'No digital identity found for this wallet address' },
          { status: 404 }
        )
      }

      // Get full identity details
      const identity = await blockchainService.getDigitalIdentity(digitalId)
      
      return NextResponse.json({
        success: true,
        digitalId,
        identity
      })
    }

    // Get total identities count
    const totalIdentities = await blockchainService.getTotalIdentities()
    
    return NextResponse.json({
      success: true,
      totalIdentities
    })

  } catch (error) {
    console.error('Error fetching blockchain identity:', error)
    return NextResponse.json(
      { 
        error: 'Failed to fetch digital identity',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}