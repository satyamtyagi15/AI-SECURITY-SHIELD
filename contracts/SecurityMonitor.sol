// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract SecurityMonitor {
    struct MonitoredContract {
        address contractAddress;
        uint256 riskScore;
        uint256 lastCheck;
        bool isActive;
        string alertMessage;
    }

    mapping(address => MonitoredContract) public monitoredContracts;
    address[] public allMonitored;

    event ContractMonitored(address indexed contractAddress, uint256 riskScore);
    event AlertTriggered(address indexed contractAddress, string message);

    function startMonitoring(address _contract, uint256 _riskScore) external {
        require(_contract != address(0), "Invalid address");
        if (monitoredContracts[_contract].contractAddress == address(0)) {
            allMonitored.push(_contract);
        }
        monitoredContracts[_contract] = MonitoredContract({
            contractAddress: _contract,
            riskScore: _riskScore,
            lastCheck: block.timestamp,
            isActive: true,
            alertMessage: ""
        });
        emit ContractMonitored(_contract, _riskScore);
    }

    function triggerAlert(address _contract, string calldata _message) external {
        require(monitoredContracts[_contract].isActive, "Not monitored");
        monitoredContracts[_contract].alertMessage = _message;
        monitoredContracts[_contract].lastCheck = block.timestamp;
        emit AlertTriggered(_contract, _message);
    }

    function stopMonitoring(address _contract) external {
        require(monitoredContracts[_contract].isActive, "Not active");
        monitoredContracts[_contract].isActive = false;
    }

    function getMonitoredCount() external view returns (uint256) {
        return allMonitored.length;
    }

    function getAllMonitored() external view returns (address[] memory) {
        return allMonitored;
    }

    function getAlert(address _contract) external view returns (string memory) {
        return monitoredContracts[_contract].alertMessage;
    }
}