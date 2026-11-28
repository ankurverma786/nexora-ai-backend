
import fs from "fs/promises";
import path from "path";
import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";

export const extractDocumentText = async (file) => {
    if (!file || !file.path) {
        throw new Error("Uploaded file is required");
    }

    const extension = path.extname(file.originalname).toLowerCase();

    // Read uploaded file
// Read uploaded file
console.log("📂 File path:", file.path);
console.log("📂 Current directory:", process.cwd());

const buffer = await fs.readFile(file.path);

console.log("✅ File successfully read:", buffer.length);
    let text = "";

    // PDF extraction
    if (extension === ".pdf") {
        const parser = new PDFParse({ data: buffer });

        try {
            const result = await parser.getText();
            text = result.text;
        } finally {
            await parser.destroy();
        }
    }

    // DOCX extraction
    else if (extension === ".docx") {
        const result = await mammoth.extractRawText({
            buffer
        });

        text = result.value;
    }

    else {
        throw new Error(
            "Unsupported file format. Only PDF and DOCX are allowed."
        );
    }

    if (!text || !text.trim()) {
        throw new Error("No readable text found in document");
    }

    return text;
};
