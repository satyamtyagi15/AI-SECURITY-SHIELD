const hre = require("hardhat");

async function main() {
  const SecurityShield = await hre.ethers.getContractFactory("SecurityShield");
  const securityShield = await SecurityShield.deploy();
  await securityShield.waitForDeployment();
  console.log("SecurityShield deployed to:", await securityShield.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});