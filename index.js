import express from "express"
import { MongoClient, ObjectId } from 'mongodb';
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

// form data to db
app.post('/create', async (req, res) => {
  const data = req.body
  
  const result = await eventCollection.insertOne(data)
  
  res.send(result)
})

// db to frontend
app.get("/events", async(req, res) => {
  const result = await eventCollection.find().toArray()
  res.send(result)
})

app.get("/event/:id", async(req, res) => {
  const {id} = req.params
  const result = await eventCollection.findOne(
    {_id: new ObjectId(id)}
  )
  res.send(result)
});

app.patch("/event/:id", async(req, res) => {
  const {id} = req.params
  const updatedData = req.body
  const result = await eventCollection.updateOne(
    {_id: new ObjectId(id)},
    {$set: updatedData}
  )
  res.json(result)
})

app.delete("/event/:id", async(req, res) => {
  const {id} = req.params
  const result = await eventCollection.deleteOne(
    {_id: new ObjectId(id)}
  )
  res.json(result)
});

app.get('/', (req, res) => {
    res.send({message:'This is get api'})
})

app.listen(PORT, () => {
    console.log(`server is running at ${PORT}`);
})