   const express = require('express')
const bodyParser = require('body-parser')
  const redis = require('redis')
const { getItems, addItem, updateItem, deleteItem } = require('./data')

const app = express()
  app.use(bodyParser.json())
const redisClient = redis.createClient()
     redisClient.connect().catch(console.error)
         const CACHE_KEY = 'items:all'
     app.get('/items', async (req, res) => {
  try {
    const cachedData = await redisClient.get(CACHE_KEY);

         if (cachedData) {
        console.log("Cache hit");
      return res.json(JSON.parse(cachedData));
    }
    console.log("Cache miss")
       const items = getItems()
       await redisClient.set(CACHE_KEY, JSON.stringify(items), {
      EX: 60
    })
    res.json(items)
  }    catch (err) {
         res.status(500).json({ error: 'Server error' })
  }
})
      app.post('/items', async (req, res) => {
    const { id, name } = req.body
  if (!id || !name) return res.status(400).json({ error: "Missing id or name" });

        addItem({ id, name })
    await redisClient.del(CACHE_KEY)
     console.log("Cache invalidated on POST");
  res.status(201).json({ message: "Item added" });
})
     app.put('/items/:id', async (req, res) => {
    const id = parseInt(req.params.id)
  const { name } = req.body;

     updateItem(id, { name })
  await redisClient.del(CACHE_KEY)
    console.log("Cache invalidated on PUT")
     res.json({ message: "Item updated" })
})

    app.delete('/items/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  deleteItem(id)
    await redisClient.del(CACHE_KEY)
   console.log("Cache invalidated on DELETE")
    res.json({ message: "Item deleted" })
})
   const PORT = 3000;
  app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})