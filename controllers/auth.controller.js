import {
    signupUser,
    loginUser
} from "../services/auth.service.js";


export const signup = async (req, res) => {

    const { username, email, password } = req.body;

    try {

        const user = await signupUser({
            username,
            email,
            password
        });

        return res.status(201).json({
            message: "User created successfully",
            user
        });

    } catch (error) {

        console.error("Signup Controller Error:", error);

        return res.status(error.statusCode || 500).json({
            error: error.message || "Something went wrong"
        });
    }
};


export const login = async (req, res) => {

    const { email, password } = req.body;

    try {

        const result = await loginUser({
            email,
            password
        });

        return res.status(200).json({
            message: "Login successful",
            ...result
        });

    } catch (error) {

        console.error("Login Controller Error:", error);

        return res.status(error.statusCode || 500).json({
            error: error.message || "Something went wrong"
        });
    }
};