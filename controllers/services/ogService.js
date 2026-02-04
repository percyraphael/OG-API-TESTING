/*import { db } from "../../model/Admin SDK.js";
import { Refs } from "../../utils/firebase/refs.js";

export async function getProductForOG(productId) {
  const productRef = db.ref(Refs.ProductRefs.one(productId));
  const snapshot = await productRef.once("value");

  if (!snapshot.exists()) throw new Error("Product not found");

  const product = snapshot.val();

  // Choose main media image
  const mediaKeys = Object.keys(product.media || {});
  const mediaImage = mediaKeys.length
    ? `https://cdn.yourdomain.com/${mediaKeys[0]}` // replace with your actual CDN mapping
    : "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?q=80&w=1000&auto=format&fit=crop";

  return {
    name: product.name,
    tagline:
      product.tagline || product.description || "Check out this product!",
    mediaImage,
    url: `https://yourdomain.com/products/${productId}`,
  };
}
*/

export async function getProductForOG(productId) {
  const mediaKeys = []; // placeholder for DB later

  const mediaImage =
    mediaKeys.length > 0
      ? `${process.env.CDN_BASE_URL}/${mediaKeys[0]}`
      : process.env.OG_DEFAULT_IMAGE;

  return {
    name: "Nike Sneakers",
    tagline: "Comfort meets performance",
    mediaImage,
    url: `${process.env.APP_BASE_URL}/products/${productId}`,
  };
}
