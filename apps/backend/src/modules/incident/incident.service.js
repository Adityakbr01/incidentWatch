import { ApiError } from "../../utils/Error/ApiError.js";

import { incidentDao } from "./incident.dao.js";
import { notificationService } from "../notification/notification.service.js";
import { authDao } from "../auth/auth.dao.js";
import { getIO, SOCKET_EVENTS } from "../../socket/socket.js";

export const incidentService = {
  createIncident: async ({ title, description, severity, createdBy, organizationId }) => {
    const incident = await incidentDao.createIncident({
      title,
      description,
      severity,

      createdBy,
      organizationId,

      status: "open",

      timeline: [
        {
          action: "Incident created",
        },
      ],
    });

    console.log("CREATE DEBUG:", {
      createdBy,
      organizationId,
    });

    // Notify creator
    if (createdBy && organizationId) {
      await notificationService.createNotification({
        userId: createdBy,
        organizationId,
        title: "Incident Created",
        message: `Incident '${title}' has been created successfully.`,
        type: "incident",
      });
    }

    return incident;
  },

  assignIncident: async ({ incidentId, assignedTo }) => {
    const incident = await incidentDao.findIncidentById(incidentId);

    if (!incident) {
      throw new ApiError(404, "Incident not found");
    }

    incident.assignedTo = assignedTo;

    incident.timeline.push({
      action: `Assigned to ${assignedTo}`,
    });

    await incident.save();

    // Notify assigned user
    if (assignedTo && incident.organizationId) {
      console.log("Notification Data (Assign):", {
        userId: assignedTo,
        organizationId: incident.organizationId,
      });
      await notificationService
        .createNotification({
          userId: assignedTo,
          organizationId: incident.organizationId,
          title: "Incident Assigned",
          message: `Incident '${incident.title}' has been assigned to you.`,
          type: "incident",
        })
        .catch((err) => console.error("Notification Error (Assign):", err));
    } else {
      console.warn("Skipping notification (Assign): userId or organizationId missing", {
        userId: assignedTo,
        organizationId: incident.organizationId,
      });
    }

    return incident;
  },

  updateStatus: async ({ incidentId, status, userId }) => {
    const incident = await incidentDao.findIncidentById(incidentId);

    if (!incident) {
      throw new ApiError(404, "Incident not found");
    }

    const user = userId ? await authDao.findUserById(userId) : null;
    const userName = user?.name || "System";

    incident.status = status;

    // If acknowledging, add user to assigned members if not already there
    if (status === "acknowledged" && userId) {
      const assignedIds = (incident.assignedMembers || []).map((id) => id.toString());
      if (!assignedIds.includes(userId.toString())) {
        incident.assignedMembers.push(userId);
      }
    }

    incident.timeline.push({
      action: `Status changed to ${status} by ${userName}`,
    });

    await incident.save();

    return incident;
  },

  resolveIncident: async ({ incidentId, userId }) => {
    const incident = await incidentDao.findIncidentById(incidentId);

    if (!incident) {
      throw new ApiError(404, "Incident not found");
    }

    const user = userId ? await authDao.findUserById(userId) : null;
    const userName = user?.name || "System";

    incident.status = "resolved";
    incident.resolvedAt = new Date();

    incident.timeline.push({
      action: `Incident resolved by ${userName}`,
    });

    await incident.save();

    const io = getIO();
    if (io) io.emit(SOCKET_EVENTS.INCIDENT.UPDATED, incident);

    // Notify resolver
    if (userId && incident.organizationId) {
      await notificationService
        .createNotification({
          userId,
          organizationId: incident.organizationId,
          title: "Incident Resolved",
          message: `Incident '${incident.title}' has been resolved.`,
          type: "incident",
        })
        .catch((err) => console.error("Notification Error (Resolve):", err));
    }

    return incident;
  },

  addLog: async ({ incidentId, log }) => {
    const incident = await incidentDao.findIncidentById(incidentId);

    if (!incident) {
      throw new ApiError(404, "Incident not found");
    }

    incident.logs.push(log);

    incident.timeline.push({
      action: "Log added",
    });

    await incident.save();

    return incident;
  },

  getIncident: async ({ incidentId }) => {
    const incident = await incidentDao.findIncidentById(incidentId);

    if (!incident) {
      throw new ApiError(404, "Incident not found");
    }

    return incident;
  },

  getAllIncidents: async ({ organizationId }) => {
    return await incidentDao.findAllByOrganization(organizationId);
  },
};
