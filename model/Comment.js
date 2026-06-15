import mongoose from 'mongoose'

const commentSchema = new mongoose.Schema({
    taskId: { type: String, required: true, index: true },
    userId: { type: Number, required: true },
    userName: { type: String, required: true },
    comment: { type: String, required: true },
    likes: { type: Number, default: 0 },
    likedBy: [{ type: Number }]
}, {
    timestamps: { createdAt: 'createdat', updatedAt: 'updatedat' }
});

export const Comment = mongoose.model('Comment', commentSchema)