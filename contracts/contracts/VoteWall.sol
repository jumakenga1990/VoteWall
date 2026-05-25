// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract VoteWall {
    struct Proposal {
        address author;
        string title;
        string description;
        string category;
        uint256 yesVotes;
        uint256 noVotes;
        uint256 deadline;
        uint256 createdAt;
    }

    Proposal[] public proposals;
    mapping(uint256 => mapping(address => bool)) public hasVoted;
    mapping(address => uint256[]) private myProposals;

    function propose(string calldata title, string calldata description, string calldata category, uint256 durationDays) external returns (uint256) {
        uint256 id = proposals.length;
        proposals.push(Proposal(msg.sender, title, description, category, 0, 0, block.timestamp + durationDays * 1 days, block.timestamp));
        myProposals[msg.sender].push(id);
        return id;
    }

    function vote(uint256 id, bool yes) external {
        require(block.timestamp < proposals[id].deadline, "Voting ended");
        require(!hasVoted[id][msg.sender], "Already voted");
        hasVoted[id][msg.sender] = true;
        if (yes) proposals[id].yesVotes++;
        else proposals[id].noVotes++;
    }

    function getProposal(uint256 id) external view returns (Proposal memory) { return proposals[id]; }
    function getMyProposals() external view returns (uint256[] memory) { return myProposals[msg.sender]; }
    function getRecent(uint256 count) external view returns (Proposal[] memory) {
        uint256 total = proposals.length;
        uint256 n = count > total ? total : count;
        Proposal[] memory result = new Proposal[](n);
        for (uint256 i = 0; i < n; i++) result[i] = proposals[total - 1 - i];
        return result;
    }
    function totalProposals() external view returns (uint256) { return proposals.length; }
}
