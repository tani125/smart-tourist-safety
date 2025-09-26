import { NextRequest, NextResponse } from 'next/server'
import { blockchainService } from '@/lib/blockchain-service'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action } = body

    if (action === 'connect') {
      // Connect wallet
      const walletAddress = await blockchainService.connectWallet()
      
      return NextResponse.json({
        success: true,
        walletAddress,
        message: 'Wallet connected successfully'
      })
    }

    if (action === 'getBalance') {
      const { walletAddress } = body
      
      if (!walletAddress) {
        return NextResponse.json(
          { error: 'Wallet address is required' },
          { status: 400 }
        )
      }

      const balance = await blockchainService.getWalletBalance(walletAddress)
      
      return NextResponse.json({
        success: true,
        balance,
        walletAddress
      })
    }

    if (action === 'getCurrentAddress') {
      const currentAddress = await blockchainService.getCurrentWalletAddress()
      
      if (!currentAddress) {
        return NextResponse.json(
          { error: 'No wallet connected' },
          { status: 400 }
        )
      }

      return NextResponse.json({
        success: true,
        walletAddress: currentAddress
      })
    }

    return NextResponse.json(
      { error: 'Invalid action specified' },
      { status: 400 }
    )

  } catch (error) {
    console.error('Error in wallet operation:', error)
    return NextResponse.json(
      { 
        error: 'Failed to perform wallet operation',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    // Get network information
    const networkInfo = await blockchainService.getNetworkInfo()
    
    return NextResponse.json({
      success: true,
      networkInfo
    })

  } catch (error) {
    console.error('Error getting network info:', error)
    return NextResponse.json(
      { 
        error: 'Failed to get network information',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}