const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const signers = await hre.ethers.getSigners();
  const deployer = signers[1]; // Account #1 – owner for minting

  console.log("Deploying with account:", deployer.address);

  const SimpleNFT = await hre.ethers.getContractFactory("SimpleNFT", deployer);
  const nft = await SimpleNFT.deploy();
  await nft.waitForDeployment();
  const nftAddress = await nft.getAddress();
  console.log("SimpleNFT deployed to:", nftAddress);

  // Save to JSON
  const contractsPath = path.join(__dirname, "../frontend/src/contracts.json");
  let contracts = {};
  if (fs.existsSync(contractsPath)) {
    contracts = JSON.parse(fs.readFileSync(contractsPath, "utf8"));
  }
  contracts.SimpleNFT = nftAddress;
  fs.writeFileSync(contractsPath, JSON.stringify(contracts, null, 2));
  console.log("Address saved to frontend/src/contracts.json");
}

main().catch(console.error);