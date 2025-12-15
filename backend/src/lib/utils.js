import validator from "validator";

const throwValidationError = (msg)=> {
    const error = new Error(msg);
    error.statusCode = 400;
    throw error; 
}

export const validateAddUserData = (req) => {
    const { fullName, email, phone, city, age } = req.body;

    if (!fullName || !email || !phone || !city || !age) {
        throwValidationError("Every field is required");
    }

    if (fullName.length < 3 || fullName.length > 30) {
        throwValidationError("Fullname should be 3-30 characters");
    }

    if(!validator.isEmail(email)){
        throwValidationError("Invalid email address")
    }

    if(!/^[0-9]{10}$/.test(phone)){
        throwValidationError("Invalid phone number")
    }

    if(city.length < 1 || city.length > 30){
        throwValidationError("City must be less than 30 characters")
    }

    if(age < 1){
        throwValidationError("Age can not be negative")
    }

}