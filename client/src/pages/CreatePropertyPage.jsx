import React, { useState, useEffect } from "react";
import axios from "axios";

// --- Reusable Inputs ---
const Input = ({ label, name, value, onChange, type = "text", disabled, placeholder }) => (
  <div className="mb-4">
    <label className="form-label text-dark mb-2" style={{ fontSize: "14px", fontWeight: "500" }}>
      {label}
    </label>
    <input
      type={type}
      name={name}
      value={value || ""}
      onChange={onChange}
      disabled={disabled}
      placeholder={placeholder || `Enter ${label.toLowerCase()}`}
      className="form-control"
      style={{ 
        padding: "10px 12px", 
        fontSize: "14px",
        border: "1px solid #dee2e6",
        borderRadius: "4px"
      }}
    />
  </div>
);

const Select = ({ label, name, value, options, onChange, placeholder }) => (
  <div className="mb-4">
    <label className="form-label text-dark mb-2" style={{ fontSize: "14px", fontWeight: "500" }}>
      {label}
    </label>
    <select 
      name={name} 
      value={value || ""} 
      onChange={onChange} 
      className="form-select"
      style={{ 
        padding: "10px 12px", 
        fontSize: "14px",
        border: "1px solid #dee2e6",
        borderRadius: "4px"
      }}
    >
      <option value="">{placeholder || `Select ${label.toLowerCase()}`}</option>
      {options?.map(opt => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  </div>
);

const MultiSelect = ({ label, field, values, options, onToggle }) => (
  <div className="mb-4">
    <label className="form-label text-dark mb-2" style={{ fontSize: "14px", fontWeight: "500" }}>
      {label}
    </label>
    <div className="d-flex flex-wrap gap-2">
      {options?.map(opt => (
        <div key={opt} className="form-check me-3">
          <input
            type="checkbox"
            className="form-check-input"
            checked={values.includes(opt)}
            onChange={() => onToggle(field, opt)}
            style={{ marginTop: "4px" }}
          />
          <label className="form-check-label" style={{ fontSize: "14px" }}>{opt}</label>
        </div>
      ))}
    </div>
  </div>
);

const PropertyForm = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [propertyId, setPropertyId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [availableZones, setAvailableZones] = useState([]);

  const steps = [
    { number: 1, title: "Property Info", completed: false },
    { number: 2, title: "Pricing & Landlord", completed: false }
  ];

  const defaultMasterData = {
    projects: ["Empire City", "Vinhomes Central Park", "The Manor", "Gateway Thao Dien"],
    zones: {
      "Empire City": ["Zone A", "Zone B", "Zone C"],
      "Vinhomes Central Park": ["Landmark 1", "Landmark 2", "Park 1"],
      "The Manor": ["Tower A", "Tower B"],
      "Gateway Thao Dien": ["Madison", "Aspen", "Avalon"]
    },
    propertyTypes: ["Villa", "Apartment", "Condo", "ShopHouse Villa", "Penthouse", "Office", "Shop House"],
    transactionTypes: ["For Sale", "For Rent", "For Lease"],
    availabilityStatuses: ["Available", "Occupied", "Under Maintenance", "Reserved"],
    furnishingTypes: ["Fully Furnished", "Semi Furnished", "Unfurnished"],
    orientations: ["North", "South", "East", "West", "Northeast", "Northwest", "Southeast", "Southwest"],
    views: ["City View", "River View", "Garden View", "Pool View", "Street View"],
    parkingOptions: ["No Parking", "1 Space", "2 Spaces", "3+ Spaces"],
    petPolicies: ["Pets Allowed", "No Pets", "Small Pets Only", "Negotiable"],
    amenities: ["Swimming Pool", "Gym", "Garden", "Balcony", "Terrace", "BBQ Area"],
    utilities: ["Water", "Electricity", "Gas", "Internet", "Cable TV", "Air Conditioning"],
    projectFacilities: ["Security 24/7", "Elevator", "Parking", "Playground", "Tennis Court", "Sauna"],
    ownerTypes: ["Individual", "Company", "Real Estate Agency", "Developer"],
    landUseTypes: ["Residential", "Commercial", "Mixed Use", "Industrial"],
    galleryCategories: ["Living Room", "Bedroom", "Kitchen", "Bathroom", "Exterior"]
  };

  const [formData, setFormData] = useState({
    propertyId: "",
    oldRefNo: "",
    project: "",
    zone: "",
    propertyTitle: "",
    transactionType: "",
    propertyType: "",
    address: "",
    dateListed: new Date().toISOString().split("T")[0],
    availabilityStatus: "",
    size: "",
    bedrooms: "",
    bathrooms: "",
    floors: "",
    floorNumber: "",
    furnishing: "",
    yearBuilt: "",
    orientation: "",
    view: "",
    parkingAvailability: "",
    petPolicy: "",
    amenities: [],
    nearbyAmenities: "",
    utilities: [],
    projectFacilities: [],
    description: "",
    propertyImages: [],
    galleryCategories: [],
    floorPlan: null,
    propertyVideo: "",
    landUseType: "",
    developerName: "",
    projectCompletionDate: "",
    price: "",
    pricePerSqm: "",
    contractTerms: "",
    depositTerms: "",
    maintenanceFee: "",
    availableFrom: "",
    incentives: "",
    highlight: false,
    landlordName: "",
    landlordPhone: "",
    landlordEmail: "",
    ownerType: "",
    landlordNotes: "",
    propertyDocuments: [],
    bankInfo: "",
    propertyConsultantName: "Ms. Tran",
    propertyConsultantPhone: "+84 987 654 321",
    agentEmail: "agent@agency.com",
    internalNotes: "",
    autoExpiryDate: "",
    currency: "VND",
    multiLangDescription: ""
  });

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    if (type === "file") {
      setFormData(prev => ({ ...prev, [name]: Array.from(files) }));
    } else if (type === "checkbox") {
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleMultiSelect = (field, value) => {
    setFormData(prev => {
      const current = prev[field] || [];
      return {
        ...prev,
        [field]: current.includes(value)
          ? current.filter(item => item !== value)
          : [...current, value]
      };
    });
  };

  const handleProjectChange = (e) => {
    const project = e.target.value;
    setFormData(prev => ({ ...prev, project, zone: "" }));
    setAvailableZones(defaultMasterData.zones[project] || []);
  };

  const handleNext = async () => {
    try {
      setLoading(true);

      const payload = new FormData();
      Object.keys(formData).forEach(key => {
        if (Array.isArray(formData[key])) {
          formData[key].forEach(item => payload.append(key, item));
        } else {
          payload.append(key, formData[key]);
        }
      });

      if (currentStep === 0) {
        // Step 1: POST
        const res = await axios.post("http://localhost:5000/api/properties/step1", payload, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        setPropertyId(res.data._id);
        setCurrentStep(1);
        //alert("Step 1 completed, property created!");
      } else if (currentStep === 1) {
        // Step 2: PUT
        if (!propertyId) return alert("Property ID missing from Step 1");

        const res = await axios.put(`http://localhost:5000/api/properties/step2/${propertyId}`, payload, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        alert("Property updated successfully!");
        
        // Reset form
        setFormData({
          propertyId: "",
          oldRefNo: "",
          project: "",
          zone: "",
          propertyTitle: "",
          transactionType: "",
          propertyType: "",
          address: "",
          price: "",
          size: "",
          bedrooms: "",
          bathrooms: "",
          propertyImages: [],
          description: "",
          landlordName: "",
          landlordPhone: "",
          landlordEmail: "",
          amenities: [],
          utilities: [],
          projectFacilities: []
        });
        setPropertyId(null);
        setCurrentStep(0);
      }
    } catch (err) {
      console.error(err);
      alert("Submission failed: " + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handlePrevious = () => setCurrentStep(prev => Math.max(prev - 1, 0));

  return (
    <div className="container-fluid" style={{ backgroundColor: "#f8f9fa", minHeight: "100vh", padding: "20px" }}>
      <div className="card shadow-sm border-0" style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div className="card-header bg-white border-bottom" style={{ padding: "20px 30px" }}>
          <h4 className="mb-0" style={{ fontSize: "20px", fontWeight: "600", color: "#212529" }}>
            Create Property
          </h4>
          
          {/* Step indicators */}
          <div className="d-flex gap-4 mt-3">
            {steps.map((step, idx) => (
              <div key={step.number} className="d-flex align-items-center">
                <div 
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    backgroundColor: idx === currentStep ? "#0d6efd" : "#e9ecef",
                    color: idx === currentStep ? "white" : "#6c757d",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: "600",
                    fontSize: "14px"
                  }}
                >
                  {step.number}
                </div>
                <span className="ms-2" style={{ fontSize: "14px", color: idx === currentStep ? "#0d6efd" : "#6c757d" }}>
                  {step.title}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-body" style={{ padding: "30px" }}>
          {loading && (
            <div className="text-center mb-4">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-2 text-muted">Processing...</p>
            </div>
          )}

          {currentStep === 0 && (
            <div className="row">
              <div className="col-md-4">
                <Input label="Property ID" name="propertyId" value={formData.propertyId} disabled placeholder="Auto-generated" />
              </div>
              <div className="col-md-4">
                <Input label="Old Ref No" name="oldRefNo" value={formData.oldRefNo} onChange={handleChange} placeholder="Enter reference number" />
              </div>
              <div className="col-md-4">
                <Select label="Project" name="project" value={formData.project} options={defaultMasterData.projects} onChange={handleProjectChange} placeholder="Select project" />
              </div>
              <div className="col-md-4">
                <Select label="Zone" name="zone" value={formData.zone} options={availableZones} onChange={handleChange} placeholder="Select zone" />
              </div>
              <div className="col-md-8">
                <Input label="Property Title" name="propertyTitle" value={formData.propertyTitle} onChange={handleChange} placeholder="Enter property title" />
              </div>
              <div className="col-md-6">
                <Select label="Transaction Type" name="transactionType" value={formData.transactionType} options={defaultMasterData.transactionTypes} onChange={handleChange} placeholder="Select transaction type" />
              </div>
              <div className="col-md-6">
                <Select label="Property Type" name="propertyType" value={formData.propertyType} options={defaultMasterData.propertyTypes} onChange={handleChange} placeholder="Select property type" />
              </div>
              <div className="col-12">
                <Input label="Address" name="address" value={formData.address} onChange={handleChange} placeholder="Enter full address" />
              </div>
              <div className="col-md-4">
                <Input label="Size (sqm)" name="size" type="number" value={formData.size} onChange={handleChange} placeholder="Enter size" />
              </div>
              <div className="col-md-4">
                <Input label="Bedrooms" name="bedrooms" type="number" value={formData.bedrooms} onChange={handleChange} placeholder="Number of bedrooms" />
              </div>
              <div className="col-md-4">
                <Input label="Bathrooms" name="bathrooms" type="number" value={formData.bathrooms} onChange={handleChange} placeholder="Number of bathrooms" />
              </div>
              <div className="col-md-6">
                <Input label="Price" name="price" type="number" value={formData.price} onChange={handleChange} placeholder="Enter price" />
              </div>
              <div className="col-md-6">
                <Select label="Availability Status" name="availabilityStatus" value={formData.availabilityStatus} options={defaultMasterData.availabilityStatuses} onChange={handleChange} placeholder="Select status" />
              </div>
              <div className="col-12">
                <MultiSelect label="Amenities" field="amenities" values={formData.amenities} options={defaultMasterData.amenities} onToggle={handleMultiSelect} />
              </div>
              <div className="col-12">
                <div className="mb-4">
                  <label className="form-label text-dark mb-2" style={{ fontSize: "14px", fontWeight: "500" }}>
                    Property Images
                  </label>
                  <input 
                    type="file" 
                    name="propertyImages" 
                    multiple 
                    onChange={handleChange} 
                    className="form-control"
                    style={{ 
                      padding: "10px 12px", 
                      fontSize: "14px",
                      border: "1px solid #dee2e6",
                      borderRadius: "4px"
                    }}
                  />
                  <small className="text-muted">Recommended: (jpg/png/svg)</small>
                </div>
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div className="row">
              <div className="col-md-6">
                <Input label="Landlord Name" name="landlordName" value={formData.landlordName} onChange={handleChange} placeholder="Enter landlord name" />
              </div>
              <div className="col-md-6">
                <Input label="Landlord Phone" name="landlordPhone" value={formData.landlordPhone} onChange={handleChange} placeholder="Enter phone number" />
              </div>
              <div className="col-md-6">
                <Input label="Landlord Email" name="landlordEmail" value={formData.landlordEmail} onChange={handleChange} placeholder="Enter email address" />
              </div>
              <div className="col-md-6">
                <Input label="Contract Terms" name="contractTerms" value={formData.contractTerms} onChange={handleChange} placeholder="e.g., 12 months minimum" />
              </div>
              <div className="col-md-6">
                <Input label="Deposit Terms" name="depositTerms" value={formData.depositTerms} onChange={handleChange} placeholder="e.g., 2 months deposit" />
              </div>
              <div className="col-md-6">
                <Input label="Maintenance Fee" name="maintenanceFee" value={formData.maintenanceFee} onChange={handleChange} placeholder="Monthly fee" />
              </div>
              <div className="col-md-6">
                <Input label="Available From" name="availableFrom" type="date" value={formData.availableFrom} onChange={handleChange} />
              </div>
              <div className="col-md-6">
                <Select label="Owner Type" name="ownerType" value={formData.ownerType} options={defaultMasterData.ownerTypes} onChange={handleChange} placeholder="Select owner type" />
              </div>
              <div className="col-12">
                <div className="mb-4">
                  <label className="form-label text-dark mb-2" style={{ fontSize: "14px", fontWeight: "500" }}>
                    Property Description
                  </label>
                  <textarea 
                    name="description" 
                    value={formData.description} 
                    onChange={handleChange} 
                    className="form-control" 
                    placeholder="Enter property description..."
                    style={{ 
                      padding: "10px 12px", 
                      fontSize: "14px",
                      border: "1px solid #dee2e6",
                      borderRadius: "4px",
                      minHeight: "100px"
                    }}
                  ></textarea>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="card-footer bg-white border-top d-flex justify-content-between" style={{ padding: "20px 30px" }}>
          <button 
            className="btn btn-outline-secondary" 
            onClick={handlePrevious}
            disabled={currentStep === 0 || loading}
            style={{ padding: "10px 30px", fontSize: "14px", fontWeight: "500" }}
          >
            Previous
          </button>
          <button 
            className="btn btn-primary" 
            onClick={handleNext}
            disabled={loading}
            style={{ padding: "10px 30px", fontSize: "14px", fontWeight: "500" }}
          >
            {loading ? "Processing..." : currentStep === 0 ? "Next / Create" : "Submit / Update"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PropertyForm;