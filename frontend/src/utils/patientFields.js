// The same field list drives the patient's read-only view and the doctor's edit form.

export const FIELD_GROUPS = [
  {
    title: "Personal information",
    fields: [
      { name: "firstName", label: "First name" },
      { name: "middleName", label: "Middle name" },
      { name: "lastName", label: "Last name" },
      { name: "dob", label: "Date of birth", type: "date" },
      { name: "gender", label: "Gender", type: "select", options: ["Male", "Female", "Prefer not to say"] },
      { name: "maritalStatus", label: "Marital status", type: "select", options: ["Single", "Married", "Divorced", "Widowed"] },
      { name: "nationality", label: "Nationality" },
      { name: "stateOfOrigin", label: "State of origin" },
      { name: "occupation", label: "Occupation" },
    ],
  },
  {
    title: "Contact information",
    fields: [
      { name: "phone", label: "Phone number", type: "tel" },
      { name: "alternativePhone", label: "Alternative phone", type: "tel" },
      { name: "city", label: "City / Town" },
      { name: "state", label: "State" },
      { name: "address", label: "Residential address", wide: true },
    ],
  },
  {
    title: "Medical information",
    fields: [
      { name: "bloodGroup", label: "Blood group", type: "select", options: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] },
      { name: "genotype", label: "Genotype", type: "select", options: ["AA", "AS", "SS", "AC", "SC", "CC", "Unknown"] },
      { name: "allergies", label: "Known allergies", type: "textarea", wide: true },
      { name: "medicalConditions", label: "Existing medical conditions", type: "textarea", wide: true },
      { name: "medications", label: "Current medications", type: "textarea", wide: true },
    ],
  },
  {
    title: "Emergency contact",
    fields: [
      { name: "emergencyFirstName", label: "First name" },
      { name: "emergencyLastName", label: "Last name" },
      { name: "relationship", label: "Relationship", type: "select", options: ["Parent", "Spouse", "Sibling", "Child", "Friend", "Other"] },
      { name: "emergencyPhone", label: "Phone number", type: "tel" },
    ],
  },
];

export const EDITABLE_FIELDS = FIELD_GROUPS.flatMap((group) => group.fields);
