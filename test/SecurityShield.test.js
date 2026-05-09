const { expect } = require("chai");

describe("SecurityShield", function () {
  let securityShield;
  let owner;

  beforeEach(async function () {
    const SecurityShield = await ethers.getContractFactory("SecurityShield");
    securityShield = await SecurityShield.deploy();
    await securityShield.waitForDeployment();
    [owner] = await ethers.getSigners();
  });

  it("Should store a report", async function () {
    await securityShield.storeReport(
      "0x123",
      75,
      "High",
      "Reentrancy vulnerability",
      "Use checks-effects-interactions"
    );
    const report = await securityShield.getReport(0);
    expect(report.riskScore).to.equal(75);
  });
});