const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const contractsPath = path.join(__dirname, "../frontend/src/contracts.json");
  let contracts = {};
  if (fs.existsSync(contractsPath)) {
    contracts = JSON.parse(fs.readFileSync(contractsPath, "utf8"));
  }

  const nftAddress = contracts.SimpleNFT;
  const bountyAddress = contracts.BountyToken;
  if (!nftAddress || !bountyAddress) {
    throw new Error("Missing contract addresses. Deploy BountyToken and SimpleNFT first.");
  }

  const Marketplace = await hre.ethers.getContractFactory("AuditMarketplace");
  const marketplace = await Marketplace.deploy(nftAddress, bountyAddress);
  await marketplace.waitForDeployment();
  const marketplaceAddress = await marketplace.getAddress();

  contracts.AuditMarketplace = marketplaceAddress;
  fs.writeFileSync(contractsPath, JSON.stringify(contracts, null, 2));
  console.log("AuditMarketplace deployed to:", marketplaceAddress);
}

main().catch(console.error);