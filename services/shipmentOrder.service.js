import ErrorResponse from "../utils/errorResponse.js";
import ShipmentOrder from "../models/shipmentOrder.model.js";
import paginate from "../utils/paginate.js";

export const shipmentOrderPost = async (data, session = null) => {
  const { airwayBillNumber } = data;
  const exists = await ShipmentOrder.findOne({ airwayBillNumber });
  if (exists) {
    throw new ErrorResponse("Airway Bill Number already in use.", 409);
  }

  const shipmentOrder = await ShipmentOrder.create([data], { session });
  return shipmentOrder;
};

export const shipmentOrderGet = async (data) => {
  const {
    shipmentDate,
    shipmentDirection,
    page,
    limit,
  } = data;

  const filter = { isActive: true };

  console.log('ths is shipmentDate', shipmentDate)
  console.log('ths is shipmentDate', typeof shipmentDate)
  // return

  if (shipmentDate && shipmentDate != 'undefined') {
    // Exact date match (start of day → end of day)
    const start = new Date(shipmentDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(shipmentDate);
    end.setHours(23, 59, 59, 999);

    filter.shipmentDate = { $gte: start, $lte: end };
  }

  if (shipmentDirection) {
    filter.shipmentDirection = shipmentDirection; // "import" | "export"
  }

  console.log('filter', filter)

  const result = await paginate({
    model: ShipmentOrder,
    query: filter,
    sort: { createdAt: -1 },
    reqQuery: { page, limit },
  });

  return result;
};

export const shipmentOrderUpdate = async (shipmentOrderId, data, session = null) => {
  delete data.airwayBillNumber;
  const exists = await ShipmentOrder.findById(shipmentOrderId);
  if (!exists) {
    throw new ErrorResponse("Shipment order doesn't exist.", 404);
  }

  const shipmentOrder = await ShipmentOrder.updateOne(
    { _id: shipmentOrderId },
    { $set: data },
    { session }
  );

  return shipmentOrder;
};
