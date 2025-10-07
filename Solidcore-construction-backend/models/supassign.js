import mongoose from "mongoose";

const userregisterSchema = new mongoose.Schema({
    "Name of the supervisor":{
        type:String,
        required:true,
    },
    "supervisor ID":{
        type:String,
        required:true,
    },
     "ASSIGNED SITE ID":{
        type:String,
        required:true,
        unique: true  // Only ONE supervisor can be assigned to a site at a time
     },
     NIC:{
        type:String,
        required:true,
     },
    "allocatedPeriod": {
      "type": "object",
      "additionalProperties": false,
      "properties": {
        "from": { "type": "string", "format": "date" },
        "to":   { "type": "string", "format": "date" }
      },
      "required": ["from", "to"]
    },
    "CONTACT NO":{
        type:String,
        required:true,
    },
    EMAIL:{
        type:String,
        required:true,
    }
    
}, { timestamps: true })

// Note: ASSIGNED SITE ID is unique, meaning only one supervisor can be assigned to a site
// But a supervisor can be assigned to multiple different sites (supervisor ID is not unique)

const UserRegister = mongoose.model('UserRegister',userregisterSchema)
export default UserRegister;