import express from 'express'
import dotenv from 'dotenv'
import { conn } from './config/db.js'
import taskController from './controller/taskController.js'
import commentController from './controller/commentController.js'

dotenv.config()

const app = express()
app.use(express.json())

// Routes
app.use('/tasks', taskController)
app.use('/comments', commentController)

app.get('/health', (req, res) => {
    res.json({ status: 'OK' })
})

// Connect to MongoDB
await conn()

const PORT = process.env.PORT || 8002
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
})