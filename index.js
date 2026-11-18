import express from "express"
import { MongoClient } from 'mongodb';
import 'dotenv/config'


const app = express();
const PORT = process.env.PORT || 5000;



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

connectToMongoDB()

app.get('/', (req, res) => {
    res.send({message:'This is get api'})
})

app.listen(PORT, () => {
    console.log(`server is running at ${PORT}`);
})