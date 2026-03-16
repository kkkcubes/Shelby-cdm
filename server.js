const express = require("express");
const cors = require("cors");
const multer = require("multer");
const { create } = require("ipfs-http-client");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

const PORT = process.env.PORT || 4000;

// IPFS connection
const ipfs = create({
  host: "ipfs.infura.io",
  port: 5001,
  protocol: "https"
});

// File upload setup
const upload = multer({ dest: "uploads/" });

let datasets = [];

// Upload dataset
app.post("/upload-dataset", upload.single("dataset"), async (req, res) => {
  try {
    const file = fs.readFileSync(req.file.path);

    const result = await ipfs.add(file);

    const dataset = {
      id: datasets.length + 1,
      name: req.file.originalname,
      hash: result.path
    };

    datasets.push(dataset);

    res.json({
      message: "Dataset uploaded securely",
      dataset
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List datasets
app.get("/datasets", (req, res) => {
  res.json(datasets);
});

// Run analysis (confidential compute simulation)
app.post("/run-analysis", async (req, res) => {
  const { datasetId } = req.body;

  const dataset = datasets.find(d => d.id == datasetId);

  if (!dataset) {
    return res.status(404).json({ error: "Dataset not found" });
  }

  // Simulated result
  const result = {
    dataset: dataset.name,
    output: "AI Model trained successfully",
    accuracy: "94%"
  };

  res.json(result);
});

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});