const mongoose = require("mongoose");
const passportLocalMongoose =
    require("passport-local-mongoose").default;

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true
    }
}); 
 
userSchema.plugin(passportLocalMongoose); //install = passport, passport-local, passport-local-mongoose

module.exports = mongoose.model("User", userSchema);
