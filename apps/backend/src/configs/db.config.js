import mongoose from "mongoose";
import dns from "node:dns";
import { ENV } from "../configs/env.config.js";
import Member from "../modules/member/member.model.js";

const reconcileMemberIndexes = async () => {
  try {
    await Member.collection.dropIndex("email_1_organizationId_1");
    console.log("✅ Dropped stale members email_1_organizationId_1 index");
  } catch (error) {
    if (error.codeName !== "IndexNotFound" && error.code !== 27) {
      throw error;
    }
  }

  await Member.syncIndexes();
};

export const connectDB = async () => {
  try {
    // Fix for "querySrv ECONNREFUSED" which happens on some networks
    // when the default DNS doesn't handle SRV records correctly.
    dns.setServers(["8.8.8.8", "8.8.4.4"]);

    const conn = await mongoose.connect(ENV.MONGODB_URI);
    await reconcileMemberIndexes();
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};
