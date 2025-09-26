// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title TouristDigitalIdentity
 * @dev Smart contract for managing tourist digital identities on Polygon blockchain
 * This contract provides a secure and immutable way to store and verify tourist identities
 */
contract TouristDigitalIdentity {
    // Struct to store tourist identity data
    struct TouristIdentity {
        string name;
        string email;
        string nationality;
        string passportNumber;
        string emergencyContact;
        string emergencyPhone;
        address walletAddress;
        uint256 createdAt;
        bool isActive;
        uint256 identityHash; // Hash of identity data for verification
    }

    // Mapping from digital ID to tourist identity
    mapping(string => TouristIdentity) public identities;
    
    // Mapping from wallet address to digital ID
    mapping(address => string) public walletToDigitalId;
    
    // Array to store all digital IDs for enumeration
    string[] public allDigitalIds;
    
    // Events
    event IdentityCreated(string digitalId, address walletAddress, string name, string email);
    event IdentityUpdated(string digitalId, string updatedField);
    event IdentityDeactivated(string digitalId);
    event IdentityVerified(string digitalId, bool isVerified);

    // Modifier to check if digital ID exists
    modifier identityExists(string memory digitalId) {
        require(bytes(identities[digitalId].email).length > 0, "Digital identity does not exist");
        _;
    }

    // Modifier to check if caller is the owner of the identity
    modifier onlyIdentityOwner(string memory digitalId) {
        require(identities[digitalId].walletAddress == msg.sender, "Not the identity owner");
        _;
    }

    /**
     * @dev Create a new digital identity for a tourist
     * @param name Tourist's full name
     * @param email Tourist's email address
     * @param nationality Tourist's nationality
     * @param passportNumber Tourist's passport number
     * @param emergencyContact Emergency contact person
     * @param emergencyPhone Emergency contact phone
     * @return digitalId The generated digital ID
     */
    function createIdentity(
        string memory name,
        string memory email,
        string memory nationality,
        string memory passportNumber,
        string memory emergencyContact,
        string memory emergencyPhone
    ) public returns (string memory) {
        // Generate digital ID (hash of email + timestamp)
        string memory digitalId = generateDigitalId(email, msg.sender);
        
        // Check if identity already exists
        require(bytes(identities[digitalId].email).length == 0, "Identity already exists");
        
        // Calculate identity hash for verification
        uint256 identityHash = calculateIdentityHash(
            name, email, nationality, passportNumber, 
            emergencyContact, emergencyPhone, msg.sender
        );
        
        // Create identity
        identities[digitalId] = TouristIdentity({
            name: name,
            email: email,
            nationality: nationality,
            passportNumber: passportNumber,
            emergencyContact: emergencyContact,
            emergencyPhone: emergencyPhone,
            walletAddress: msg.sender,
            createdAt: block.timestamp,
            isActive: true,
            identityHash: identityHash
        });
        
        // Map wallet address to digital ID
        walletToDigitalId[msg.sender] = digitalId;
        
        // Add to array
        allDigitalIds.push(digitalId);
        
        emit IdentityCreated(digitalId, msg.sender, name, email);
        
        return digitalId;
    }

    /**
     * @dev Update tourist identity information
     * @param digitalId The digital ID to update
     * @param name Updated name
     * @param emergencyContact Updated emergency contact
     * @param emergencyPhone Updated emergency phone
     */
    function updateIdentity(
        string memory digitalId,
        string memory name,
        string memory emergencyContact,
        string memory emergencyPhone
    ) public identityExists(digitalId) onlyIdentityOwner(digitalId) {
        identities[digitalId].name = name;
        identities[digitalId].emergencyContact = emergencyContact;
        identities[digitalId].emergencyPhone = emergencyPhone;
        
        // Recalculate identity hash
        identities[digitalId].identityHash = calculateIdentityHash(
            name,
            identities[digitalId].email,
            identities[digitalId].nationality,
            identities[digitalId].passportNumber,
            emergencyContact,
            emergencyPhone,
            msg.sender
        );
        
        emit IdentityUpdated(digitalId, "profile");
    }

    /**
     * @dev Deactivate a digital identity
     * @param digitalId The digital ID to deactivate
     */
    function deactivateIdentity(string memory digitalId) 
        public 
        identityExists(digitalId) 
        onlyIdentityOwner(digitalId) 
    {
        identities[digitalId].isActive = false;
        emit IdentityDeactivated(digitalId);
    }

    /**
     * @dev Verify a digital identity by comparing hash
     * @param digitalId The digital ID to verify
     * @param name Name to verify
     * @param email Email to verify
     * @param nationality Nationality to verify
     * @param passportNumber Passport number to verify
     * @return isVerified Whether the identity is valid
     */
    function verifyIdentity(
        string memory digitalId,
        string memory name,
        string memory email,
        string memory nationality,
        string memory passportNumber
    ) public view identityExists(digitalId) returns (bool isVerified) {
        TouristIdentity memory identity = identities[digitalId];
        
        if (!identity.isActive) {
            return false;
        }
        
        uint256 calculatedHash = calculateIdentityHash(
            name,
            email,
            nationality,
            passportNumber,
            identity.emergencyContact,
            identity.emergencyPhone,
            identity.walletAddress
        );
        
        return calculatedHash == identity.identityHash;
    }

    /**
     * @dev Get identity details by digital ID
     * @param digitalId The digital ID to query
     * @return Tourist identity data
     */
    function getIdentity(string memory digitalId) 
        public 
        view 
        identityExists(digitalId) 
        returns (TouristIdentity memory) 
    {
        return identities[digitalId];
    }

    /**
     * @dev Get digital ID by wallet address
     * @param walletAddress The wallet address to query
     * @return digitalId The associated digital ID
     */
    function getDigitalIdByWallet(address walletAddress) public view returns (string memory) {
        return walletToDigitalId[walletAddress];
    }

    /**
     * @dev Get total number of registered identities
     * @return count Total identities count
     */
    function getTotalIdentities() public view returns (uint256) {
        return allDigitalIds.length;
    }

    /**
     * @dev Check if digital ID exists
     * @param digitalId The digital ID to check
     * @return exists Whether the digital ID exists
     */
    function identityExistsCheck(string memory digitalId) public view returns (bool) {
        return bytes(identities[digitalId].email).length > 0;
    }

    /**
     * @dev Generate digital ID from email and wallet address
     * @param email User's email
     * @param walletAddress User's wallet address
     * @return digitalId Generated digital ID
     */
    function generateDigitalId(string memory email, address walletAddress) 
        internal 
        pure 
        returns (string memory) 
    {
        return string(abi.encodePacked("TDI_", email, "_", uintToString(uint256(walletAddress))));
    }

    /**
     * @dev Calculate identity hash for verification
     * @param name User's name
     * @param email User's email
     * @param nationality User's nationality
     * @param passportNumber User's passport number
     * @param emergencyContact Emergency contact
     * @param emergencyPhone Emergency phone
     * @param walletAddress User's wallet address
     * @return hash Calculated hash
     */
    function calculateIdentityHash(
        string memory name,
        string memory email,
        string memory nationality,
        string memory passportNumber,
        string memory emergencyContact,
        string memory emergencyPhone,
        address walletAddress
    ) internal pure returns (uint256) {
        return uint256(keccak256(abi.encodePacked(
            name,
            email,
            nationality,
            passportNumber,
            emergencyContact,
            emergencyPhone,
            walletAddress
        )));
    }

    /**
     * @dev Convert uint256 to string
     * @param v Number to convert
     * @return str String representation
     */
    function uintToString(uint256 v) internal pure returns (string memory) {
        uint256 maxlength = 100;
        bytes memory reversed = new bytes(maxlength);
        uint256 i = 0;
        while (v != 0) {
            uint256 remainder = v % 10;
            v = v / 10;
            reversed[i++] = bytes1(uint8(48 + remainder));
        }
        bytes memory s = new bytes(i);
        for (uint256 j = 0; j < i; j++) {
            s[j] = reversed[i - 1 - j];
        }
        return string(s);
    }
}