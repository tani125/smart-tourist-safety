import { ethers } from 'ethers'
import Web3 from 'web3'

// Polygon Network Configuration
export const POLYGON_NETWORKS = {
  // Polygon Testnet (Mumbai)
  testnet: {
    chainId: '0x13881', // 80001 in hex
    chainName: 'Polygon Mumbai Testnet',
    nativeCurrency: {
      name: 'MATIC',
      symbol: 'MATIC',
      decimals: 18
    },
    rpcUrls: ['https://rpc-mumbai.maticvigil.com'],
    blockExplorerUrls: ['https://mumbai.polygonscan.com'],
    contractAddress: '0x0000000000000000000000000000000000000000' // Placeholder
  },
  // Polygon Mainnet
  mainnet: {
    chainId: '0x89', // 137 in hex
    chainName: 'Polygon Mainnet',
    nativeCurrency: {
      name: 'MATIC',
      symbol: 'MATIC',
      decimals: 18
    },
    rpcUrls: ['https://polygon-rpc.com'],
    blockExplorerUrls: ['https://polygonscan.com'],
    contractAddress: '0x0000000000000000000000000000000000000000' // Placeholder
  }
}

// Smart Contract ABI (Application Binary Interface)
export const TOURIST_DIGITAL_IDENTITY_ABI = [
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "name",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "email",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "nationality",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "passportNumber",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "emergencyContact",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "emergencyPhone",
        "type": "string"
      }
    ],
    "name": "createIdentity",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "digitalId",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "name",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "emergencyContact",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "emergencyPhone",
        "type": "string"
      }
    ],
    "name": "updateIdentity",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "digitalId",
        "type": "string"
      }
    ],
    "name": "deactivateIdentity",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "digitalId",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "name",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "email",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "nationality",
        "type": "string"
      },
      {
        "internalType": "string",
        "name": "passportNumber",
        "type": "string"
      }
    ],
    "name": "verifyIdentity",
    "outputs": [
      {
        "internalType": "bool",
        "name": "isVerified",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "digitalId",
        "type": "string"
      }
    ],
    "name": "getIdentity",
    "outputs": [
      {
        "components": [
          {
            "internalType": "string",
            "name": "name",
            "type": "string"
          },
          {
            "internalType": "string",
            "name": "email",
            "type": "string"
          },
          {
            "internalType": "string",
            "name": "nationality",
            "type": "string"
          },
          {
            "internalType": "string",
            "name": "passportNumber",
            "type": "string"
          },
          {
            "internalType": "string",
            "name": "emergencyContact",
            "type": "string"
          },
          {
            "internalType": "string",
            "name": "emergencyPhone",
            "type": "string"
          },
          {
            "internalType": "address",
            "name": "walletAddress",
            "type": "address"
          },
          {
            "internalType": "uint256",
            "name": "createdAt",
            "type": "uint256"
          },
          {
            "internalType": "bool",
            "name": "isActive",
            "type": "bool"
          },
          {
            "internalType": "uint256",
            "name": "identityHash",
            "type": "uint256"
          }
        ],
        "internalType": "struct TouristDigitalIdentity.TouristIdentity",
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "address",
        "name": "walletAddress",
        "type": "address"
      }
    ],
    "name": "getDigitalIdByWallet",
    "outputs": [
      {
        "internalType": "string",
        "name": "",
        "type": "string"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getTotalIdentities",
    "outputs": [
      {
        "internalType": "uint256",
        "name": "",
        "type": "uint256"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {
        "internalType": "string",
        "name": "digitalId",
        "type": "string"
      }
    ],
    "name": "identityExistsCheck",
    "outputs": [
      {
        "internalType": "bool",
        "name": "",
        "type": "bool"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "string",
        "name": "digitalId",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "address",
        "name": "walletAddress",
        "type": "address"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "name",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "email",
        "type": "string"
      }
    ],
    "name": "IdentityCreated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "string",
        "name": "digitalId",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "string",
        "name": "updatedField",
        "type": "string"
      }
    ],
    "name": "IdentityUpdated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "string",
        "name": "digitalId",
        "type": "string"
      }
    ],
    "name": "IdentityDeactivated",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {
        "indexed": false,
        "internalType": "string",
        "name": "digitalId",
        "type": "string"
      },
      {
        "indexed": false,
        "internalType": "bool",
        "name": "isVerified",
        "type": "bool"
      }
    ],
    "name": "IdentityVerified",
    "type": "event"
  }
]

// Environment variables for blockchain configuration
export const getBlockchainConfig = () => {
  const network = process.env.NODE_ENV === 'production' ? 'mainnet' : 'testnet'
  return {
    network,
    ...POLYGON_NETWORKS[network],
    privateKey: process.env.BLOCKCHAIN_PRIVATE_KEY || '',
    infuraId: process.env.INFURA_ID || '',
    alchemyId: process.env.ALCHEMY_ID || ''
  }
}

// Initialize Web3 provider
export const getWeb3Provider = () => {
  const config = getBlockchainConfig()
  const rpcUrl = config.rpcUrls[0]
  
  if (typeof window !== 'undefined' && window.ethereum) {
    // Browser environment (MetaMask)
    return new Web3(window.ethereum)
  } else {
    // Server environment
    return new Web3(new Web3.providers.HttpProvider(rpcUrl))
  }
}

// Initialize Ethers provider
export const getEthersProvider = () => {
  const config = getBlockchainConfig()
  const rpcUrl = config.rpcUrls[0]
  
  if (typeof window !== 'undefined' && window.ethereum) {
    // Browser environment (MetaMask)
    return new ethers.BrowserProvider(window.ethereum)
  } else {
    // Server environment
    return new ethers.JsonRpcProvider(rpcUrl)
  }
}

// Get wallet instance
export const getWallet = () => {
  const config = getBlockchainConfig()
  const provider = getEthersProvider()
  
  if (config.privateKey) {
    // Server-side wallet with private key
    return new ethers.Wallet(config.privateKey, provider)
  } else {
    // Browser wallet (MetaMask)
    return provider.getSigner()
  }
}

// Connect to MetaMask (browser only)
export const connectToMetaMask = async () => {
  if (typeof window === 'undefined' || !window.ethereum) {
    throw new Error('MetaMask is not installed')
  }

  try {
    const accounts = await window.ethereum.request({
      method: 'eth_requestAccounts'
    })
    
    const chainId = await window.ethereum.request({
      method: 'eth_chainId'
    })
    
    const config = getBlockchainConfig()
    
    // Switch to correct network if needed
    if (chainId !== config.chainId) {
      try {
        await window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: config.chainId }]
        })
      } catch (switchError) {
        // If the network is not added, add it
        if (switchError.code === 4902) {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [{
              chainId: config.chainId,
              chainName: config.chainName,
              nativeCurrency: config.nativeCurrency,
              rpcUrls: config.rpcUrls,
              blockExplorerUrls: config.blockExplorerUrls
            }]
          })
        } else {
          throw switchError
        }
      }
    }
    
    return accounts[0]
  } catch (error) {
    console.error('Error connecting to MetaMask:', error)
    throw error
  }
}

// Get contract instance
export const getContract = async () => {
  const config = getBlockchainConfig()
  const provider = getEthersProvider()
  const wallet = await getWallet()
  
  return new ethers.Contract(
    config.contractAddress,
    TOURIST_DIGITAL_IDENTITY_ABI,
    wallet
  )
}

// Utility function to validate Ethereum address
export const isValidAddress = (address: string) => {
  return ethers.isAddress(address)
}

// Utility function to format balance
export const formatBalance = (balance: bigint, decimals: number = 18) => {
  return ethers.formatUnits(balance, decimals)
}

// Utility function to parse balance
export const parseBalance = (balance: string, decimals: number = 18) => {
  return ethers.parseUnits(balance, decimals)
}

// Add window.ethereum type declaration
declare global {
  interface Window {
    ethereum?: any
  }
}