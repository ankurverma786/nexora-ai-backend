

import {
    hashPassword,
    comparePassword
} from "../utils/password.js";

import {
    generateToken
} from "../utils/jwt.js";

import {
    findUserByEmail,
    createUser
} from "../repositories/user.repository.js";


export const signupUser = async ({
    username,
    email,
    password
}) => {

    // Validation
    if (!username || !email || !password) {

        const error = new Error(
            "All fields are required"
        );

        error.statusCode = 400;

        throw error;
    }


    // Check existing user
    const existingUser = await findUserByEmail(email);

    if (existingUser) {

        const error = new Error(
            "User already exists"
        );

        error.statusCode = 409;

        throw error;
    }


    // Hash password
    const hashedPassword = await hashPassword(password);    

    // Create user
    const user = await createUser({
        username,
        email,
        password: hashedPassword
    });


    // Return safe user data
    return {
        id: user._id,
        username: user.username,
        email: user.email
    };
};


export const loginUser = async ({
    email,
    password
}) => {

    // Validation
    if (!email || !password) {

        const error = new Error(
            "Email and password are required"
        );

        error.statusCode = 400;

        throw error;
    }


    // Find user
    const user = await findUserByEmail(email);

    if (!user) {

        const error = new Error(
            "Invalid email or password"
        );

        error.statusCode = 401;

        throw error;
    }


    // Compare password
    const isPasswordCorrect = await comparePassword(
    password,
    user.password
        );


    if (!isPasswordCorrect) {

        const error = new Error(
            "Invalid email or password"
        );

        error.statusCode = 401;

        throw error;
    }


    // Generate JWT
    const token = generateToken(user._id);


    return {
        token,

        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    };
};