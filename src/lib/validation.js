/**
 * Validation utilities for the Patient Form
 */

export function validateRequired(value) {
  if (!value || (typeof value === "string" && value.trim() === "")) {
    return "This field is required";
  }
  return null;
}

export function validateEmail(value) {
  if (!value) return null;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value)) {
    return "Please enter a valid email address";
  }
  return null;
}

export function validatePhone(value) {
  if (!value) return null;
  // Allow formats: +1234567890, 123-456-7890, (123) 456-7890, etc.
  const phoneRegex = /^[+]?[(]?[0-9]{1,4}[)]?[-\s./0-9]*$/;
  if (!phoneRegex.test(value) || value.replace(/\D/g, "").length < 7) {
    return "Please enter a valid phone number";
  }
  return null;
}

export function validateDateOfBirth(value) {
  if (!value) return null;
  const date = new Date(value);
  const now = new Date();
  if (isNaN(date.getTime())) {
    return "Please enter a valid date";
  }
  if (date > now) {
    return "Date of birth cannot be in the future";
  }
  return null;
}

/**
 * Validate the entire form and return an object of errors
 * @param {Object} formData - The form data to validate
 * @returns {Object} errors - Object with field names as keys and error messages as values
 */
export function validateForm(formData) {
  const errors = {};

  // Required fields
  const requiredFields = [
    "firstName",
    "lastName",
    "dateOfBirth",
    "gender",
    "phoneNumber",
    "email",
    "address",
    "preferredLanguage",
    "nationality",
  ];

  requiredFields.forEach((field) => {
    const error = validateRequired(formData[field]);
    if (error) {
      errors[field] = error;
    }
  });

  // Email validation
  if (!errors.email) {
    const emailError = validateEmail(formData.email);
    if (emailError) errors.email = emailError;
  }

  // Phone validation
  if (!errors.phoneNumber) {
    const phoneError = validatePhone(formData.phoneNumber);
    if (phoneError) errors.phoneNumber = phoneError;
  }

  // Date of birth validation
  if (!errors.dateOfBirth) {
    const dobError = validateDateOfBirth(formData.dateOfBirth);
    if (dobError) errors.dateOfBirth = dobError;
  }

  return errors;
}

/**
 * Get the initial empty form data
 */
export function getInitialFormData() {
  return {
    firstName: "",
    middleName: "",
    lastName: "",
    dateOfBirth: "",
    gender: "",
    phoneNumber: "",
    email: "",
    address: "",
    preferredLanguage: "",
    nationality: "",
    emergencyContactName: "",
    emergencyContactRelationship: "",
    religion: "",
  };
}

/**
 * Calculate form completion percentage
 */
export function getFormCompletion(formData) {
  const allFields = Object.keys(getInitialFormData());
  const filledFields = allFields.filter(
    (key) => formData[key] && formData[key].trim() !== ""
  );
  return Math.round((filledFields.length / allFields.length) * 100);
}
