import { ethers } from 'ethers'
import { 
  getContract, 
  getWeb3Provider, 
  getEthersProvider, 
  connectToMetaMask,
  getBlockchainConfig,
  isValidAddress
} from './blockchain'

export interface TouristIdentityData {
  name: string
  email: string
  nationality: string
  passportNumber?: string
  emergencyContact: string
  emergencyPhone: string
  walletAddress: string
}

export interface BlockchainIdentity {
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

export class BlockchainService {
  private contract: ethers.Contract | null = null
  private provider: ethers.Provider | null = null
  private signer: ethers.Signer | null = null

  constructor() {
    this.initializeContract()
  }

  private async initializeContract() {
    try {
      this.provider = getEthersProvider()
      this.signer = await this.getSigner()
      this.contract = await getContract()
    } catch (error) {
      console.error('Failed to initialize blockchain service:', error)
    }
  }

  private async getSigner(): Promise<ethers.Signer> {
    if (typeof window !== 'undefined' && window.ethereum) {
      // Browser environment - use MetaMask
      await connectToMetaMask()
      return this.provider!.getSigner()
    } else {
      // Server environment - use private key
      const config = getBlockchainConfig()
      if (config.privateKey) {
        return new ethers.Wallet(config.privateKey, this.provider!)
      } else {
        throw new Error('No private key configured for server environment')
      }
    }
  }

  /**
   * Create a new digital identity on the blockchain
   */
  async createDigitalIdentity(data: TouristIdentityData): Promise<string> {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized')
      }

      // Validate wallet address
      if (!isValidAddress(data.walletAddress)) {
        throw new Error('Invalid wallet address')
      }

      // Create identity on blockchain
      const tx = await this.contract.createIdentity(
        data.name,
        data.email,
        data.nationality,
        data.passportNumber || '',
        data.emergencyContact,
        data.emergencyPhone
      )

      // Wait for transaction to be mined
      const receipt = await tx.wait()
      
      // Get the digital ID from transaction logs or events
      const digitalId = await this.getDigitalIdByWallet(data.walletAddress)
      
      console.log('Digital identity created on blockchain:', {
        digitalId,
        transactionHash: receipt.hash,
        blockNumber: receipt.blockNumber
      })

      return digitalId
    } catch (error) {
      console.error('Error creating digital identity:', error)
      throw new Error(`Failed to create digital identity: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Update existing digital identity on blockchain
   */
  async updateDigitalIdentity(
    digitalId: string,
    name: string,
    emergencyContact: string,
    emergencyPhone: string
  ): Promise<void> {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized')
      }

      const tx = await this.contract.updateIdentity(
        digitalId,
        name,
        emergencyContact,
        emergencyPhone
      )

      await tx.wait()
      
      console.log('Digital identity updated on blockchain:', {
        digitalId,
        transactionHash: tx.hash
      })
    } catch (error) {
      console.error('Error updating digital identity:', error)
      throw new Error(`Failed to update digital identity: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Deactivate digital identity on blockchain
   */
  async deactivateDigitalIdentity(digitalId: string): Promise<void> {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized')
      }

      const tx = await this.contract.deactivateIdentity(digitalId)
      await tx.wait()
      
      console.log('Digital identity deactivated on blockchain:', {
        digitalId,
        transactionHash: tx.hash
      })
    } catch (error) {
      console.error('Error deactivating digital identity:', error)
      throw new Error(`Failed to deactivate digital identity: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Verify digital identity on blockchain
   */
  async verifyDigitalIdentity(
    digitalId: string,
    name: string,
    email: string,
    nationality: string,
    passportNumber: string
  ): Promise<boolean> {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized')
      }

      const isVerified = await this.contract.verifyIdentity(
        digitalId,
        name,
        email,
        nationality,
        passportNumber
      )

      return isVerified
    } catch (error) {
      console.error('Error verifying digital identity:', error)
      throw new Error(`Failed to verify digital identity: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Get digital identity details from blockchain
   */
  async getDigitalIdentity(digitalId: string): Promise<BlockchainIdentity | null> {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized')
      }

      const identity = await this.contract.getIdentity(digitalId)
      
      return {
        digitalId,
        name: identity.name,
        email: identity.email,
        nationality: identity.nationality,
        passportNumber: identity.passportNumber,
        emergencyContact: identity.emergencyContact,
        emergencyPhone: identity.emergencyPhone,
        walletAddress: identity.walletAddress,
        createdAt: Number(identity.createdAt),
        isActive: identity.isActive,
        identityHash: identity.identityHash.toString()
      }
    } catch (error) {
      console.error('Error getting digital identity:', error)
      return null
    }
  }

  /**
   * Get digital ID by wallet address
   */
  async getDigitalIdByWallet(walletAddress: string): Promise<string | null> {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized')
      }

      if (!isValidAddress(walletAddress)) {
        throw new Error('Invalid wallet address')
      }

      const digitalId = await this.contract.getDigitalIdByWallet(walletAddress)
      
      // Return null if empty string (no identity found)
      return digitalId || null
    } catch (error) {
      console.error('Error getting digital ID by wallet:', error)
      return null
    }
  }

  /**
   * Check if digital identity exists
   */
  async identityExists(digitalId: string): Promise<boolean> {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized')
      }

      return await this.contract.identityExistsCheck(digitalId)
    } catch (error) {
      console.error('Error checking if identity exists:', error)
      return false
    }
  }

  /**
   * Get total number of registered identities
   */
  async getTotalIdentities(): Promise<number> {
    try {
      if (!this.contract) {
        throw new Error('Contract not initialized')
      }

      const total = await this.contract.getTotalIdentities()
      return Number(total)
    } catch (error) {
      console.error('Error getting total identities:', error)
      return 0
    }
  }

  /**
   * Get wallet balance
   */
  async getWalletBalance(walletAddress: string): Promise<string> {
    try {
      if (!this.provider) {
        throw new Error('Provider not initialized')
      }

      if (!isValidAddress(walletAddress)) {
        throw new Error('Invalid wallet address')
      }

      const balance = await this.provider.getBalance(walletAddress)
      return ethers.formatEther(balance)
    } catch (error) {
      console.error('Error getting wallet balance:', error)
      return '0'
    }
  }

  /**
   * Get network information
   */
  async getNetworkInfo(): Promise<{
    chainId: number
    name: string
    blockNumber: number
    gasPrice: string
  }> {
    try {
      if (!this.provider) {
        throw new Error('Provider not initialized')
      }

      const network = await this.provider.getNetwork()
      const blockNumber = await this.provider.getBlockNumber()
      const gasPrice = await this.provider.getFeeData()

      return {
        chainId: Number(network.chainId),
        name: network.name,
        blockNumber,
        gasPrice: gasPrice.gasPrice ? ethers.formatUnits(gasPrice.gasPrice, 'gwei') : '0'
      }
    } catch (error) {
      console.error('Error getting network info:', error)
      throw new Error(`Failed to get network info: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Generate a mock digital ID for development/testing
   */
  generateMockDigitalId(email: string, walletAddress: string): string {
    // Simple hash generation for mock purposes
    const timestamp = Date.now().toString()
    const combined = `${email}_${walletAddress}_${timestamp}`
    return `TDI_${Buffer.from(combined).toString('base64').substring(0, 32)}`
  }

  /**
   * Connect wallet and get address
   */
  async connectWallet(): Promise<string> {
    try {
      const address = await connectToMetaMask()
      return address
    } catch (error) {
      console.error('Error connecting wallet:', error)
      throw new Error(`Failed to connect wallet: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  }

  /**
   * Get current connected wallet address
   */
  async getCurrentWalletAddress(): Promise<string | null> {
    try {
      if (!this.signer) {
        return null
      }

      const address = await this.signer.getAddress()
      return address
    } catch (error) {
      console.error('Error getting current wallet address:', error)
      return null
    }
  }
}

// Export singleton instance
export const blockchainService = new BlockchainService()