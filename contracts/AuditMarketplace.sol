// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

contract AuditMarketplace is ReentrancyGuard {
    struct Listing {
        uint256 tokenId;
        address seller;
        uint256 price; // in BOUNTY tokens (wei)
        bool isActive;
    }

    IERC721 public nftContract;
    IERC20 public paymentToken; // BountyToken

    mapping(uint256 => Listing) public listings;
    uint256[] public activeListings;

    event Listed(uint256 tokenId, address seller, uint256 price);
    event Sold(uint256 tokenId, address buyer, uint256 price);
    event Canceled(uint256 tokenId);

    constructor(address _nft, address _paymentToken) {
        nftContract = IERC721(_nft);
        paymentToken = IERC20(_paymentToken);
    }

    function listNFT(uint256 tokenId, uint256 price) external {
        require(nftContract.ownerOf(tokenId) == msg.sender, "Not owner");
        require(price > 0, "Price must be > 0");
        require(!listings[tokenId].isActive, "Already listed");

        nftContract.transferFrom(msg.sender, address(this), tokenId);

        listings[tokenId] = Listing(tokenId, msg.sender, price, true);
        activeListings.push(tokenId);

        emit Listed(tokenId, msg.sender, price);
    }

    function buyNFT(uint256 tokenId) external nonReentrant {
        Listing memory listing = listings[tokenId];
        require(listing.isActive, "Not listed");
        require(paymentToken.transferFrom(msg.sender, listing.seller, listing.price), "Payment failed");

        // Transfer NFT
        nftContract.transferFrom(address(this), msg.sender, tokenId);

        // Delete listing
        _removeListing(tokenId);

        emit Sold(tokenId, msg.sender, listing.price);
    }

    function cancelListing(uint256 tokenId) external {
        Listing memory listing = listings[tokenId];
        require(listing.seller == msg.sender, "Not seller");
        require(listing.isActive, "Not active");

        nftContract.transferFrom(address(this), msg.sender, tokenId);
        _removeListing(tokenId);

        emit Canceled(tokenId);
    }

    function _removeListing(uint256 tokenId) internal {
        delete listings[tokenId];
        for (uint256 i = 0; i < activeListings.length; i++) {
            if (activeListings[i] == tokenId) {
                activeListings[i] = activeListings[activeListings.length - 1];
                activeListings.pop();
                break;
            }
        }
    }

    function getAllActiveListings() external view returns (uint256[] memory) {
        return activeListings;
    }

    function getListingDetails(uint256 tokenId) external view returns (address seller, uint256 price, bool isActive) {
        Listing memory l = listings[tokenId];
        return (l.seller, l.price, l.isActive);
    }
}