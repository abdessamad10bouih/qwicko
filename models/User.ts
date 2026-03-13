import mongoose from "mongoose";
const CountrySchema = new mongoose.Schema(
  {
    code: { type: String, required: true },  // e.g. "CH"
    label: { type: String, required: true }, // e.g. "Suisse"
  },
  { _id: false }
);

const ProfileSchema = new mongoose.Schema(
  {
    name: String,
    address: String,
    postalCode: String,
    city: String,
    country: CountrySchema, // { code, label }
    phone: String,
    avatar: String,         // Cloudinary URL
  },
  { _id: false, strict: false }
);

const EmailSchema = new mongoose.Schema(
  {
    address: { type: String, required: true },
    verified: { type: Boolean, default: false },
  },
  { _id: false }
);

const UserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },

    emails: {
      type: [EmailSchema],
      default: [],
    },

    username: {
      type: String,
    },

    password: {
      type: String,
      required: true,
    },

    profile: ProfileSchema,

    isAdmin: {
      type: Boolean,
      default: false,
    },

    adminIsValidated: {
      type: Boolean,
      default: false,
    },

    isAcceptedTerms: {
      type: Boolean,
      default: false,
    },

    verified: {
      type: Boolean,
      default: false,
    },

    verificationToken: String,
    verificationTokenExpires: Date,

    wonItems: {
      type: [
        {
          itemId: { type: mongoose.Schema.Types.ObjectId, required: true },
          title: { type: String },
          imageUrl: { type: String },
          finalPrice: { type: Number },
          wonAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model("User", UserSchema);