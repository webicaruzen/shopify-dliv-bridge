import express from "express";
import axios from "axios";

const app = express();
app.use(express.json());

const DLIV_TOKEN = process.env.DLIV_TOKEN;

// Test route
app.get("/", (req, res) => {
  res.send("Shopify ↔ Dliv Bridge is running");
});

// Shopify → Dliv
app.post("/shopify/order", async (req, res) => {
  try {
    const order = req.body;

    const dlivPayload = [
      {
        cashAmount: Number(order.total_price) || 0,
        customer: {
          phoneNumber:
            order.shipping_address?.phone ||
            order.customer?.phone ||
            ""
        },
        customerInfo: {
          name: `${order.shipping_address?.first_name || ""} ${order.shipping_address?.last_name || ""}`.trim()
        },
        deliveryPoint: {
          lat: 0,
          long: 0,
          initialAddress: {
            address: order.shipping_address?.address1 || "",
            building: "",
            street: order.shipping_address?.address1 || "",
            zone: order.shipping_address?.city || ""
          }
        },
        pickupPoint: {
          id: 816
        },
        additionalInfo: {
          unit: "order",
          orderReference: String(order.id),
          remarks: "Shopify Order",
          piecesNumber: order.line_items?.length || 1,
          shipperName: "Shopify",
          additionalNotes: ""
        }
      }
    ];

    const response = await axios.post(
      "https://api.dliv.me/retailer-api/orders",
      dlivPayload,
      {
        headers: {
          Authorization: `Bearer ${DLIV_TOKEN}`,
          "Content-Type": "application/json"
        }
      }
    );

    console.log("✅ Dliv Order Created:", response.data);
    res.status(200).json({ success: true });
  } catch (error) {
    console.error("❌ Error:", error.response?.data || error.message);
    res.status(500).json({ error: "Failed to send order to Dliv" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`🚀 Server running on port ${PORT}`)
);

