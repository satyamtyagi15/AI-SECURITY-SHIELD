const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const BountyToken = await hre.ethers.getContractFactory("BountyToken");
  const bountyToken = await BountyToken.deploy();
  await bountyToken.waitForDeployment();
  const bountyTokenAddress = await bountyToken.getAddress();
  console.log("BountyToken deployed to:", bountyTokenAddress);

  // Save to JSON
  const contractsPath = path.join(__dirname, "../frontend/src/contracts.json");
  let contracts = {};
  if (fs.existsSync(contractsPath)) {
    contracts = JSON.parse(fs.readFileSync(contractsPath, "utf8"));
  }
  contracts.BountyToken = bountyTokenAddress;
  fs.writeFileSync(contractsPath, JSON.stringify(contracts, null, 2));
  console.log("Address saved to frontend/src/contracts.json");
}

main().catch(console.error);