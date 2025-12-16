import express from "express";
import cors from "cors";
import QRCode from "qrcode";

const app = express();
const PORT = 4000;

/**
 * Middleware
 */
app.use(cors()); // Allow all domains
app.use(express.json());

/**
 * POST /generate-qr
 * Body:
 * {
 *   "transactionId": "TXN123456",
 *   "format": "png" | "svg"
 * }
 */
app.post("/generate-qr", async (req, res) => {
  try {
    const { transactionId, format = "png" } = req.body;

    if (!transactionId) {
      return res.status(400).json({
        success: false,
        message: "transactionId is required",
      });
    }

    let qrData;

    if (format === "svg") {
      qrData = await QRCode.toString(transactionId, {
        type: "svg",
      });

      return res.json({
        success: true,
        transactionId,
        format: "svg",
        qr: Buffer.from(qrData).toString("base64"),
      });
    }

    // Default: PNG
    qrData = await QRCode.toDataURL(transactionId);

    return res.json({
      success: true,
      transactionId,
      format: "png",
      qr: qrData, // already base64 data URL
    });

  } catch (error) {
    console.error("QR generation failed:", error);
    res.status(500).json({
      success: false,
      message: "Failed to generate QR code",
    });
  }
});

/**
 * Start server
 */
app.listen(PORT, () => {
  console.log(`🚀 QR backend running on http://localhost:${PORT}`);
});
