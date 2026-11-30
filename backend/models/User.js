const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 60
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 254
        },

        password: {
            type: String,
            required: true,
            minlength: 8,
            select: false
        },

        role: {
            type: String,
            enum: ["admin", "manager", "employee"],
            default: "employee"
        },

        department: {
            type: String,
            trim: true,
            maxlength: 60,
            default: "General"
        }
    },
    {
        timestamps: true,
        strict: "throw"
    }
);

// Hash password before saving
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;

    const rounds = Number(process.env.BCRYPT_SALT_ROUNDS) || 12;

    this.password = await bcrypt.hash(this.password, rounds);
});

// Compare passwords
userSchema.methods.comparePassword = function (enteredPassword) {
    return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);