// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract SecurityShield {
    struct Report {
        string contractAddress;
        uint256 riskScore;
        string riskLevel;
        string findings;
        string recommendations;
        uint256 timestamp;
    }

    Report[] public reports;
    mapping(address => uint256[]) public userReports;

    event ReportCreated(address indexed user, uint256 reportId, uint256 riskScore);

    function storeReport(
        string memory _contractAddress,
        uint256 _riskScore,
        string memory _riskLevel,
        string memory _findings,
        string memory _recommendations
    ) public returns (uint256) {
        uint256 reportId = reports.length;
        reports.push(Report({
            contractAddress: _contractAddress,
            riskScore: _riskScore,
            riskLevel: _riskLevel,
            findings: _findings,
            recommendations: _recommendations,
            timestamp: block.timestamp
        }));
        userReports[msg.sender].push(reportId);
        emit ReportCreated(msg.sender, reportId, _riskScore);
        return reportId;
    }

    function getReport(uint256 _reportId) public view returns (Report memory) {
        require(_reportId < reports.length, "Report does not exist");
        return reports[_reportId];
    }

    function getUserReports(address _user) public view returns (uint256[] memory) {
        return userReports[_user];
    }
}