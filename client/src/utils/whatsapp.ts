import { WebsiteSettings, WishlistItem } from '../types';
import { formatPrice } from './formatters';

export function sanitizePhoneNumber(raw: string): string {
  return (raw || '').replace(/[^\d]/g, '');
}

export function buildWhatsAppUrl(phoneNumber: string, message: string): string {
  const digits = sanitizePhoneNumber(phoneNumber);
  if (!digits) return '';
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function formatProductWhatsAppMessage(
  settings: WebsiteSettings | null,
  params: {
    productName: string;
    productSKU: string;
    sellingPrice: number;
    selectedColour?: string;
    selectedSize?: string;
    quantity: number;
    productURL: string;
  }
): string {
  const symbol = settings?.currency?.symbol || '₹';
  const template =
    settings?.whatsappProductTemplate ||
    `Hello RANIVE,\n\nI am interested in purchasing the following product.\n\nProduct: {productName}\nProduct ID: {productSKU}\nPrice: {sellingPrice}\nColour: {selectedColour}\nSize: {selectedSize}\nQuantity: {quantity}\nProduct Link: {productURL}\n\nPlease share more details about availability and ordering.`;

  return template
    .replace(/\{productName\}/g, params.productName)
    .replace(/\{productSKU\}/g, params.productSKU)
    .replace(
      /\{sellingPrice\}/g,
      params.sellingPrice > 0 ? formatPrice(params.sellingPrice, symbol) : 'Price on inquiry'
    )
    .replace(/\{selectedColour\}/g, params.selectedColour || 'Standard')
    .replace(/\{selectedSize\}/g, params.selectedSize || 'Standard')
    .replace(/\{quantity\}/g, String(params.quantity || 1))
    .replace(/\{productURL\}/g, params.productURL);
}

export function formatWishlistWhatsAppMessage(
  settings: WebsiteSettings | null,
  items: WishlistItem[],
  siteOrigin: string
): string {
  const symbol = settings?.currency?.symbol || '₹';
  const itemsList = items
    .map(
      (item, index) =>
        `${index + 1}. ${item.name} (SKU: ${item.sku}) — ${
          item.sellingPrice > 0 ? formatPrice(item.sellingPrice, symbol) : 'Price on inquiry'
        }${item.selectedColor ? `, Colour: ${item.selectedColor}` : ''}${
          item.selectedSize ? `, Size: ${item.selectedSize}` : ''
        }\n   ${siteOrigin}/product/${item.slug}`
    )
    .join('\n\n');

  const template =
    settings?.whatsappWishlistTemplate ||
    `Hello RANIVE,\n\nI am interested in the following items from my wishlist:\n\n{itemsList}\n\nPlease share availability and ordering details.`;

  return template.replace(/\{itemsList\}/g, itemsList);
}
