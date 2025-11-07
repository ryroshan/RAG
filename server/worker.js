import { Worker } from "bullmq";
import { OpenAIEmbeddings } from "@langchain/openai";
import { QdrantVectorStore } from "@langchain/qdrant";
import { Document } from "@langchain/core/documents";
import { CharacterTextSplitter } from "@langchain/textsplitters";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";

const worker = new Worker(
  "file-upload-queue",
  async (job) => {
    // convert into json
    const data = JSON.parse(job.data);
    // load pdf
    const loader = new PDFLoader(data.path);
    const docs = await loader.load();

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
    await vectorStore.addDocuments(docs);
    console.log("====================================");
    console.log(`All docs are added to the vector store`);
    console.log("====================================");
  },
  {
    concurrency: 100,
    connection: {
      host: "localhost",
      localhost: 6379,
    },
  }
);
