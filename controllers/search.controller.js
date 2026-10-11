import {
    searchChunks
} from "../services/search.service.js";


export const search = async (req, res) => {

    try {

        const { query } = req.body;

        const result = await searchChunks({
            query,
            userId: req.user._id
        });

        return res.status(200).json(result);

    } catch (error) {

        console.error(
            "Vector search error:",
            error
        );

        return res.status(
            error.statusCode || 500
        ).json({
            message:
                error.message ||
                "Vector search failed",

            error: error.message
        });
    }
};