import Thread from "../models/thread.js";


export const findThreadsByUser = async (userId) => {
    return await Thread
        .find({ userId })
        .sort({ updatedAt: -1 });
};


export const findThreadByIdAndUser = async (
    threadId,
    userId
) => {
    return await Thread.findOne({
        threadId,
        userId
    });
};


export const findThreadById = async (threadId) => {
    return await Thread.findOne({
        threadId
    });
};


export const createThread = async (threadData) => {
    const thread = new Thread(threadData);

    return await thread.save();
};


export const saveThread = async (thread) => {
    return await thread.save();
};


export const deleteThreadByIdAndUser = async (
    threadId,
    userId
) => {
    return await Thread.findOneAndDelete({
        threadId,
        userId
    });
};