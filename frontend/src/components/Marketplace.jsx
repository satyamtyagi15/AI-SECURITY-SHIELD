import React, { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { getProvider, getSigner } from '../utils/web3';
import { getContractAddress } from '../utils/contracts';

const MARKETPLACE_ABI = [
  "function listNFT(uint256 tokenId, uint256 price) external",
  "function buyNFT(uint256 tokenId) external",
  "function cancelListing(uint256 tokenId) external",
  "function getAllActiveListings() view returns (uint256[])",
  "function getListingDetails(uint256) view returns (address seller, uint256 price, bool isActive)"
];

const NFT_ABI = [
  "function ownerOf(uint256) view returns (address)",
  "function tokenIPFSHash(uint256) view returns (string)"
];

function Marketplace({ account }) {
  const [listings, setListings] = useState([]);
  const [myNfts, setMyNfts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTokenId, setSelectedTokenId] = useState('');
  const [price, setPrice] = useState('');
  const [activeSigner, setActiveSigner] = useState(null);

  const marketplaceAddress = getContractAddress('AuditMarketplace');
  const nftAddress = getContractAddress('SimpleNFT');
  const bountyAddress = getContractAddress('BountyToken');

  // Gets the current signer (MetaMask or Passkey) – uses web3.js which now checks passkey first
  const getEffectiveSigner = async () => {
    return await getSigner();
  };

  const loadListings = async () => {
    if (!marketplaceAddress || !nftAddress) {
      setLoading(false);
      return;
    }
    try {
      const provider = getProvider();
      const marketplace = new ethers.Contract(marketplaceAddress, MARKETPLACE_ABI, provider);
      const activeIds = await marketplace.getAllActiveListings();
      const listingDetails = await Promise.all(
        activeIds.map(async (id) => {
          const details = await marketplace.getListingDetails(id);
          const nftContract = new ethers.Contract(nftAddress, NFT_ABI, provider);
          let ipfsHash = '';
          try {
            ipfsHash = await nftContract.tokenIPFSHash(id);
          } catch (e) {}
          return {
            tokenId: id.toString(),
            seller: details[0],
            price: ethers.formatEther(details[1]),
            ipfsHash,
            isActive: details[2]
          };
        })
      );
      setListings(listingDetails);
    } catch (err) {
      console.error('Failed to load listings:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadMyNfts = async () => {
    if (!account || !nftAddress) return;
    try {
      const provider = getProvider();
      const nft = new ethers.Contract(nftAddress, NFT_ABI, provider);
      let owned = [];
      for (let i = 1; i <= 20; i++) {
        try {
          const owner = await nft.ownerOf(i);
          if (owner.toLowerCase() === account.toLowerCase()) {
            owned.push(i);
          }
        } catch (e) {}
      }
      setMyNfts(owned);
    } catch (err) {
      console.error('Failed to load NFTs:', err);
    }
  };

  useEffect(() => {
    loadListings();
    if (account) loadMyNfts();
  }, [account, marketplaceAddress, nftAddress]);

  // Detect passkey signer presence for UI indication
  useEffect(() => {
    const interval = setInterval(() => {
      if (window.passkeySigner) setActiveSigner(window.passkeySigner);
      else setActiveSigner(null);
    }, 500);
    return () => clearInterval(interval);
  }, []);

  const listNft = async () => {
    if (!selectedTokenId || !price) return;
    const signer = await getEffectiveSigner();
    if (!signer) {
      alert('No wallet connected (MetaMask or Passkey)');
      return;
    }
    try {
      const marketplace = new ethers.Contract(marketplaceAddress, MARKETPLACE_ABI, signer);
      const nft = new ethers.Contract(nftAddress, ["function approve(address,uint256) external"], signer);
      await nft.approve(marketplaceAddress, selectedTokenId);
      const tx = await marketplace.listNFT(selectedTokenId, ethers.parseEther(price));
      await tx.wait();
      alert('✅ NFT listed!');
      await loadListings();
      await loadMyNfts();
    } catch (err) {
      alert('Listing failed: ' + err.message);
    }
  };

  const buyNft = async (tokenId, priceWei) => {
    const signer = await getEffectiveSigner();
    if (!signer) {
      alert('No wallet connected');
      return;
    }
    try {
      const bounty = new ethers.Contract(
        bountyAddress,
        ["function approve(address,uint256) external", "function allowance(address,address) view returns(uint256)"],
        signer
      );
      const allowance = await bounty.allowance(account, marketplaceAddress);
      if (allowance < priceWei) {
        const approveTx = await bounty.approve(marketplaceAddress, priceWei);
        await approveTx.wait();
      }
      const marketplace = new ethers.Contract(marketplaceAddress, MARKETPLACE_ABI, signer);
      const tx = await marketplace.buyNFT(tokenId);
      await tx.wait();
      alert('✅ NFT purchased!');
      await loadListings();
      await loadMyNfts();
    } catch (err) {
      alert('Purchase failed: ' + err.message);
    }
  };

  const cancelListing = async (tokenId) => {
    const signer = await getEffectiveSigner();
    if (!signer) {
      alert('No wallet connected');
      return;
    }
    try {
      const marketplace = new ethers.Contract(marketplaceAddress, MARKETPLACE_ABI, signer);
      const tx = await marketplace.cancelListing(tokenId);
      await tx.wait();
      alert('Listing canceled');
      await loadListings();
      await loadMyNfts();
    } catch (err) {
      alert('Cancel failed: ' + err.message);
    }
  };

  if (loading) return <div className="card">Loading marketplace...</div>;
  if (!marketplaceAddress) {
    return (
      <div className="card">
        ⚠️ AuditMarketplace contract not deployed. Run <code>npx hardhat run scripts/deployMarketplace.js --network localhost</code> first.
      </div>
    );
  }

  return (
    <div className="card">
      <h2>🛒 Audit NFT Marketplace</h2>
      {activeSigner && <p>✅ Using Passkey Wallet</p>}
      {account ? (
        <>
          <div style={{ marginBottom: 20 }}>
            <h3>List Your NFT</h3>
            <select value={selectedTokenId} onChange={(e) => setSelectedTokenId(e.target.value)}>
              <option value="">Select NFT</option>
              {myNfts.map(id => <option key={id} value={id}>Token ID {id}</option>)}
            </select>
            <input type="number" placeholder="Price (BOUNTY tokens)" value={price} onChange={(e) => setPrice(e.target.value)} />
            <button onClick={listNft}>List for Sale</button>
          </div>
          <h3>Active Listings</h3>
          {listings.length === 0 && <p>No active listings</p>}
          {listings.map(listing => (
            <div key={listing.tokenId} className="result-item">
              <p>Token ID: {listing.tokenId}</p>
              <p>Seller: {listing.seller.slice(0,6)}...{listing.seller.slice(-4)}</p>
              <p>Price: {listing.price} BOUNTY</p>
              <p>IPFS: {listing.ipfsHash?.slice(0, 20)}...</p>
              {listing.seller.toLowerCase() === account?.toLowerCase() ? (
                <button onClick={() => cancelListing(listing.tokenId)}>Cancel</button>
              ) : (
                <button onClick={() => buyNft(listing.tokenId, ethers.parseEther(listing.price))}>Buy</button>
              )}
            </div>
          ))}
        </>
      ) : (
        <p>Connect MetaMask or Passkey wallet to use marketplace.</p>
      )}
    </div>
  );
}

export default Marketplace;