import mongoose, { Schema } from "mongoose";

const OwnerSchema: Schema = new Schema(
  {
    ownerCode: { type: String, required: true, unique: true },
    companyName: { type: String, required: true },
    ownerName: { type: String, required: true },
    username: { type: String, required: true, unique: true },
    phone: { type: String, default: "" },
    status: { type: String, default: "Active" },
    isSuperAdmin: { type: Boolean, default: false },
    createdBy: { type: String, default: "VD0001" },
  },
  { timestamps: true }
);

export default mongoose.models.Owner || mongoose.model("Owner", OwnerSchema);
