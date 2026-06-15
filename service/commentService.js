import { Comment } from '../model/Comment.js'
import { Task } from '../model/Task.js'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'

dotenv.config()

const secret = process.env.SECRET_KEY

// Add comment to a task
export const addComment = async (taskId, commentData, token) => {
    let response = {}
    try {
        const payload = jwt.verify(token, secret)
        
        // Check if task exists
        const task = await Task.findById(taskId)
        if (!task) {
            return { code: 404, message: "Task not found" }
        }
        
        const newComment = await Comment.create({
            taskId: taskId,
            userId: payload.id,
            userName: commentData.userName || payload.username || `User_${payload.id}`,
            comment: commentData.comment,
            parentCommentId: commentData.parentCommentId || null
        })
        
        response = { code: 200, message: "Comment added successfully", comment: newComment }
    } catch (error) {
        response = { code: 500, message: error.message }
    }
    return response
}

// Get all comments for a task
export const getCommentsByTask = async (taskId, token) => {
    let response = {}
    try {
        jwt.verify(token, secret)
        
        const comments = await Comment.find({ taskId: taskId })
            .sort({ createdat: -1 })
        
        response = { code: 200, count: comments.length, comments: comments }
    } catch (error) {
        response = { code: 500, message: error.message }
    }
    return response
}

// Update a comment
export const updateComment = async (commentId, newComment, token) => {
    let response = {}
    try {
        const payload = jwt.verify(token, secret)
        
        const existingComment = await Comment.findById(commentId)
        
        if (!existingComment) {
            return { code: 404, message: "Comment not found" }
        }
        
        // Check if user owns the comment
        if (existingComment.userId !== payload.id) {
            return { code: 403, message: "You can only edit your own comments" }
        }
        
        existingComment.comment = newComment
        await existingComment.save()
        
        response = { code: 200, message: "Comment updated successfully", comment: existingComment }
    } catch (error) {
        response = { code: 500, message: error.message }
    }
    return response
}

// Delete a comment
export const deleteComment = async (commentId, token) => {
    let response = {}
    try {
        const payload = jwt.verify(token, secret)
        
        const existingComment = await Comment.findById(commentId)
        
        if (!existingComment) {
            return { code: 404, message: "Comment not found" }
        }
        
        // Check if user owns the comment or is admin (role 1)
        if (existingComment.userId !== payload.id && payload.role !== 1) {
            return { code: 403, message: "You can only delete your own comments" }
        }
        
        await Comment.findByIdAndDelete(commentId)
        
        response = { code: 200, message: "Comment deleted successfully" }
    } catch (error) {
        response = { code: 500, message: error.message }
    }
    return response
}

// Like or unlike a comment
export const likeComment = async (commentId, token) => {
    let response = {}
    try {
        const payload = jwt.verify(token, secret)
        
        const comment = await Comment.findById(commentId)
        
        if (!comment) {
            return { code: 404, message: "Comment not found" }
        }
        
        const userId = payload.id
        const alreadyLiked = comment.likedBy.includes(userId)
        
        if (alreadyLiked) {
            // Unlike
            comment.likedBy = comment.likedBy.filter(id => id !== userId)
            comment.likes = comment.likedBy.length
            await comment.save()
            response = { code: 200, message: "Comment unliked", likes: comment.likes }
        } else {
            // Like
            comment.likedBy.push(userId)
            comment.likes = comment.likedBy.length
            await comment.save()
            response = { code: 200, message: "Comment liked", likes: comment.likes }
        }
    } catch (error) {
        response = { code: 500, message: error.message }
    }
    return response
}