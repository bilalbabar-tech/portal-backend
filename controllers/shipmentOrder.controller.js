import asyncHandler from "../middlewares/asynchandler.middleware.js";
import ShipmentOrder from "../models/shipmentOrder.model.js";
import * as shipmentOrderService from "../services/shipmentOrder.service.js";
import { Response } from "../utils/response.js";

export const shipmentOrderPost = asyncHandler(async (req, res, next) => {
  const result = await shipmentOrderService.shipmentOrderPost(req.body);
  Response(res, true, result);
});

export const shipmentOrderGet = asyncHandler(async (req, res, next) => {
  const result = await shipmentOrderService.shipmentOrderGet(req.query);
  Response(res, true, result);
});

export const shipmentOrderUpdate = asyncHandler(async (req, res, next) => {
  const { shipmentOrderId } = req.params;
  const result = await shipmentOrderService.shipmentOrderUpdate(shipmentOrderId, req.body);
  Response(res, true, result);
});




const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};
const endOfDay = (d) => {
  const x = new Date(d);
  x.setHours(23, 59, 59, 999);
  return x;
};

const STATUS_PIPELINE = [
  "draft",
  "pending",
  "booked",
  "pickup-scheduled",
  "picked-up",
  "in-progress",
  "in-transit",
  "at-destination",
  "out-for-delivery",
  "delivered",
  "completed",
  "on-hold",
  "exception",
  "cancelled",
];

export const getAnalyticsOverview = async (req, res) => {
  try {
    const { from, to, shipmentDirection, modeOfTransport } = req.query;

    const match = { isActive: true };
    if (shipmentDirection && shipmentDirection !== "all") {
      match.shipmentDirection = shipmentDirection;
    }
    if (modeOfTransport && modeOfTransport !== "all") {
      match.modeOfTransport = modeOfTransport;
    }
    if (from || to) {
      match.shipmentDate = {};
      if (from) match.shipmentDate.$gte = startOfDay(from);
      if (to) match.shipmentDate.$lte = endOfDay(to);
    }

    const [
      totals,
      byStatus,
      byDirection,
      byTransport,
      byTemperature,
      trend,
      topRoutes,
      statusByDirection,
      onTime,
    ] = await Promise.all([
      ShipmentOrder.aggregate([
        { $match: match },
        {
          $group: {
            _id: null,
            totalOrders: { $sum: 1 },
            totalWeight: { $sum: "$weight" },
            totalPieces: { $sum: "$pieceNo" },
            totalDeclareValue: { $sum: "$declareValue" },
            avgWeight: { $avg: "$weight" },
            delivered: {
              $sum: {
                $cond: [{ $in: ["$status", ["delivered", "completed"]] }, 1, 0],
              },
            },
            inMotion: {
              $sum: {
                $cond: [
                  {
                    $in: [
                      "$status",
                      [
                        "picked-up",
                        "in-progress",
                        "in-transit",
                        "at-destination",
                        "out-for-delivery",
                      ],
                    ],
                  },
                  1,
                  0,
                ],
              },
            },
            exceptions: {
              $sum: {
                $cond: [
                  { $in: ["$status", ["exception", "on-hold", "cancelled"]] },
                  1,
                  0,
                ],
              },
            },
          },
        },
      ]),

      ShipmentOrder.aggregate([
        { $match: match },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),

      ShipmentOrder.aggregate([
        { $match: match },
        { $group: { _id: "$shipmentDirection", count: { $sum: 1 }, weight: { $sum: "$weight" } } },
      ]),

      ShipmentOrder.aggregate([
        { $match: match },
        {
          $group: {
            _id: "$modeOfTransport",
            count: { $sum: 1 },
            weight: { $sum: "$weight" },
          },
        },
      ]),

      ShipmentOrder.aggregate([
        { $match: match },
        { $group: { _id: "$temperature", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),

      ShipmentOrder.aggregate([
        { $match: match },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$shipmentDate" } },
            orders: { $sum: 1 },
            weight: { $sum: "$weight" },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      ShipmentOrder.aggregate([
        { $match: match },
        {
          $group: {
            _id: { origin: "$origin", destination: "$destination" },
            count: { $sum: 1 },
            weight: { $sum: "$weight" },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),

      // Direction × Status matrix
      ShipmentOrder.aggregate([
        { $match: match },
        {
          $group: {
            _id: { direction: "$shipmentDirection", status: "$status" },
            count: { $sum: 1 },
          },
        },
      ]),

      ShipmentOrder.aggregate([
        { $match: match },
        {
          $group: {
            _id: null,
            arrivedOk: { $sum: { $cond: [{ $eq: ["$arrivedAsPlanned", true] }, 1, 0] } },
            arrivedFlagged: {
              $sum: {
                $cond: [{ $ne: [{ $type: "$arrivedAsPlanned" }, "missing"] }, 1, 0],
              },
            },
            departedOk: { $sum: { $cond: [{ $eq: ["$departedAsPlanned", true] }, 1, 0] } },
            departedFlagged: {
              $sum: {
                $cond: [{ $ne: [{ $type: "$departedAsPlanned" }, "missing"] }, 1, 0],
              },
            },
          },
        },
      ]),
    ]);

    const t = totals[0] || {
      totalOrders: 0,
      totalWeight: 0,
      totalPieces: 0,
      totalDeclareValue: 0,
      avgWeight: 0,
      delivered: 0,
      inMotion: 0,
      exceptions: 0,
    };
    const ot = onTime[0] || {
      arrivedOk: 0,
      arrivedFlagged: 0,
      departedOk: 0,
      departedFlagged: 0,
    };

    const statusMap = Object.fromEntries(
      (byStatus || []).map((s) => [s._id, s.count])
    );
    const pipeline = STATUS_PIPELINE.map((s) => ({
      status: s,
      label: s.replace(/-/g, " "),
      count: statusMap[s] || 0,
    }));

    // Build status-by-direction rows for grouped bar
    const dirs = ["import", "export", "transit"];
    const matrix = {};
    (statusByDirection || []).forEach((row) => {
      const d = row._id.direction || "unknown";
      const s = row._id.status || "unknown";
      if (!matrix[s]) matrix[s] = { status: s, label: s.replace(/-/g, " "), import: 0, export: 0, transit: 0 };
      if (dirs.includes(d)) matrix[s][d] = row.count;
    });
    const statusByDirectionRows = STATUS_PIPELINE.map(
      (s) => matrix[s] || { status: s, label: s.replace(/-/g, " "), import: 0, export: 0, transit: 0 }
    ).filter((r) => r.import + r.export + r.transit > 0);

    res.json({
      success: true,
      data: {
        kpis: {
          totalOrders: t.totalOrders,
          totalWeight: Number((t.totalWeight || 0).toFixed(2)),
          totalPieces: t.totalPieces,
          totalDeclareValue: Number((t.totalDeclareValue || 0).toFixed(2)),
          avgWeight: Number((t.avgWeight || 0).toFixed(2)),
          delivered: t.delivered,
          inMotion: t.inMotion,
          exceptions: t.exceptions,
          exceptionRate:
            t.totalOrders > 0
              ? Number(((t.exceptions / t.totalOrders) * 100).toFixed(1))
              : 0,
          onTimeArrivalRate:
            ot.arrivedFlagged > 0
              ? Number(((ot.arrivedOk / ot.arrivedFlagged) * 100).toFixed(1))
              : 0,
          onTimeDepartureRate:
            ot.departedFlagged > 0
              ? Number(((ot.departedOk / ot.departedFlagged) * 100).toFixed(1))
              : 0,
        },
        pipeline,
        byDirection: (byDirection || []).map((x) => ({
          name: x._id || "unknown",
          value: x.count,
          weight: Number((x.weight || 0).toFixed(2)),
        })),
        byTransport: (byTransport || []).map((x) => ({
          name: x._id || "unknown",
          value: x.count,
          weight: Number((x.weight || 0).toFixed(2)),
        })),
        byTemperature: (byTemperature || []).map((x) => ({
          name: x._id || "unknown",
          value: x.count,
        })),
        trend: (trend || []).map((x) => ({
          date: x._id,
          orders: x.orders,
          weight: Number((x.weight || 0).toFixed(2)),
        })),
        topRoutes: (topRoutes || []).map((x) => ({
          route: `${x._id.origin || "—"} → ${x._id.destination || "—"}`,
          count: x.count,
          weight: Number((x.weight || 0).toFixed(2)),
        })),
        statusByDirection: statusByDirectionRows,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};