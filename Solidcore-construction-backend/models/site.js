import mongoose from "mongoose";

const SiteSchema = new mongoose.Schema({
    "SITE NAME":{
        type:String,
        required:true,
        unique:true,    
    },
    "SITE ID":{
        type:String,
        required:true,
        unique:true,        
        
    }, 
    "SITE TYPE": {
      type: String,
      required: true,
      enum: ["Residential", "Commercial", "Industrial"]
    },

    LOCATION: {
      type: String,
      required: true,
      trim: true
    },

    "PROJECT SCALE": {
      type: Number,        // Sq.ft shown in UI
      required: true,
      min: 0
    },

    

    "PROJECT START DATE": {
      type: Date,
      required: true
    },

    "PROJECT END DATE": {
      type: Date,
      required: true
    },

    "CLIENT NAME": {
      type: String,
      required: true,
      trim: true
    },

    "CLIENT CONTACT NO": {
      type: String,
      required: true,
      trim: true,
      // Sri Lankan format example (accepts +94XXXXXXXXX or 0XXXXXXXXX)
      match: [/^(?:\+?[1-9]\d{7,14}|0\d{9})$/, 'Invalid contact number']
    },
    "SUPERVISOR ID": {
      type: String,
      trim: true,
      default: ''
    }
  },
  { timestamps: true }
);

// Ensure END DATE is not before START DATE
SiteSchema.pre('validate', function (next) {
  const start = this["PROJECT START DATE"];
  const end = this["PROJECT END DATE"];
  if (start && end && end < start) {
    return next(new Error("PROJECT END DATE cannot be before PROJECT START DATE"));
  }
  next();
});

const siteRegister =mongoose.model("siteRegister",SiteSchema)
export default siteRegister;