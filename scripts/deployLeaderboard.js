const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  // Read BountyToken address from JSON
  const contractsPath = path.join(__dirname, "../frontend/src/contracts.json");
  let contracts = {};
  if (fs.existsSync(contractsPath)) {
    contracts = JSON.parse(fs.readFileSync(contractsPath, "utf8"));
  }
  const bountyTokenAddress = contracts.BountyToken;
  if (!bountyTokenAddress) throw new Error("BountyToken address not found. Run deployBounty.js first.");

  console.log("Using BountyToken at:", bountyTokenAddress);

  const RiskLeaderboard = await hre.ethers.getContractFactory("RiskLeaderboard");
  const leaderboard = await RiskLeaderboard.deploy(bountyTokenAddress);
  await leaderboard.waitForDeployment();
  const leaderboardAddress = await leaderboard.getAddress();
  console.log("RiskLeaderboard deployed to:", leaderboardAddress);

  // Set minter
  const bountyToken = await hre.ethers.getContractAt("BountyToken", bountyTokenAddress);
  const tx = await bountyToken.setMinter(leaderboardAddress);
  await tx.wait();
  console.log("Leaderboard set as minter");

  // Save to JSON
  contracts.RiskLeaderboard = leaderboardAddress;
  fs.writeFileSync(contractsPath, JSON.stringify(contracts, null, 2));
  console.log("Address saved to frontend/src/contracts.json");
}

main().catch(console.error);