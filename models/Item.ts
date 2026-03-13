import mongoose from "mongoose";

const DeliveryOptionsSchema = new mongoose.Schema(
  {
    shipByMail:   { type: Boolean, default: false },
    pickupOnSite: { type: Boolean, default: false },
  },
  { _id: false }
);

const BidSchema = new mongoose.Schema(
  {
    userId:   { type: String },
    amount:   { type: Number },
    placedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ItemSchema = new mongoose.Schema(
  {
    userId:    { type: String },
    updatedBy: { type: String },

    title:       { type: String },
    category:    { type: String },
    description: { type: String },

    condition: {
      type: String,
      enum: ["Neuf", "Comme neuf", "Excellent état", "Très bon état", "Bon état", "État correct"],
      default: null,
    },

    startingPrice: { type: Number },
    minIncrement:  { type: Number, default: 1 },
    currentPrice:  { type: Number },

    imageUrls: { type: [String], default: [] },

    deliveryOptions: { type: DeliveryOptionsSchema, default: {} },

    postalCode: { type: String },
    city:       { type: String },

    status: { type: String },
    active: { type: Boolean },
    winnerId: { type: String, default: null },

    bidHistory: { type: [BidSchema], default: [] },

    displayStartTime: { type: Date },
    expirationDate:   { type: Date },
    lastStatusUpdate: { type: Date },
  },
  {
    timestamps: true,
    strict: false,
  }
);

ItemSchema.index({ userId: 1 });
ItemSchema.index({ status: 1 });
ItemSchema.index({ category: 1 });
ItemSchema.index({ condition: 1 });
ItemSchema.index({ expirationDate: 1 });

delete (mongoose.models as any).Item;
export default mongoose.model("Item", ItemSchema, "Items");