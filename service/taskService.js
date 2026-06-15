import { Task } from '../model/Task.js'
import jwt from 'jsonwebtoken'
import dotenv from 'dotenv'
import { generateVector, cosineSimilarity } from './vectorService.js'

dotenv.config()

const secret = process.env.SECRET_KEY

export const createTask = async (data, token)=>{
    let response = {}
    try {
        const payload = jwt.verify(token, secret)
        
        const taskData = {
            title: data.title,
            description: data.description || "",
            assignedto: data.assignedto || payload.id || 1,
            priority: data.priority || 2,
            status: data.status || 1,
            createdby: data.createdby || payload.id || 1,
            vector: await generateVector(data.title + " " + (data.description || ""))
        }
        
        const task = new Task(taskData)
        const savedTask = await task.save()
        console.log("Task saved to MongoDB with ID:", savedTask._id)
        
        response = {code: 200, message: "Task created successfully!", task: savedTask}
    }
    catch (error) {
        console.error("Create task error:", error)
        response = {code: 500, message: error.message}
    }
    return response
}

export const getAllTasks = async (token, page, size)=>{
    let response = {}
    try {
        jwt.verify(token, secret)
        const skip = (page-1) * size;
        const tasks = await Task.find()
                            .skip(skip)
                            .limit(size)
                            .sort({_id: -1});
        const totalrecords = await Task.countDocuments()
        response = {code: 200, page: page, size: size, totalpages: Math.ceil(totalrecords/size), tasks: tasks};
    } catch (error) {
        response = {code: 500, message: error.message}
    }
    return response;
}

export const deleteById = async (token, id)=>{
    let response = {}
    try {
        jwt.verify(token, secret)
        await Task.findByIdAndDelete(id)
        response = {code: 200, message: "Task deleted successfully!"}
    } catch (error) {
        response = {code: 500, message: error.message}
    }
    return response;
}

export const findById = async (token, id)=>{
    let response = {}
    try {
        jwt.verify(token, secret)
        const task = await Task.findById(id)
        response = {code: 200, task: task}
    } catch (error) {
        response = {code: 500, message: error.message}
    }
    return response;
}

export const updateById = async (token, id, data)=>{
    let response = {}
    try {
        jwt.verify(token, secret)
        if (data.title && data.description) {
            data.vector = await generateVector(data.title + " " + data.description)
        }
        await Task.findByIdAndUpdate(id, data)
        response = {code: 200, message: "Task updated successfully!"}
    } catch (error) {
        response = {code: 500, message: error.message}
    }
    return response;
}

export const vectorSearch = async (token, query)=>{
    let response = {}
    try{
        jwt.verify(token, secret)
        // Simple text search in MongoDB
        const results = await Task.find({
            $or: [
                { title: { $regex: query, $options: 'i' } },
                { description: { $regex: query, $options: 'i' } }
            ]
        })
        response = {code: 200, tasks: results}
    } catch(error){
        console.error("Search error:", error);
        response = {code: 500, message: error.message}
    }
    return response;
}