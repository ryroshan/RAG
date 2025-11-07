import express from "express";
import cors from "cors";
import multer from "multer";
import { Queue } from "bullmq";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { OpenAI } from 'openai';

const clinet = new OpenAI({ apiKey: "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",
})
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  },
});

const upload = multer({ storage: storage });
const queue = new Queue("file-upload-queue", {
  connection: {
    host: "localhost",
    localhost: 6379,
  },
});

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// root route
app.get("/", (req, res) => {
  return res.json({ status: "all good!" });
});

// upload pdf route
app.post("/upload/pdf", upload.single("pdf"), async (req, res) => {
  await queue.add(
    "file-ready",
    JSON.stringify({
      filename: req.file.originalname,
      destination: req.file.destination,
      path: req.file.path,
    })
  );
  return res.json({ message: "upload!" });
});

app.get("/chat", async (req, res) => {
  const userQuery = req.query.message;
  const embeddings = new OpenAIEmbeddings({
    model: "text-embedding-3-small",
    apiKey:
      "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",
  });
  const vectorStore = await QdrantVectorStore.fromExistingCollection(
    embeddings,
    {
      url: "http://localhost:6333",
      collectionName: "langchainjs-testing",
    }
  );

  const retriever = vectorStore.asRetriever({
    k: 2,
  });

  const result = await retriever.invoke(userQuery);
  const SYSTEM_PROMPT = `you are helpful assistance who answers the user query based on the avaliable context from pdf file.
  context: ${JSON.stringify(result)}`;

  const chatResult = await clinet.chat.completions.create({
    model: 'gpt-4.1',
    messages: [
        { role : "system", content: SYSTEM_PROMPT },
        { role : "user", content: userQuery },
    ]
  })
  return res.json({ message: chatResult.choices[0].message.content, docs: result })
});

// server listening
app.listen("8000", () => {
  console.log("====================================");
  console.log(`Server is running on port :${8000}`);
  console.log("====================================");
});
