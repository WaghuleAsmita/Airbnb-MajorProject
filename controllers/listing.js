const Listing = require("../models/listing");

module.exports.index = async(req, res) => {
    const allListings = await Listing.find({});
    res.render("listings/index", {allListings});//main error occure bacause index.ejs
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
    .populate({path:"reviews", populate: {path: "author"},})
    .populate("owner");

    if(!listing) {
        req.flash("error", "Listing you requested for does not exits");
        res.redirect("/listings");
    }
    res.render("listings/show.ejs", {listing});
};

module.exports.createListing = async(req, res) => {
    //firstly validate
    // let {title, description, price , image, country, location} = req.body; it comment 
    //because in new.ejs listing[title]
    //let listing = req.body.listing;
    
    // if(!req.body.listing) {
    //     throw new ExpressError(400, "send valid data for listing");
    // }

    let url = req.file.path;
    let filename = req.file.filename;

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = {url, filename};
    await newListing.save();
    req.flash("success", "new listing created");
    res.redirect("/listings");
    
    //for title,description,location missing
    // if(!newListing.title) {
    //     throw new ExpressError(400, "Title is missing");
    // }

    // if(!newListing.description) {
    //     throw new ExpressError(400, "Description is missing");
    // }

    // if(!newListing.location) {
    //     throw new ExpressError(400, "Location is missing");
    // }

    
    //console.log(listing);   
};

module.exports.renderEditForm = async(req, res) =>{

    // if(!req.body.listing) {
    //     throw new ExpressError(400, "send valid data for listing");
    // }

    // if (!listing) {
    //     throw new ExpressError(404, "Listing not found");
    // }

    let { id } = req.params;
    const listing = await Listing.findById(id);

    if(!listing) {
        req.flash("error", "Listing you want to update is deleted");
        res.redirect("/listings");
    } 

    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250"); 
    res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.updateListing = async(req, res) => {   
    let { id } = req.params;
    let listing = await Listing.findByIdAndUpdate(id, req.body.listing); //{..req.body.listing}

    if(typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = {url, filename};
        await listing.save();
    }

    req.flash("success", "listing updated");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async(req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success", "listing deleted!");
    res.redirect("/listings");
};