const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
  {
    propertyId: { type: String, required: true, unique: true },
    oldRefNo: { type: String, default: "" },

    project: { type: String, default: "" },
    zone: { type: String, default: "" },
    propertyTitle: { type: String, required: true },

    transactionType: { 
      type: String, 
      enum: ["For Sale", "For Rent", "For Lease"], 
      default: undefined // allows empty during step1
    },
    propertyType: { 
      type: String, 
      enum: ["Villa", "Apartment", "Condo", "ShopHouse Villa", "Penthouse", "Office", "Shop House"], 
      default: undefined
    },

    address: { type: String, default: "" },
    dateListed: { type: Date, default: Date.now },
    availabilityStatus: { 
      type: String, 
      enum: ["Available", "Occupied", "Under Maintenance", "Reserved"], 
      default: undefined 
    },

    size: { type: Number },
    bedrooms: { type: Number },
    bathrooms: { type: Number },
    floors: { type: Number },
    floorNumber: { type: Number },
    furnishing: { 
      type: String, 
      enum: ["Fully Furnished", "Semi Furnished", "Unfurnished"], 
      default: undefined 
    },
    yearBuilt: { type: Number },
    orientation: { type: String, default: "" },
    view: { type: String, default: "" },
    parkingAvailability: { type: String, default: "" },
    petPolicy: { type: String, default: "" },

    amenities: { type: [String], default: [] },
    nearbyAmenities: { type: String, default: "" },
    utilities: { type: [String], default: [] },
    projectFacilities: { type: [String], default: [] },

    description: { type: String, default: "" },

    propertyImages: { type: [String], default: [] },
    galleryCategories: { type: [String], default: [] },
    floorPlan: { type: String, default: "" },
    propertyVideo: { type: String, default: "" },

    landUseType: { type: String, default: "" },
    developerName: { type: String, default: "" },
    projectCompletionDate: { type: Number },

    // Pricing
    price: { type: Number },
    pricePerSqm: { type: String, default: "" },
    contractTerms: { type: String, default: "" },
    depositTerms: { type: String, default: "" },
    maintenanceFee: { type: Number },
    availableFrom: { type: Date },
    incentives: { type: String, default: "" },
    highlight: { type: Boolean, default: false },

    // Landlord
    landlordName: { type: String, default: "" },
    landlordPhone: { type: String, default: "" },
    landlordEmail: { type: String, default: "" },
    ownerType: { 
      type: String, 
      enum: ["Individual", "Company", "Real Estate Agency", "Developer"], 
      default: undefined 
    },
    landlordNotes: { type: String, default: "" },

    propertyDocuments: { type: [String], default: [] },
    bankInfo: { type: String, default: "" },

    // Agent Info
    propertyConsultantName: { type: String, default: "" },
    propertyConsultantPhone: { type: String, default: "" },
    agentEmail: { type: String, default: "" },

    internalNotes: { type: String, default: "" },
    autoExpiryDate: { type: Date },
    currency: { type: String, default: "VND" },

    multiLangDescription: { type: String, default: "" },

    // Social Links auto-generated
    socialMediaLinks: {
      facebook: { type: String, default: "" },
      twitter: { type: String, default: "" },
      linkedin: { type: String, default: "" }
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Property", propertySchema);
