import { expect } from "chai";
import { network } from "hardhat";
import type { Abi_CourseworkTopics } from "../generated/abis/CourseworkTopics.js";
import { loadAndExecuteDeploymentsFromFiles } from "../rocketh/environment.js";

const { provider, ethers } = await network.create();

describe("CourseworkTopics", function () {
  it("deploys a nonempty catalog with consecutive IDs and no selections", async function () {
    const env = await loadAndExecuteDeploymentsFromFiles({ provider });
    const { address, abi } = env.get<Abi_CourseworkTopics>("CourseworkTopics");
    const contract = await ethers.getContractAt(abi, address);
    const topics = await contract.getTopics();

    expect(topics.length).to.be.greaterThan(0);
    for (const [index, topic] of topics.entries()) {
      expect(topic.id).to.equal(BigInt(index + 1));
      expect(topic.title.trim()).to.not.equal("");
      expect(topic.owner).to.equal(ethers.ZeroAddress);
    }
    expect(await contract.getMyTopic()).to.equal(0n);
  });
});
