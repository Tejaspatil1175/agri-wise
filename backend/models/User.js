import mongoose from "mongoose";
import validator from "validator";
import jwt from "jsonwebtoken";

/**
 * User Schema Validation Rules
 * 
 * firstName:
 * - Required
 * - String
 * - Trimmed
 * 
 * lastName:
 * - Required
 * - String
 * - Trimmed
 * 
 * dob:
 * - Required
 * - String format (YYYY-MM-DD)
 * 
 * profession:
 * - Required
 * - Must be 'farmer' or 'researcher'
 * 
 * contact:
 * - Required
 * - 10 digits only
 * - No spaces or special characters
 * 
 * email:
 * - Required
 * - Valid email format
 * - Unique (no duplicates)
 * - Lowercase
 * - Trimmed
 * 
 * password:
 * - Required
 * - Minimum 8 characters
 */

const userSchema = new mongoose.Schema({
  firstName: {
    type: String,
    required: [true, "Please enter your first name"],
    trim: true,
  },
  middleName: {
    type: String,
    trim: true,
    default: "",
  },
  lastName: {
    type: String,
    required: [true, "Please enter your last name"],
    trim: true,
  },
  dob: {
    type: String,
    required: [true, "Please enter your date of birth"],
  },
  profession: {
    type: String,
    required: [true, "Please specify your profession"],
    enum: {
      values: ["farmer", "researcher"],
      message: "Profession must be either 'farmer' or 'researcher'",
    },
  },
  role: {
    type: String,
    enum: {
      values: ["farmer", "researcher"],
      message: "Role must be either 'farmer' or 'researcher'",
    },
    default: function() {
      return this.profession || "farmer";
    }
  },
  contact: {
    type: String,
    required: [true, "Please enter your contact number"],
    validate: {
      validator: function (v) {
        return /^\d{10}$/.test(v);
      },
      message: "Contact must be a 10-digit number",
    },
  },
  email: {
    type: String,
    required: [true, "Please enter your email"],
    unique: true,
    lowercase: true,
    trim: true,
    validate: {
      validator: validator.isEmail,
      message: "Please enter a valid email",
    },
  },
  password: {
    type: String,
    required: [true, "Please enter your password"],
    minLength: [8, "Password should be at least 8 characters"],
    select: true,
  },
}, {
  timestamps: true
});

// Remove all password hashing and comparison logic
userSchema.methods.getJWTToken = function () {
  return jwt.sign({ id: this._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES,
  });
};

const User = mongoose.model("User", userSchema);
export default User;
