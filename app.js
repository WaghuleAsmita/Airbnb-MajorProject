if(process.env.NODE_ENV != "production") {
    require("dotenv").config();
}
//console.log(process.env.SOMETHING);


const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/expressError.js");
const session = require("express-session");
const MongoStore = require("connect-mongo").default;
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

const listingRouter = require("./routes/listing.js"); //get listing from another folder
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

const dbUrl = process.env.MONGO_URL;

main()  
    .then(() => { 
        console.log("connect to db"); 
    }) 
    .catch((err) => {
        console.log(err);
    })

async function main() {
    await mongoose.connect(dbUrl);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);//footer
app.use(express.static(path.join(__dirname, "/public")));// "/"

const store = MongoStore.create({
    mongoUrl: process.env.MONGO_URL,
    crypto: {
        secret: process.env.SECRET,  // must NOT be empty
    },
    touchAfter: 24 * 3600,
});


store.on("error", (err) => {
    console.log("Error in MONGO SESSION STORE", err);
});

const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true,
    },
};

// app.get("/", (req, res) => {
//     res.send("Hi, I am root");
// });

app.use(session(sessionOptions));
app.use(flash()); //use flash when we create new listing

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());//store data
passport.deserializeUser(User.deserializeUser());//unstore data

app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
});

//demo user passport add username automatically
// app.get("/demouser", async (req, res) => {
//     let fakeUser = new User({
//         email: "student@gmail.com",
//         username: "dipali"
//     });

//     let registerUser = await User.register(fakeUser, "helloworld");
//     res.send(registerUser);
// });

// const validateReview = (req, res, next) => {
//     let {error} = reviewSchema.validate(req.body);
//     //console.log(result); el = element
//     if(error) {
//         let errMSG = error.details.map((el) => el.message).join(",");
//         throw new ExpressError(400, errMSG);
//     } else {
//         next();
//     }
// };

//important
//listing from routes/listing.js
app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);


// app.all("*", (req, res, next) => {
//     res.status(404).send("Page Not Found");
//     //next(new ExpressError(404, "page not found"));
// });


//middleware
// app.use((err, req, res, next) => {
//     let {statusCode = 500, message = "something went wrong"} = err;
//     res.status(statusCode).render("error.ejs", { message });
//     //res.status(statusCode).send(message);
//     //res.send("something went wrong");
// });



app.use((req, res, next) => {
    const err = new Error("Page Not Found");
    err.statusCode = 404;
    next(err);
});


// ERROR HANDLING MIDDLEWARE (must have 4 params) chatgpt // res.send("new review saved");
app.use((err, req, res, next) => {
    const { statusCode = 500 } = err;
    res.status(statusCode).render("error.ejs", { err });
});
 
app.listen(8080, () => {
    console.log("server is listening to port 8080.");
});