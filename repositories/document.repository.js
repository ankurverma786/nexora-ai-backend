import Document from "../models/document.js";

export const createDocument = async (documentData) => {
    return await Document.create(documentData);
};