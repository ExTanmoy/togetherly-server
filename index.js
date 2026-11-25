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
const eventCollection = db.collection("event");
const joinedEventCollection = db.collection("joined-user")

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

app.post('/joined', async (req, res) => {
  const joinedData = req.body
  const result = await joinedEventCollection.insertOne(joinedData) 
  res.send(result)
})

// Check if a specific user has joined a specific event.
app.get('/joined/check', async (req, res) => {
  const { eventId, email } = req.query;

  if (!eventId || !email) {
    return res.status(400).send({ message: "eventId and email required" });
  }

  const existing = await joinedEventCollection.findOne({ eventId, email });

  res.send({ joined: !!existing });
});

app.get('/joined/:email', async (req, res) =>  {
  const {email} = req.params ;
  const result  = await joinedEventCollection.find({email:email}).toArray();
  res.send(result)
})

// unjoin
app.delete('/joined/:id', async (req, res) => {
  const {id} = req.params;
  const result = await joinedEventCollection.deleteOne(
    {_id: new ObjectId(id)}
  )
  res.send(result)
})



// root route
app.get('/', (req, res) => {
    res.send({message:'This is get api'})
})

// server listen
app.listen(PORT, () => {
    console.log(`server is running at ${PORT}`);
})