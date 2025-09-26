"use client"

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Shield, Wallet, CheckCircle, AlertTriangle, Copy, ExternalLink } from 'lucide-react'
import { blockchainService } from '@/lib/blockchain-service'

interface BlockchainDigitalIdProps {
  touristData?: {
    name: string
    email: string
    nationality: string
    passportNumber?: string
    emergencyContact: string
    emergencyPhone: string
  }
  onDigitalIdCreated?: (digitalId: string) => void
}

interface BlockchainIdentity {
  digitalId: string
  name: string
  email: string
  nationality: string
  passportNumber: string
  emergencyContact: string
  emergencyPhone: string
  walletAddress: string
  createdAt: number
  isActive: boolean
  identityHash: string
}

export function BlockchainDigitalId({ touristData, onDigitalIdCreated }: BlockchainDigitalIdProps) {
  const [walletAddress, setWalletAddress] = useState<string>('')
  const [isConnected, setIsConnected] = useState<boolean>(false)
  const [isCreating, setIsCreating] = useState<boolean>(false)
  const [blockchainIdentity, setBlockchainIdentity] = useState<BlockchainIdentity | null>(null)
  const [isVerifying, setIsVerifying] = useState<boolean>(false)
  const [isVerified, setIsVerified] = useState<boolean>(false)
  const [networkInfo, setNetworkInfo] = useState<any>(null)
  const [balance, setBalance] = useState<string>('0')
  const [error, setError] = useState<string>('')
  const [success, setSuccess] = useState<string>('')

  useEffect(() => {
    checkWalletConnection()
    loadNetworkInfo()
  }, [])

  const checkWalletConnection = async () => {
    try {
      const currentAddress = await blockchainService.getCurrentWalletAddress()
      if (currentAddress) {
        setWalletAddress(currentAddress)
        setIsConnected(true)
        loadWalletBalance(currentAddress)
      }
    } catch (error) {
      console.error('Error checking wallet connection:', error)
    }
  }

  const loadNetworkInfo = async () => {
    try {
      const info = await blockchainService.getNetworkInfo()
      setNetworkInfo(info)
    } catch (error) {
      console.error('Error loading network info:', error)
    }
  }

  const loadWalletBalance = async (address: string) => {
    try {
      const walletBalance = await blockchainService.getWalletBalance(address)
      setBalance(walletBalance)
    } catch (error) {
      console.error('Error loading wallet balance:', error)
    }
  }

  const connectWallet = async () => {
    try {
      setError('')
      const address = await blockchainService.connectWallet()
      setWalletAddress(address)
      setIsConnected(true)
      setSuccess('Wallet connected successfully!')
      loadWalletBalance(address)
    } catch (error) {
      setError(`Failed to connect wallet: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  const createDigitalIdentity = async () => {
    if (!touristData) {
      setError('Tourist data is required to create digital identity')
      return
    }

    if (!isConnected) {
      setError('Please connect your wallet first')
      return
    }

    setIsCreating(true)
    setError('')
    setSuccess('')

    try {
      const digitalId = await blockchainService.createDigitalIdentity({
        ...touristData,
        walletAddress
      })

      // Load the created identity
      const identity = await blockchainService.getDigitalIdentity(digitalId)
      setBlockchainIdentity(identity)
      
      setSuccess('Digital identity created successfully on blockchain!')
      onDigitalIdCreated?.(digitalId)
    } catch (error) {
      setError(`Failed to create digital identity: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsCreating(false)
    }
  }

  const verifyIdentity = async () => {
    if (!blockchainIdentity || !touristData) {
      setError('No blockchain identity to verify')
      return
    }

    setIsVerifying(true)
    setError('')

    try {
      const verified = await blockchainService.verifyDigitalIdentity(
        blockchainIdentity.digitalId,
        touristData.name,
        touristData.email,
        touristData.nationality,
        touristData.passportNumber || ''
      )
      
      setIsVerified(verified)
      
      if (verified) {
        setSuccess('Identity verified successfully on blockchain!')
      } else {
        setError('Identity verification failed')
      }
    } catch (error) {
      setError(`Failed to verify identity: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsVerifying(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setSuccess('Copied to clipboard!')
    setTimeout(() => setSuccess(''), 2000)
  }

  const viewOnExplorer = () => {
    if (!walletAddress) return
    
    const explorerUrl = networkInfo?.name?.toLowerCase().includes('mumbai') 
      ? `https://mumbai.polygonscan.com/address/${walletAddress}`
      : `https://polygonscan.com/address/${walletAddress}`
    
    window.open(explorerUrl, '_blank')
  }

  return (
    <div className="space-y-6">
      {/* Wallet Connection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Wallet className="h-5 w-5" />
            <span>Wallet Connection</span>
          </CardTitle>
          <CardDescription>
            Connect your wallet to create and manage blockchain digital identities
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!isConnected ? (
            <Button onClick={connectWallet} className="w-full">
              <Wallet className="h-4 w-4 mr-2" />
              Connect Wallet
            </Button>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Connected Address:</Label>
                <div className="flex items-center space-x-2">
                  <Badge variant="outline" className="text-xs">
                    {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(walletAddress)}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={viewOnExplorer}
                  >
                    <ExternalLink className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <Label>Balance:</Label>
                <Badge variant="secondary">
                  {balance} MATIC
                </Badge>
              </div>

              {networkInfo && (
                <div className="flex items-center justify-between">
                  <Label>Network:</Label>
                  <Badge variant="outline">
                    {networkInfo.name} (Chain ID: {networkInfo.chainId})
                  </Badge>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Digital Identity Creation */}
      {touristData && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Shield className="h-5 w-5" />
              <span>Blockchain Digital Identity</span>
            </CardTitle>
            <CardDescription>
              Create a secure, immutable digital identity on the Polygon blockchain
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {!blockchainIdentity ? (
              <Button
                onClick={createDigitalIdentity}
                disabled={!isConnected || isCreating}
                className="w-full"
              >
                {isCreating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Creating Digital Identity...
                  </>
                ) : (
                  <>
                    <Shield className="h-4 w-4 mr-2" />
                    Create Blockchain Digital Identity
                  </>
                )}
              </Button>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Digital ID:</Label>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs">
                      {blockchainIdentity.digitalId}
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(blockchainIdentity.digitalId)}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <Label>Status:</Label>
                  <Badge variant={blockchainIdentity.isActive ? "default" : "secondary"}>
                    {blockchainIdentity.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>

                <div className="flex items-center justify-between">
                  <Label>Created:</Label>
                  <Badge variant="outline">
                    {new Date(blockchainIdentity.createdAt * 1000).toLocaleDateString()}
                  </Badge>
                </div>

                <div className="flex items-center justify-between">
                  <Label>Identity Hash:</Label>
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs">
                      {blockchainIdentity.identityHash.slice(0, 10)}...
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(blockchainIdentity.identityHash)}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                <Button
                  onClick={verifyIdentity}
                  disabled={isVerifying}
                  variant="outline"
                  className="w-full"
                >
                  {isVerifying ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2"></div>
                      Verifying...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Verify Identity
                    </>
                  )}
                </Button>

                {isVerified && (
                  <Alert className="border-green-200 bg-green-50">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-green-800">
                      Identity verified successfully on blockchain!
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Error and Success Messages */}
      {error && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            {error}
          </AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            {success}
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}