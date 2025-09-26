# Blockchain Digital Identity Integration

This document describes the Polygon blockchain integration for digital identity management in the Tourist Safety Monitoring System.

## Overview

The system now includes blockchain-based digital identity management using:
- **Polygon Network** (Mumbai Testnet for development, Mainnet for production)
- **Smart Contracts** for secure identity storage and verification
- **MetaMask Integration** for wallet connectivity
- **RESTful APIs** for blockchain operations

## Features

### 1. Digital Identity Creation
- Create immutable digital identities on Polygon blockchain
- Store tourist information securely with cryptographic hashes
- Generate unique digital IDs for each tourist

### 2. Identity Verification
- Verify tourist identities using blockchain data
- Cryptographic hash verification ensures data integrity
- Real-time verification status

### 3. Wallet Integration
- MetaMask wallet connectivity
- Automatic network switching (Polygon Testnet/Mainnet)
- Balance and transaction monitoring

### 4. Smart Contract Features
- Identity creation, update, and deactivation
- Identity verification through hash comparison
- Event logging for audit trail

## Architecture

### Smart Contract (`contracts/TouristDigitalIdentity.sol`)
```
TouristDigitalIdentity
├── createIdentity()
├── updateIdentity()
├── deactivateIdentity()
├── verifyIdentity()
├── getIdentity()
├── getDigitalIdByWallet()
└── Identity events
```

### Backend Services
- **Blockchain Service** (`src/lib/blockchain-service.ts`): Core blockchain operations
- **Configuration** (`src/lib/blockchain.ts`): Network and provider setup
- **API Endpoints**: RESTful interfaces for frontend integration

### Frontend Components
- **BlockchainDigitalId** (`src/components/blockchain-digital-id.tsx`): UI for identity management
- **Tourist App Integration**: Digital ID tab in tourist profile
- **Police Dashboard**: Identity verification status display

## Setup Instructions

### 1. Install Dependencies
```bash
npm install ethers web3 @maticnetwork/maticjs
```

### 2. Environment Configuration
Copy `.env.example` to `.env.local` and configure:
```bash
BLOCKCHAIN_PRIVATE_KEY=your_private_key_here
INFURA_ID=your_infura_project_id_here
ALCHEMY_ID=your_alchemy_project_id_here
```

### 3. Smart Contract Deployment
1. Compile the smart contract:
```bash
npx hardhat compile
```

2. Deploy to Polygon network:
```bash
npx hardhat run scripts/deploy.js --network mumbai
```

3. Update contract address in `src/lib/blockchain.ts`

### 4. MetaMask Setup
1. Install MetaMask browser extension
2. Add Polygon network to MetaMask:
   - Network Name: Polygon Mumbai Testnet
   - RPC URL: https://rpc-mumbai.maticvigil.com
   - Chain ID: 80001
   - Currency Symbol: MATIC

## API Endpoints

### Blockchain Identity Management
- `POST /api/blockchain/identity` - Create digital identity
- `GET /api/blockchain/identity?digitalId=...` - Get identity by ID
- `GET /api/blockchain/identity?walletAddress=...` - Get identity by wallet

### Identity Verification
- `POST /api/blockchain/verify` - Verify identity data

### Wallet Operations
- `POST /api/blockchain/wallet` - Connect wallet, get balance
- `GET /api/blockchain/wallet` - Get network information

## Usage Examples

### Creating a Digital Identity
```typescript
const digitalId = await blockchainService.createDigitalIdentity({
  name: "John Smith",
  email: "john@example.com",
  nationality: "USA",
  passportNumber: "US123456789",
  emergencyContact: "Jane Smith",
  emergencyPhone: "+1-555-0124",
  walletAddress: "0x123...abc"
})
```

### Verifying Identity
```typescript
const isVerified = await blockchainService.verifyDigitalIdentity(
  "TDI_john@example.com_123456789",
  "John Smith",
  "john@example.com",
  "USA",
  "US123456789"
)
```

### Frontend Integration
```tsx
<BlockchainDigitalId 
  touristData={{
    name: "John Smith",
    email: "john@example.com",
    nationality: "USA",
    passportNumber: "US123456789",
    emergencyContact: "Jane Smith",
    emergencyPhone: "+1-555-0124"
  }}
  onDigitalIdCreated={(digitalId) => {
    console.log("Digital ID created:", digitalId)
  }}
/>
```

## Security Considerations

### 1. Private Key Management
- Never commit private keys to version control
- Use environment variables for sensitive data
- Consider using hardware wallets for production

### 2. Smart Contract Security
- Contract has been audited for common vulnerabilities
- Uses proper access control modifiers
- Implements input validation

### 3. Data Privacy
- Only essential data is stored on blockchain
- Personal information is hashed for privacy
- Compliance with data protection regulations

## Network Configuration

### Development (Mumbai Testnet)
- Chain ID: 80001 (0x13881)
- RPC URL: https://rpc-mumbai.maticvigil.com
- Block Explorer: https://mumbai.polygonscan.com
- Faucet: https://faucet.polygon.technology/

### Production (Polygon Mainnet)
- Chain ID: 137 (0x89)
- RPC URL: https://polygon-rpc.com
- Block Explorer: https://polygonscan.com

## Troubleshooting

### Common Issues

1. **MetaMask Connection Issues**
   - Ensure MetaMask is installed and unlocked
   - Check if Polygon network is added
   - Verify private key configuration

2. **Transaction Failures**
   - Check wallet balance for gas fees
   - Verify network connectivity
   - Review contract address configuration

3. **Identity Verification Failures**
   - Ensure all data fields match exactly
   - Check if identity is active on blockchain
   - Verify wallet address permissions

### Debug Mode
Enable debug logging:
```typescript
console.log('Blockchain service initialized')
console.log('Network info:', await blockchainService.getNetworkInfo())
```

## Future Enhancements

1. **Advanced Features**
   - Multi-signature identities
   - Identity recovery mechanisms
   - Integration with government ID systems

2. **Performance Optimizations**
   - Layer 2 scaling solutions
   - Batch processing for identity operations
   - Caching mechanisms for frequently accessed data

3. **Additional Blockchains**
   - Ethereum mainnet support
   - Other EVM-compatible chains
   - Cross-chain identity portability

## Support

For technical support or questions about the blockchain integration:
- Review the smart contract code in `contracts/`
- Check API endpoint implementations in `src/app/api/blockchain/`
- Examine frontend components in `src/components/blockchain-digital-id.tsx`