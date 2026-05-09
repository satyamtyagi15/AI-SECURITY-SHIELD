const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const SecurityMonitor = await hre.ethers.getContractFactory("SecurityMonitor");
  const monitor = await SecurityMonitor.deploy();
  await monitor.waitForDeployment();
  const monitorAddress = await monitor.getAddress();
  console.log("SecurityMonitor deployed to:", monitorAddress);

  const contractsPath = path.join(__dirname, "../frontend/src/contracts.json");
  let contracts = {};
  if (fs.existsSync(contractsPath)) {
    contracts = JSON.parse(fs.readFileSync(contractsPath, "utf8"));
  }
  contracts.SecurityMonitor = monitorAddress;
  fs.writeFileSync(contractsPath, JSON.stringify(contracts, null, 2));
  console.log("Address saved to frontend/src/contracts.json");
}

main().catch(console.error);