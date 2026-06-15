import express from 'express'
import * as taskService from '../service/taskService.js'

const router = express.Router()

// TEST ROUTE - to verify controller is working
router.get("/ping", (req, res) => {
    res.json({ code: 200, message: "Task controller is alive!" })
});

router.post("/createtask", async (req, res)=>{
    res.json(await taskService.createTask(req.body, req.headers["token"]))
});

router.get("/getalltasks/:PAGE/:SIZE", async (req, res)=>{
    res.json(await taskService.getAllTasks(req.headers["token"], parseInt(req.params.PAGE), parseInt(req.params.SIZE)))
});

router.delete("/deletetask/:ID", async (req, res)=>{
    res.json(await taskService.deleteById(req.headers.token, req.params.ID))
});

router.get("/gettask/:ID", async (req, res)=>{
    res.json(await taskService.findById(req.headers.token, req.params.ID))
});

router.put("/updatetask/:ID", async (req, res)=>{
    res.json(await taskService.updateById(req.headers.token, req.params.ID, req.body))
});

router.get("/vectorsearch/:QUERY", async (req, res)=>{
    console.log("=== VECTOR SEARCH CALLED ===");
    console.log("Query:", req.params.QUERY);
    try {
        const result = await taskService.vectorSearch(req.headers.token, req.params.QUERY);
        res.json(result);
    } catch (error) {
        console.error("Vector search error:", error);
        res.json({ code: 500, message: error.message });
    }
});

export default router