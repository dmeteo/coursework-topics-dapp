import { expect } from "chai";
import { network } from "hardhat";
import type { Abi_CourseworkTopics } from "../generated/abis/CourseworkTopics.js";
import { loadAndExecuteDeploymentsFromFiles } from "../rocketh/environment.js";

const { provider, ethers, networkHelpers } = await network.create();

async function deployFixture() {
  const env = await loadAndExecuteDeploymentsFromFiles({ provider });
  const { address, abi } = env.get<Abi_CourseworkTopics>("CourseworkTopics");
  const [, studentA, studentB] = await ethers.getSigners();
  const a = await ethers.getContractAt(abi, address, studentA);
  const b = await ethers.getContractAt(abi, address, studentB);
  return { a, b, studentA, studentB };
}

describe("CourseworkTopics", function () {
  it("deploys a nonempty catalog with consecutive IDs and no selections", async function () {
    const { a } = await networkHelpers.loadFixture(deployFixture);
    const topics = await a.getTopics();

    expect(topics.length).to.be.greaterThan(0);
    for (const [index, topic] of topics.entries()) {
      expect(topic.id).to.equal(BigInt(index + 1));
      expect(topic.title.trim()).to.not.equal("");
      expect(topic.owner).to.equal(ethers.ZeroAddress);
    }
    expect(await a.getMyTopic()).to.equal(0n);
  });

  it("shows a selection in the catalog and only for the selecting address", async function () {
    const { a, b, studentA } = await networkHelpers.loadFixture(deployFixture);
    await a.selectTopic(2n);

    const topics = await a.getTopics();
    expect(topics[1].owner).to.equal(studentA.address);
    expect(await a.getMyTopic()).to.equal(2n);
    expect(await b.getMyTopic()).to.equal(0n);
  });

  it("emits TopicSelected with the student address and topic ID", async function () {
    const { a, studentA } = await networkHelpers.loadFixture(deployFixture);
    await expect(a.selectTopic(2n)).to.emit(a, "TopicSelected").withArgs(studentA.address, 2n);
  });

  it("rejects a second student trying to take an occupied topic", async function () {
    const { a, b, studentA } = await networkHelpers.loadFixture(deployFixture);
    await a.selectTopic(1n);

    await expect(b.selectTopic(1n)).to.be.revertedWith("Topic already taken");
    expect((await b.getTopics())[0].owner).to.equal(studentA.address);
    expect(await a.getMyTopic()).to.equal(1n);
    expect(await b.getMyTopic()).to.equal(0n);
  });

  it("preserves the first selection when a student tries to take another free topic", async function () {
    const { a, studentA } = await networkHelpers.loadFixture(deployFixture);
    await a.selectTopic(1n);

    await expect(a.selectTopic(2n)).to.be.revertedWith("Already selected a topic");
    const topics = await a.getTopics();
    expect(await a.getMyTopic()).to.equal(1n);
    expect(topics[0].owner).to.equal(studentA.address);
    expect(topics[1].owner).to.equal(ethers.ZeroAddress);
  });

  it("emits TopicReleased, clears the selection and allows another student to take the topic", async function () {
    const { a, b, studentA, studentB } = await networkHelpers.loadFixture(deployFixture);
    await a.selectTopic(2n);

    await expect(a.releaseTopic()).to.emit(a, "TopicReleased").withArgs(studentA.address, 2n);
    expect(await a.getMyTopic()).to.equal(0n);
    expect((await a.getTopics())[1].owner).to.equal(ethers.ZeroAddress);

    await b.selectTopic(2n);
    expect(await b.getMyTopic()).to.equal(2n);
    expect((await b.getTopics())[1].owner).to.equal(studentB.address);
  });

  it("rejects IDs below and above the catalog range without changing state", async function () {
    const { a } = await networkHelpers.loadFixture(deployFixture);
    const before = await a.getTopics();

    for (const id of [0n, BigInt(before.length) + 1n]) {
      await expect(a.selectTopic(id)).to.be.revertedWith("Invalid topic ID");
      expect(await a.getMyTopic()).to.equal(0n);
      expect(await a.getTopics()).to.deep.equal(before);
    }
  });
});
