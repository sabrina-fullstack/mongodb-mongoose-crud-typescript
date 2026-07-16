import dotenv from "dotenv";
dotenv.config();

import express, { Request, Response } from "express";
import mongoose from "mongoose";
import Product from "./ProductModel";

const app = express();
app.use(express.json());

const uri = process.env.MONGODB_URI as string;

mongoose
  .connect(uri)
  .then(() => console.log("Connected to MongoDB"))
  .catch((error) => console.error("Connection error:", error));

// CREATE — nouveau format {status, data}
app.post("/api/v1/products", async (req: Request, res: Response) => {
  try {
    const newItem = await Product.create(req.body);
    res.status(201).json({ status: "success", data: newItem });
  } catch (err) {
    res.status(400).json({ status: "fail", message: "error:" + err });
  }
});
// Ancienne version simple (sans status/data) :
// app.post("/products", async (req: Request, res: Response) => {
//   try {
//     const newProduct = await Product.create(req.body);
//     res.status(201).json(newProduct);
//   } catch (error) {
//     res.status(400).json({ error: (error as Error).message });
//   }
// });

// Ancienne version :
// app.get("/products", async (req: Request, res: Response) => {
//   try {
//     const products = await Product.find();
//     res.status(200).json(products);
//   } catch (error) {
//     res.status(500).json({ error: (error as Error).message });
//   }
// });

// READ (tous) — nouveau format
app.get("/api/v1/products", async (req: Request, res: Response) => {
  try {
    const products = await Product.find({});
    res.status(200).json({ status: "success", data: products });
  } catch (err) {
    res.status(404).json({ status: "fail", message: "error:" + err });
  }
});

// READ (un seul) — nouveau format, avec find({_id}) au lieu de findById
app.get("/api/v1/products/:id", async (req: Request, res: Response) => {
  try {
    const product = await Product.find({ _id: req.params.id });
    res.status(200).json({ status: "success", data: product });
  } catch (err) {
    res.status(404).json({ status: "fail", message: "error:" + err });
  }
});
// Ancienne version (avec findById, renvoie un objet, pas un tableau) :
// app.get("/products/:id", async (req: Request, res: Response) => {
//   try {
//     const product = await Product.findById(req.params.id);
//     if (!product) {
//       return res.status(404).json({ error: "Product not found" });
//     }
//     res.status(200).json(product);
//   } catch (error) {
//     res.status(500).json({ error: (error as Error).message });
//   }
// });

// UPDATE — PUT (garde ta version originale, intacte)
app.put("/api/v1/products/:id", async (req: Request, res: Response) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true },
    );
    if (!updatedProduct) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.status(200).json(updatedProduct);
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

// UPDATE — PATCH (nouvelle version, coexiste avec PUT, pas de conflit)
app.patch("/api/v1/products/:id", async (req: Request, res: Response) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true },
    );
    if (!updatedProduct) {
      return res
        .status(404)
        .json({ status: "fail", message: "Product not found" });
    }
    res.status(200).json({ status: "success", data: updatedProduct });
  } catch (error) {
    res.status(400).json({ status: "fail", message: (error as Error).message });
  }
});

// DELETE
app.delete("/api/v1/products/:id", async (req: Request, res: Response) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);
    if (!deletedProduct) {
      return res
        .status(404)
        .json({ status: "fail", message: "Product not found" });
    }
    res.status(200).json({
      status: "success",
      data: null,
    });
  } catch (error) {
    res.status(500).json({ status: "fail", message: (error as Error).message });
  }
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
