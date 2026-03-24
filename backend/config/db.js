const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("mongodb connect successfully")
    } catch (error) {
        console.log("Mongodb error:", error.message)
    }
}

module.exports = { connectDB }