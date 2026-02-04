import { getProductForOG } from "../controllers/services/ogService.js";

export async function handleGetProductOG(req, res) {
  try {
    const { productId } = req.params;
    const product = await getProductForOG(productId);

    res.set({
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=600",
    });

    res.status(200).send(`
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <title>${product.name}</title>

        <!-- Open Graph -->
        <meta property="og:type" content="product" />
        <meta property="og:title" content="${product.name}" />
        <meta property="og:description" content="${product.tagline}" />
        <meta property="og:image" content="${product.mediaImage}" />
        <meta property="og:url" content="${product.url}" />

        <!-- Twitter -->
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="${product.name}" />
        <meta name="twitter:description" content="${product.tagline}" />
        <meta name="twitter:image" content="${product.mediaImage}" />

        <!-- Redirect humans (BOT-SAFE) -->
        <meta http-equiv="refresh" content="0; url=${product.url}" />
      </head>
      <body></body>
      </html>
    `);
  } catch (err) {
    res.status(404).send("Product not found");
  }
}
