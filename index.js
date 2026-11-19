import express from "express"
import { MongoClient } from 'mongodb';
import 'dotenv/config'
import cors from "cors"

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors())
app.use(express.json())

const client = new MongoClient(process.env.MONGODB_URI);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}

const mongoClient = await connectToMongoDB();
const db = mongoClient.db("togetherly");
const eventCollection = db.collection("event")

app.post('/create', async (req, res) => {
  const data = req.body
  
  const result = await eventCollection.insertOne(data)
  
  console.log(result);
  res.send(result)
})

app.get('/', (req, res) => {
    res.send({message:'This is get api'})
})

app.listen(PORT, () => {
    console.log(`server is running at ${PORT}`);
})