import express from 'express'
import { Comment } from '../model/Comment.js'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

dotenv.config()

const secret = process.env.SECRET_KEY
const router = express.Router()

const verifyToken = (token) => {
    try {
        if (token && token.startsWith('Bearer ')) {
            token = token.substring(7)
        }
        return jwt.verify(token, secret)
    } catch (error) {
        throw error
    }
}

// CREATE - Add comment
router.post("/:taskId", async (req, res) => {
    try {
        const token = req.headers.token || req.headers.authorization
        const payload = verifyToken(token)
        
        const newComment = new Comment({
            taskId: req.params.taskId,
            userId: payload.id || 1,
            userName: req.body.userName || payload.username || 'User',
            comment: req.body.comment
        })
        
        const savedComment = await newComment.save()
        res.json({ code: 200, message: "Comment added", comment: savedComment })
    } catch (error) {
        console.error("Add comment error:", error)
        res.status(500).json({ code: 500, message: error.message })
    }
})

// READ - Get all comments for a task
router.get("/task/:taskId", async (req, res) => {
    try {
        const comments = await Comment.find({ taskId: req.params.taskId }).sort({ createdat: -1 })
        res.json({ code: 200, comments: comments })
    } catch (error) {
        console.error("Get comments error:", error)
        res.status(500).json({ code: 500, message: error.message })
    }
})

// READ - Get single comment by ID
router.get("/:commentId", async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.commentId)
        if (!comment) {
            return res.status(404).json({ code: 404, message: "Comment not found" })
        }
        res.json({ code: 200, comment: comment })
    } catch (error) {
        console.error("Get comment error:", error)
        res.status(500).json({ code: 500, message: error.message })
    }
})

// UPDATE - Edit comment
router.put("/:commentId", async (req, res) => {
    try {
        const token = req.headers.token || req.headers.authorization
        const payload = verifyToken(token)
        
        const comment = await Comment.findById(req.params.commentId)
        if (!comment) {
            return res.status(404).json({ code: 404, message: "Comment not found" })
        }
        
        const userId = payload.id || 1
        if (comment.userId !== userId && payload.role !== 1) {
            return res.status(403).json({ code: 403, message: "You can only edit your own comments" })
        }
        
        comment.comment = req.body.comment
        await comment.save()
        res.json({ code: 200, message: "Comment updated", comment: comment })
    } catch (error) {
        console.error("Update comment error:", error)
        res.status(500).json({ code: 500, message: error.message })
    }
})

// DELETE - Delete comment
router.delete("/:commentId", async (req, res) => {
    try {
        const token = req.headers.token || req.headers.authorization
        const payload = verifyToken(token)
        
        const comment = await Comment.findById(req.params.commentId)
        if (!comment) {
            return res.status(404).json({ code: 404, message: "Comment not found" })
        }
        
        const userId = payload.id || 1
        if (comment.userId !== userId && payload.role !== 1) {
            return res.status(403).json({ code: 403, message: "You can only delete your own comments" })
        }
        
        await Comment.findByIdAndDelete(req.params.commentId)
        res.json({ code: 200, message: "Comment deleted" })
    } catch (error) {
        console.error("Delete comment error:", error)
        res.status(500).json({ code: 500, message: error.message })
    }
})

// LIKE - Like/unlike comment
router.post("/:commentId/like", async (req, res) => {
    try {
        const token = req.headers.token || req.headers.authorization
        const payload = verifyToken(token)
        
        const comment = await Comment.findById(req.params.commentId)
        if (!comment) {
            return res.status(404).json({ code: 404, message: "Comment not found" })
        }
        
        const userId = payload.id || 1
        const alreadyLiked = comment.likedBy.includes(userId)
        
        if (alreadyLiked) {
            comment.likedBy = comment.likedBy.filter(id => id !== userId)
            comment.likes = comment.likedBy.length
            await comment.save()
            res.json({ code: 200, message: "Comment unliked", likes: comment.likes })
        } else {
            comment.likedBy.push(userId)
            comment.likes = comment.likedBy.length
            await comment.save()
            res.json({ code: 200, message: "Comment liked", likes: comment.likes })
        }
    } catch (error) {
        console.error("Like comment error:", error)
        res.status(500).json({ code: 500, message: error.message })
    }
})

export default router