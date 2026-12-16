import mongoose, { Schema } from "mongoose";

const UserSchema: Schema = new Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String },
  driverId: { type: String },
  name: { type: String },
  phone: { type: String },
  status: { type: String, default: "Active" },
  driverLevel: { type: String, default: "" },
  companyId: { type: String, default: "SENU" },
  // Store the raw array just in case
  rawValues: { type: [Schema.Types.Mixed] },
}, { timestamps: true });

export default mongoose.models.User || mongoose.model("User", UserSchema);
