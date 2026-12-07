import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { after, before, describe, it } from 'node:test';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { createApp } from '../app';
import { Admin } from '../models/Admin';
import { getOrCreateSettings } from '../services/settings.service';

describe('RANIVE Backend Integration Tests', () => {
  let mongod: MongoMemoryServer;
  let app: ReturnType<typeof createApp>;
  let adminToken = '';
  let mainCategoryId = '';
  let subCategoryId = '';
  let otherSubCategoryId = '';
  let productId = '';
  let productSlug = '';
  let mediaId = '';
  let reviewId = '';
  let bannerId = '';

  const adminEmail = 'admin@ranive.test';
  const initialPassword = randomBytes(24).toString('base64url');
  const updatedPassword = randomBytes(24).toString('base64url');

  before(async () => {
    process.env.NODE_ENV = 'test';
    process.env.JWT_SECRET = 'ranive_test_jwt_secret_key_for_ci_only';
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    await getOrCreateSettings();

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(initialPassword, salt);
    await Admin.create({
      name: 'RANIVE Test Admin',
      email: adminEmail,
      passwordHash,
      role: 'admin',
    });

    app = createApp();
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongod) await mongod.stop();
  });

  it('rejects unauthenticated access to protected admin routes', async () => {
    const res = await request(app).get('/api/analytics/overview');
    assert.equal(res.status, 401);
  });

  it('logs in admin and retrieves profile', async () => {
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: adminEmail, password: initialPassword });

    assert.equal(loginRes.status, 200);
    assert.equal(loginRes.body.success, true);
    assert.ok(loginRes.body.data.token);
    adminToken = loginRes.body.data.token;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.data.email, adminEmail);
  });

  it('creates main category and subcategory, and blocks deletion when child exists', async () => {
    const catRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Jewellery', displayOrder: 1, isActive: true });
    assert.equal(catRes.status, 201);
    mainCategoryId = catRes.body.data._id;

    const subRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Necklaces',
        parentCategory: mainCategoryId,
        displayOrder: 1,
        isActive: true,
      });
    assert.equal(subRes.status, 201);
    subCategoryId = subRes.body.data._id;

    const otherMainRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Accessories', displayOrder: 2, isActive: true });
    assert.equal(otherMainRes.status, 201);

    const otherSubRes = await request(app)
      .post('/api/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Scarves',
        parentCategory: otherMainRes.body.data._id,
        displayOrder: 1,
        isActive: true,
      });
    assert.equal(otherSubRes.status, 201);
    otherSubCategoryId = otherSubRes.body.data._id;

    const adminCategoriesRes = await request(app)
      .get('/api/categories/admin/all')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminCategoriesRes.status, 200);
    const jewellery = adminCategoriesRes.body.data.tree.find(
      (category: { _id: string }) => category._id === mainCategoryId
    );
    assert.equal(jewellery.name, 'Jewellery');
    assert.equal(jewellery.subcategories[0]._id, subCategoryId);
    assert.equal(jewellery.subcategories[0].name, 'Necklaces');

    // Deleting parent with subcategory must fail with 409
    const delFailRes = await request(app)
      .delete(`/api/categories/${mainCategoryId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(delFailRes.status, 409);

    // Public tree returns nested structure
    const treeRes = await request(app).get('/api/categories');
    assert.equal(treeRes.status, 200);
    assert.equal(treeRes.body.data.length, 2);
    assert.equal(treeRes.body.data.find((category: { _id: string }) => category._id === mainCategoryId)
      .subcategories.length, 1);
  });

  it('validates product pricing and enforces draft vs active visibility', async () => {
    const missingCategoryRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Missing Category Item',
        regularPrice: 1000,
        sellingPrice: 900,
      });
    assert.equal(missingCategoryRes.status, 400);

    const mismatchedCategoryRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Mismatched Category Item',
        mainCategory: mainCategoryId,
        subCategory: otherSubCategoryId,
        regularPrice: 1000,
        sellingPrice: 900,
      });
    assert.equal(mismatchedCategoryRes.status, 400);
    assert.match(mismatchedCategoryRes.body.message, /does not belong to the main category/);

    // Reject sellingPrice > regularPrice
    const badPriceRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Invalid Price Item',
        mainCategory: mainCategoryId,
        regularPrice: 1000,
        sellingPrice: 1500,
      });
    assert.equal(badPriceRes.status, 400);

    // Register media URL
    const mediaRes = await request(app)
      .post('/api/media/url')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        url: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
        fileName: 'heart-necklace.jpg',
      });
    assert.equal(mediaRes.status, 201);
    mediaId = mediaRes.body.data._id;

    // Create draft product
    const createRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Heart Necklace',
        mainCategory: mainCategoryId,
        subCategory: subCategoryId,
        regularPrice: 2500,
        sellingPrice: 2000,
        stockQuantity: 10,
        isNewArrival: true,
        status: 'draft',
        images: [
          {
            url: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
            isMain: true,
          },
        ],
        colorVariants: [{ name: 'Gold', hex: '#D4AF37' }],
        sizeVariants: ['Free Size'],
      });

    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.mainCategory._id, mainCategoryId);
    assert.equal(createRes.body.data.mainCategory.name, 'Jewellery');
    assert.equal(createRes.body.data.subCategory._id, subCategoryId);
    assert.equal(createRes.body.data.subCategory.name, 'Necklaces');
    productId = createRes.body.data._id;
    productSlug = createRes.body.data.slug;
    assert.equal(createRes.body.data.discountPercentage, 20);
    assert.equal(createRes.body.data.stockStatus, 'in_stock');

    // Draft product must NOT appear in public list
    const pubDraftCheck = await request(app).get('/api/products');
    assert.equal(pubDraftCheck.status, 200);
    assert.equal(pubDraftCheck.body.data.total, 0);

    // Media in use by product cannot be deleted
    const delMediaFail = await request(app)
      .delete(`/api/media/${mediaId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(delMediaFail.status, 409);

    // Publish product
    const pubUpdate = await request(app)
      .put(`/api/products/${productId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Heart Necklace',
        mainCategory: mainCategoryId,
        subCategory: subCategoryId,
        regularPrice: 2500,
        sellingPrice: 2000,
        stockQuantity: 10,
        isNewArrival: true,
        status: 'active',
      });
    assert.equal(pubUpdate.status, 200);

    // Now visible on public listing & slug endpoint
    const pubList = await request(app).get('/api/products?category=jewellery');
    assert.equal(pubList.status, 200);
    assert.equal(pubList.body.data.total, 1);

    const detailRes = await request(app).get(`/api/products/slug/${productSlug}`);
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.body.data.product.name, 'Heart Necklace');
  });

  it('supports banners, collections, and moderated customer reviews', async () => {
    const bannerRes = await request(app)
      .post('/api/banners')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        type: 'hero',
        title: 'RANIVE Autumn Edit',
        imageUrl: 'https://res.cloudinary.com/demo/image/upload/sample.jpg',
        isActive: true,
      });
    assert.equal(bannerRes.status, 201);
    bannerId = bannerRes.body.data._id;

    // Public review starts unapproved
    const submitRev = await request(app).post('/api/reviews').send({
      customerName: 'Aarav',
      rating: 5,
      reviewText: 'Beautiful craftsmanship and packaging.',
    });
    assert.equal(submitRev.status, 201);
    reviewId = submitRev.body.data._id;

    const publicBefore = await request(app).get('/api/reviews');
    assert.equal(publicBefore.body.data.length, 0);

    // Admin approves review
    const approveRes = await request(app)
      .patch(`/api/reviews/${reviewId}/approval`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isApproved: true });
    assert.equal(approveRes.status, 200);

    const publicAfter = await request(app).get('/api/reviews');
    assert.equal(publicAfter.body.data.length, 1);
  });

  it('tracks WhatsApp click events and updates settings', async () => {
    const settingsRes = await request(app)
      .put('/api/settings')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ whatsappNumber: '919876543210' });
    assert.equal(settingsRes.status, 200);
    assert.equal(settingsRes.body.data.whatsappNumber, '919876543210');

    const clickRes = await request(app).post('/api/analytics/whatsapp-click').send({
      type: 'product',
      productId,
      productName: 'Heart Necklace',
      productSku: 'RNV-JEW-TEST',
      selectedColor: 'Gold',
      selectedSize: 'Free Size',
      quantity: 1,
    });
    assert.equal(clickRes.status, 201);

    const overviewRes = await request(app)
      .get('/api/analytics/overview')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(overviewRes.status, 200);
    assert.equal(overviewRes.body.data.inventory.activeProducts, 1);
    assert.equal(overviewRes.body.data.whatsapp.totalClicks, 1);
  });

  it('serves sitemap.xml and robots.txt', async () => {
    const sitemap = await request(app).get('/sitemap.xml');
    assert.equal(sitemap.status, 200);
    assert.match(sitemap.text, /Heart Necklace|heart-necklace/);

    const robots = await request(app).get('/robots.txt');
    assert.equal(robots.status, 200);
    assert.match(robots.text, /Disallow: \/admin/);
  });

  it('allows admin password change and login with updated password', async () => {
    const changeRes = await request(app)
      .put('/api/auth/change-password')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ currentPassword: initialPassword, newPassword: updatedPassword });
    assert.equal(changeRes.status, 200);

    const relogin = await request(app)
      .post('/api/auth/login')
      .send({ email: adminEmail, password: updatedPassword });
    assert.equal(relogin.status, 200);

    // Cleanup banner
    await request(app)
      .delete(`/api/banners/${bannerId}`)
      .set('Authorization', `Bearer ${adminToken}`);
  });
});
