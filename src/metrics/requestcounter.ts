import { NextFunction, Request, Response } from "express";
import client from "prom-client";
import { activeRequestsGauge } from "./requestgauge.js"
import { httpRequestDurationMicroseconds } from "./requesthistogram.js";


const requestCounter = new client.Counter({
    name:'http_total_request',
    help:'Total number of HTTP request',
    labelNames:['method','route','status_code']
})

export const requestCountMiddleware = (req: Request, res: Response, next: NextFunction) => {
const startTime = Date.now();

    activeRequestsGauge.inc();
    res.on('finish', () => {
        const endTime = Date.now();
        const Duration= endTime - startTime;

        // Increment request counter
        requestCounter.inc({
            method: req.method,
            route: req.route ? req.route.path : req.path,
            status_code: res.statusCode
        });

        httpRequestDurationMicroseconds.observe({
            method:req.method,
            route:req.route ? req.route.path : req.path,
            code: res.statusCode
         
        }, Duration)
        activeRequestsGauge.dec();
    });

    next();
};

