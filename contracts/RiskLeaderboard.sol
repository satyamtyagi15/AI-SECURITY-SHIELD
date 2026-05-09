// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./BountyToken.sol";

contract RiskLeaderboard {
    struct ScoreEntry {
        address user;
        string contractAddress;
        uint256 riskScore;
        uint256 timestamp;
    }

    ScoreEntry[] public allScores;
    BountyToken public bountyToken;
    uint256 public rewardAmount = 10 * 10 ** 18; // 10 tokens (assuming 18 decimals)

    event ScoreAdded(address indexed user, string contractAddress, uint256 riskScore, uint256 timestamp);

    constructor(address _bountyTokenAddress) {
        bountyToken = BountyToken(_bountyTokenAddress);
    }

    function addScore(string memory _contractAddress, uint256 _riskScore) external {
        require(_riskScore <= 100, "Risk score must be <= 100");
        allScores.push(ScoreEntry({
            user: msg.sender,
            contractAddress: _contractAddress,
            riskScore: _riskScore,
            timestamp: block.timestamp
        }));
        emit ScoreAdded(msg.sender, _contractAddress, _riskScore, block.timestamp);

        // Reward the user with bounty tokens
        bountyToken.mintReward(msg.sender, rewardAmount);
    }

    function getAllScores() external view returns (ScoreEntry[] memory) {
        return allScores;
    }

    function getTotalEntries() external view returns (uint256) {
        return allScores.length;
    }

    // Optional: allow owner to update reward amount
    function setRewardAmount(uint256 newAmount) external {
        require(msg.sender == bountyToken.owner(), "Only token owner can change reward");
        rewardAmount = newAmount;
    }
}