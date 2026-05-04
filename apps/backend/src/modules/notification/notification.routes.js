import express from "express";
import { getNotifications, markAsRead } from "./notification.controller.js";
import { org_user_Auth } from "../auth/auth.middleware.js";

const notificationRouter = express.Router();

notificationRouter.use(org_user_Auth);

notificationRouter.get("/", getNotifications);
notificationRouter.patch("/:id/read", markAsRead);

export default notificationRouter;
