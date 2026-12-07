import { NextFunction, Request, Response } from "express";
import client from "prom-client";
import { activeRequestsGauge } from "./requestgauge.js"


const requestCounter = new client.Counter({
    name:'http_total_request',
    help:'Total number of HTTP request',
    labelNames:['method','route','status_code']
})

export const requestCountMiddleware = (req: Request, res: Response, next: NextFunction) => {

    activeRequestsGauge.inc();
    res.on('finish', () => {
        // Increment request counter
        requestCounter.inc({
            method: req.method,
            route: req.route ? req.route.path : req.path,
            status_code: res.statusCode
        });
        activeRequestsGauge.dec();
    });

    next();
};

