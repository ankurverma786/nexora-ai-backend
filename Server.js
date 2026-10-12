import { GoogleGenAI } from "@google/genai";
import express from 'express';
import 'dotenv/config';
import cors from 'cors';
import mongoose from "mongoose";
import dns from 'dns';
import chatsRoute from './routes/chat.routes.js';
import authRoute from './routes/routes.auth.js';
import searchRouter from "./routes/search.routes.js";
// const documentRoutes = require("./routes/document");
import documentRouter
    from "./routes/document.routes.js";
import authMiddleware from './middleware/authMiddleware.js';
import rateLimitMiddleware from './middleware/rateLimitMiddleware.js';

import "./config/redis.js";


dns.setServers([
    '1.1.1.1','8.8.8.1'
])
// const ai = new GoogleGenAI({
//     apiKey: process.env.GEMINI_API_KEY
// });

// const interaction = await ai.interactions.create({
//   model: "gemini-3.6-flash",
//   input: "who is narendar modi",
// });
// console.log(interaction.output_text);




const app = express();
const PORT = 8080;
app.use(cors());
app.use(express.json());

app.use('/api',chatsRoute);
app.use('/api/auth', authRoute);
app.use("/api/document", documentRouter);
app.use("/api/search", searchRouter);

app.get(
  "/rate-test",
  authMiddleware,
  rateLimitMiddleware,
  (req, res) => {
    res.json({
      message: "Request allowed"
    });
  }
);

app.get('/testing', (req, res) => {
    res.send('Hello World');
}


app.listen(PORT, () => {
    console.log(`Server running on ${PORT}`);
    connectDB();
})

const connectDB = async() =>{
    try{
        await mongoose.connect(process.env.MONGODB_URI)
        console.log('connected database')
    }catch(err){
        console.log("failed connect with database",err)
    }
}

// app.post("/test", async (req, res) => {

//     const options = {
//         method: "POST",
//         headers: {
//             "Content-Type": "application/json",
//             "x-goog-api-key": process.env.GEMINI_API_KEY
//         },

//         body: JSON.stringify({
//             contents: [
//                 {
//                     parts: [
//                         {
//                             text: req.body.prompt
//                         }
//                     ]
//                 }
//             ]
//         })
//     };

//     try {

//         const response = await fetch(
//             "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent",
//             options
//         );

//         const data = await response.json();

//         // console.log(data.candidates[0].content.parts[0].text);

//         const text = data.candidates[0].content.parts[0].text;

//         res.send(text);

//     } catch (err) {
//         console.log(err);
//         res.status(500).send(err);
//     }

// });