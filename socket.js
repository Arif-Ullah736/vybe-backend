import http, { createServer } from "http"
import express from express
import { Server } from "socket.io"
const app=express()
const server = new createServer(app)

// create socket.io server
const io = new Server(server,{
    cors:{
        origin:"https://localhost:173",
        methods:["GET","POST"]
    }
})

const useSocketMap={}

export {io,app,server}