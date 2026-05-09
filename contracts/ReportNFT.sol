// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract ReportNFT is ERC721, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIds;

    mapping(uint256 => string) private _tokenIPFSHashes;

    event ReportMinted(address indexed to, uint256 indexed tokenId, string ipfsHash);

    constructor() ERC721("AI Security Shield Report", "ASSR") {}

    // Soulbound: transfers blocked except mint/burn
    function _beforeTokenTransfer(address from, address to, uint256 firstTokenId, uint256 batchSize) internal override {
        require(from == address(0) || to == address(0), "ReportNFT: soulbound - transfers not allowed");
        super._beforeTokenTransfer(from, to, firstTokenId, batchSize);
    }

    // Anyone can mint an NFT for themselves (or for another address)
    function mintReportNFT(address to, string memory ipfsHash) external returns (uint256) {
        _tokenIds.increment();
        uint256 newTokenId = _tokenIds.current();
        _mint(to, newTokenId);
        _tokenIPFSHashes[newTokenId] = ipfsHash;
        emit ReportMinted(to, newTokenId, ipfsHash);
        return newTokenId;
    }

    function tokenIPFSHash(uint256 tokenId) public view returns (string memory) {
        require(_exists(tokenId), "ReportNFT: token does not exist");
        return _tokenIPFSHashes[tokenId];
    }

    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        require(_exists(tokenId), "ReportNFT: token does not exist");
        return string(abi.encodePacked("ipfs://", _tokenIPFSHashes[tokenId]));
    }
}