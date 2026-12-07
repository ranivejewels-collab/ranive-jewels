import { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { Category } from '../models/Category';
import { Product } from '../models/Product';

export async function sitemapXmlController(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const baseUrl = env.clientUrl.replace(/\/+$/, '');
    const [categories, products] = await Promise.all([
      Category.find({ isActive: true, parentCategory: null }).select('slug updatedAt').lean(),
      Product.find({ status: 'active' }).select('slug updatedAt').lean(),
    ]);

    const staticPaths = [
      '/',
      '/shop',
      '/new-arrivals',
      '/best-sellers',
      '/about',
      '/contact',
      '/privacy-policy',
      '/terms-and-conditions',
      '/shipping-policy',
      '/return-exchange-policy',
    ];

    const urls = [
      ...staticPaths.map((p) => ({
        loc: `${baseUrl}${p}`,
        lastmod: new Date().toISOString(),
        priority: p === '/' ? '1.0' : '0.8',
      })),
      ...categories.map((c) => ({
        loc: `${baseUrl}/category/${c.slug}`,
        lastmod: new Date(c.updatedAt || Date.now()).toISOString(),
        priority: '0.8',
      })),
      ...products.map((p) => ({
        loc: `${baseUrl}/product/${p.slug}`,
        lastmod: new Date(p.updatedAt || Date.now()).toISOString(),
        priority: '0.9',
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.header('Content-Type', 'application/xml');
    res.status(200).send(xml);
  } catch (err) {
    next(err);
  }
}

export function robotsTxtController(_req: Request, res: Response): void {
  const baseUrl = env.clientUrl.replace(/\/+$/, '');
  const content = `User-agent: *
Allow: /
Disallow: /admin

Sitemap: ${baseUrl}/sitemap.xml
`;
  res.header('Content-Type', 'text/plain');
  res.status(200).send(content);
}
