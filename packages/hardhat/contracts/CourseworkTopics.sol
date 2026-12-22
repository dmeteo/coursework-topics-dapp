// SPDX-License-Identifier: MIT
pragma solidity ^0.8.30;

contract CourseworkTopics {
    struct Topic {
        uint256 id;
        string title;
        address owner;
    }

    Topic[] private topics;
    // IDs start at 1 so the default value 0 means no selection.
    mapping(address => uint256) private topicByAddress;

    event TopicSelected(address indexed student, uint256 indexed topicId);
    event TopicReleased(address indexed student, uint256 indexed topicId);

    constructor(string[] memory titles) {
        require(titles.length > 0, "No topics");
        for (uint256 i = 0; i < titles.length; i++) {
            require(bytes(titles[i]).length > 0, "Empty title");
            topics.push(Topic(i + 1, titles[i], address(0)));
        }
    }

    function getTopics() external view returns (Topic[] memory) {
        return topics;
    }

    function getMyTopic() external view returns (uint256) {
        return topicByAddress[msg.sender];
    }

    function selectTopic(uint256 topicId) external {
        require(topicId > 0 && topicId <= topics.length, "Invalid topic ID");
        require(topicByAddress[msg.sender] == 0, "Already selected a topic");
        Topic storage topic = topics[topicId - 1];
        require(topic.owner == address(0), "Topic already taken");

        topic.owner = msg.sender;
        topicByAddress[msg.sender] = topicId;
        emit TopicSelected(msg.sender, topicId);
    }

    function releaseTopic() external {
        uint256 topicId = topicByAddress[msg.sender];
        require(topicId != 0, "No topic selected");

        topics[topicId - 1].owner = address(0);
        delete topicByAddress[msg.sender];
        emit TopicReleased(msg.sender, topicId);
    }
}
