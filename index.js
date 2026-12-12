import express from 'express';
import cors from 'cors';
import 'dotenv/config';


import { MongoClient , ObjectId} from 'mongodb';
// mongodb+srv://<db_username>:<db_password>@cluster0.11lda7p.mongodb.net/
const client = new MongoClient(`mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.11lda7p.mongodb.net/`);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());



export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}
const connectedClient = await connectToMongoDB();
const db = connectedClient.db('simpleCRUDdb')
const users = db.collection('users');

app.get('/', (req, res) => {
  res.send('simple crud server is running');
});
app.get('/users', async(req, res)=>{
  const cursor = users.find({});
  const allUsers = await cursor.toArray();
  res.send(allUsers);
})
app.get('/users/:id', async(req, res)=>{
  const id = req.params.id;
  const query = {_id: new ObjectId(id)}
  const result = await users.findOne(query);
  res.send(result);
})



app.post('/users', async (req, res) => {
  try {
    const newUser = req.body;
    console.log('Adding new user: ', newUser);

    const result = await users.insertOne(newUser);
    res.status(201).send({
      _id: result.insertedId,
      ...newUser,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send({ message: 'Failed to create user' });
  }
});

app.delete('/users/:id', async (req, res) => {
  const id = req.params.id;
  const query = {_id: new ObjectId(id)}
  const result = await users.deleteOne(query);
  res.send(result);
})
app.patch('/users/:id', async (req, res) => {
  const id = req.params.id;
  const updatedDoc = {
    $set: {
      name: req.body.name,
      email: req.body.email,
    },
  };
  const result = await users.updateOne({ _id: new ObjectId(id) }, updatedDoc);
  res.send(result);
});
app.listen(PORT, () => {
  console.log(`your simple crud server is running on port ${PORT}`);
});