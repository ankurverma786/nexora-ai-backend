import {
    getUserThreads,
    getUserThreadMessages,
    deleteUserThread,
    processChat,
    processGuestChat
} from "../services/chat.service.js";


export const getThreads = async (req, res) => {

    try {

        const threads =
            await getUserThreads(req.user._id);

        return res.json(threads);

    } catch (err) {

        console.log(err);

        return res.status(
            err.statusCode || 500
        ).json({
            error:
                err.message ||
                "Failed to fetch threads"
        });
    }
};


export const getThreadMessages = async (req, res) => {

    const { threadId } = req.params;

    try {

        const messages =
            await getUserThreadMessages(
                threadId,
                req.user._id
            );

        return res.json(messages);

    } catch (err) {

        console.log(err);

        return res.status(
            err.statusCode || 500
        ).json({
            error:
                err.message ||
                "Failed to fetch chat"
        });
    }
};


export const deleteThread = async (req, res) => {

    const { threadId } = req.params;

    try {

        await deleteUserThread(
            threadId,
            req.user._id
        );

        return res.status(200).json({
            success:
                "Thread deleted successfully"
        });

    } catch (err) {

        console.log(err);

        return res.status(
            err.statusCode || 500
        ).json({
            error:
                err.message ||
                "Failed to delete thread"
        });
    }
};


export const chat = async (req, res) => {

    const { threadId, message } = req.body;

    console.log("CHAT REQUEST BODY:", req.body);
console.log("THREAD ID:", threadId);
console.log("MESSAGE:", message);

    try {

        const result = await processChat({
            threadId,
            message,
            userId: req.user._id
        });

        return res.json(result);

    } catch (err) {

        console.log(err);

        return res.status(
            err.statusCode || 500
        ).json({
            error:
                err.message ||
                "Something went wrong"
        });
    }
};


export const guestChat = async (req, res) => {

    const { message } = req.body;

    try {

        const result =
            await processGuestChat(message);

        return res.json(result);

    } catch (err) {

        console.log(
            "Guest chat error:",
            err
        );

        return res.status(
            err.statusCode || 500
        ).json({
            error:
                err.message ||
                "Something went wrong"
        });
    }
};