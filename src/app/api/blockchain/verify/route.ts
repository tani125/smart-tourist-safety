import { NextRequest, NextResponse } from 'next/server'
import { blockchainService } from '@/lib/blockchain-service'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const {
      digitalId,
      name,
      email,
      nationality,
      passportNumber
    } = body

    // Validate required fields
    if (!digitalId || !name || !email || !nationality || !passportNumber) {
      return NextResponse.json(
        { error: 'Missing required fields for verification' },
        { status: 400 }
      )
    }

    // Verify identity on blockchain
    const isVerified = await blockchainService.verifyDigitalIdentity(
      digitalId,
      name,
      email,
      nationality,
      passportNumber
    )

    return NextResponse.json({
      success: true,
      isVerified,
      message: isVerified ? 'Identity verified successfully' : 'Identity verification failed'
    })

  } catch (error) {
    console.error('Error verifying blockchain identity:', error)
    return NextResponse.json(
      { 
        error: 'Failed to verify digital identity',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}