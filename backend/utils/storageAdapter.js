import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { isMongoMode } from '../config/db.js';
import { Admin } from '../models/Admin.js';
import { Lead } from '../models/Lead.js';
import { Note } from '../models/Note.js';
import { FollowUp } from '../models/FollowUp.js';
import { Product } from '../models/Product.js';
import { hashPassword, isValidObjectIdString } from './security.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

function genId() {
  return crypto.randomBytes(12).toString('hex');
}

function defaultSeedProducts() {
  return [
    {
      name: 'iPhone 16 Pro (256GB)',
      brand: 'iPhone',
      category: 'Smartphones',
      price: 119900,
      stock: 14,
      description: 'Natural Titanium finish with A18 Pro chip and pro camera system.',
      inStock: true,
    },
    {
      name: 'Samsung Galaxy S24 Ultra',
      brand: 'Samsung Galaxy',
      category: 'Smartphones',
      price: 129999,
      stock: 9,
      description: 'Titanium frame, built-in S Pen, and 200MP quad telephoto system.',
      inStock: true,
    },
    {
      name: 'OnePlus 13 (512GB)',
      brand: 'OnePlus',
      category: 'Smartphones',
      price: 76999,
      stock: 18,
      description: 'Fast flagship performance, 100W fast charging, and Hasselblad optics.',
      inStock: true,
    },
    {
      name: 'Vivo X200 Pro',
      brand: 'Vivo',
      category: 'Smartphones',
      price: 94999,
      stock: 7,
      description: 'ZEISS co-engineered imaging with vibrant AMOLED display.',
      inStock: true,
    },
    {
      name: 'Oppo Find X8',
      brand: 'Oppo',
      category: 'Smartphones',
      price: 69999,
      stock: 11,
      description: 'Ultra-slim flagship chassis with long-lasting silicon-carbon battery.',
      inStock: true,
    },
    {
      name: 'Redmi Note 14 Pro+',
      brand: 'Redmi',
      category: 'Smartphones',
      price: 30999,
      stock: 25,
      description: 'Curved OLED display, IP68 protection, and high-speed charging.',
      inStock: true,
    },
    {
      name: 'Realme GT 7 Pro',
      brand: 'Realme',
      category: 'Smartphones',
      price: 59999,
      stock: 15,
      description: 'Flagship chipset tuned for gaming, bright display, and rapid charging.',
      inStock: true,
    },
    {
      name: 'MagSafe Leather Case & Audio Kit',
      brand: 'Mobile Accessories',
      category: 'Mobile Accessories',
      price: 4999,
      stock: 42,
      description: 'Protective matte case, braided USB-C cable, and wireless charger bundle.',
      inStock: true,
    },
  ];
}

function defaultSeedLeads() {
  const now = Date.now();
  const day = 86400000;
  return [
    {
      name: 'Aarav Kulkarni',
      email: 'aarav.kulkarni@example.com',
      phone: '+91 98201 44120',
      product: 'iPhone 16 Pro (256GB)',
      source: 'Website Contact Form',
      status: 'New',
      followUpDate: new Date(now + 1 * day).toISOString(),
      estimatedValue: 119900,
      notes: 'Interested in Natural Titanium with old iPhone 13 exchange offer.',
      createdAt: new Date(now - 1 * day).toISOString(),
      updatedAt: new Date(now - 1 * day).toISOString(),
    },
    {
      name: 'Neha Deshmukh',
      email: 'neha.d@example.com',
      phone: '+91 98114 78201',
      product: 'Samsung Galaxy S24 Ultra',
      source: 'Instagram',
      status: 'Contacted',
      followUpDate: new Date(now - 1 * day).toISOString(),
      estimatedValue: 129999,
      notes: 'Asked about 12-month no-cost EMI options and in-store pickup.',
      createdAt: new Date(now - 5 * day).toISOString(),
      updatedAt: new Date(now - 2 * day).toISOString(),
    },
    {
      name: 'Rohan Mehta',
      email: 'rohan.mehta@example.com',
      phone: '+91 99300 66184',
      product: 'OnePlus 13 (512GB)',
      source: 'Walk-in Customer',
      status: 'Converted',
      followUpDate: null,
      estimatedValue: 76999,
      notes: 'Completed full payment and added tempered glass accessory kit.',
      createdAt: new Date(now - 12 * day).toISOString(),
      updatedAt: new Date(now - 9 * day).toISOString(),
    },
    {
      name: 'Priya Nair',
      email: 'priya.nair@example.com',
      phone: '+91 98450 22319',
      product: 'Vivo X200 Pro',
      source: 'WhatsApp',
      status: 'Contacted',
      followUpDate: new Date(now + 2 * day).toISOString(),
      estimatedValue: 94999,
      notes: 'Requested camera sample demo slot on Saturday afternoon.',
      createdAt: new Date(now - 8 * day).toISOString(),
      updatedAt: new Date(now - 3 * day).toISOString(),
    },
    {
      name: 'Siddharth Joshi',
      email: 'siddharth.j@example.com',
      phone: '+91 97654 11902',
      product: 'Redmi Note 14 Pro+',
      source: 'Facebook',
      status: 'Converted',
      followUpDate: null,
      estimatedValue: 30999,
      notes: 'Purchased two units for family gifting.',
      createdAt: new Date(now - 19 * day).toISOString(),
      updatedAt: new Date(now - 16 * day).toISOString(),
    },
    {
      name: 'Ananya Verma',
      email: 'ananya.verma@example.com',
      phone: '+91 98922 50411',
      product: 'Oppo Find X8',
      source: 'Referral',
      status: 'New',
      followUpDate: new Date(now + 3 * day).toISOString(),
      estimatedValue: 69999,
      notes: 'Referred by Rohan Mehta. Prefers matte black color.',
      createdAt: new Date(now - 2 * day).toISOString(),
      updatedAt: new Date(now - 2 * day).toISOString(),
    },
    {
      name: 'Karan Patel',
      email: 'karan.patel@example.com',
      phone: '+91 98250 77341',
      product: 'Realme GT 7 Pro',
      source: 'Website Contact Form',
      status: 'Converted',
      followUpDate: null,
      estimatedValue: 59999,
      notes: 'Picked up device with extended warranty.',
      createdAt: new Date(now - 28 * day).toISOString(),
      updatedAt: new Date(now - 24 * day).toISOString(),
    },
    {
      name: 'Meera Iyer',
      email: 'meera.iyer@example.com',
      phone: '+91 98401 33890',
      product: 'MagSafe Leather Case & Audio Kit',
      source: 'WhatsApp',
      status: 'Converted',
      followUpDate: null,
      estimatedValue: 4999,
      notes: 'Ordered navy case and magnetic desk charger.',
      createdAt: new Date(now - 36 * day).toISOString(),
      updatedAt: new Date(now - 34 * day).toISOString(),
    },
    {
      name: 'Vikram Singh',
      email: 'vikram.singh@example.com',
      phone: '+91 99100 88214',
      product: 'iPhone 16 Pro (256GB)',
      source: 'Walk-in Customer',
      status: 'Converted',
      followUpDate: null,
      estimatedValue: 119900,
      notes: 'Corporate invoice billing completed.',
      createdAt: new Date(now - 45 * day).toISOString(),
      updatedAt: new Date(now - 42 * day).toISOString(),
    },
    {
      name: 'Tanvi Rao',
      email: 'tanvi.rao@example.com',
      phone: '+91 98804 51029',
      product: 'Samsung Galaxy S24 Ultra',
      source: 'Website Contact Form',
      status: 'New',
      followUpDate: new Date(now + 4 * day).toISOString(),
      estimatedValue: 129999,
      notes: 'Comparing 256GB vs 512GB storage variants.',
      createdAt: new Date(now - 3 * day).toISOString(),
      updatedAt: new Date(now - 3 * day).toISOString(),
    },
  ];
}

function emptyStore() {
  return {
    admins: [],
    leads: [],
    notes: [],
    followups: [],
    products: [],
    seeded: false,
  };
}

function readLocalStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = emptyStore();
    writeLocalStore(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return {
      admins: Array.isArray(parsed.admins) ? parsed.admins : [],
      leads: Array.isArray(parsed.leads) ? parsed.leads : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      followups: Array.isArray(parsed.followups) ? parsed.followups : [],
      products: Array.isArray(parsed.products) ? parsed.products : [],
      seeded: Boolean(parsed.seeded),
    };
  } catch {
    return emptyStore();
  }
}

function writeLocalStore(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export async function initializeDataAndSeed() {
  const envEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const envPassword = process.env.ADMIN_PASSWORD || '';
  const envName = (process.env.ADMIN_NAME || 'Store Administrator').trim();

  if (isMongoMode()) {
    const productCount = await Product.countDocuments();
    if (productCount === 0) {
      await Product.insertMany(defaultSeedProducts());
    }
    const leadCount = await Lead.countDocuments();
    if (leadCount === 0) {
      const insertedLeads = await Lead.insertMany(defaultSeedLeads());
      if (insertedLeads.length >= 2) {
        await Note.create({
          leadId: insertedLeads[0]._id,
          content: 'Customer called asking about trade-in valuation for iPhone 13 128GB.',
          authorName: envName,
        });
        await Note.create({
          leadId: insertedLeads[1]._id,
          content: 'Shared EMI breakdown chart on WhatsApp. Awaiting bank confirmation.',
          authorName: envName,
        });
        await FollowUp.create({
          leadId: insertedLeads[0]._id,
          title: 'Share iPhone exchange quote',
          dueDate: new Date(Date.now() + 86400000),
          notes: 'Confirm battery health percentage and box availability.',
          completed: false,
        });
        await FollowUp.create({
          leadId: insertedLeads[1]._id,
          title: 'Follow up on Galaxy S24 Ultra EMI',
          dueDate: new Date(Date.now() - 86400000),
          notes: 'Confirm preferred color variant (Titanium Gray or Black).',
          completed: false,
        });
        await FollowUp.create({
          leadId: insertedLeads[3]._id,
          title: 'Confirm Saturday showroom demo',
          dueDate: new Date(Date.now() + 2 * 86400000),
          notes: 'Keep Vivo X200 Pro demo unit charged.',
          completed: false,
        });
      }
    }

    if (envEmail && envPassword) {
      const existing = await Admin.findOne({ email: envEmail });
      const passwordHash = await hashPassword(envPassword);
      if (existing) {
        existing.passwordHash = passwordHash;
        existing.name = envName;
        await existing.save();
      } else {
        await Admin.create({
          name: envName,
          email: envEmail,
          passwordHash,
          role: 'Owner',
          storeName: 'MobileStore Showroom',
        });
      }
      console.log(`[Auth] Admin synced from environment variable (${envEmail}).`);
    }
    return;
  }

  // Local persistent JSON store initialization
  const store = readLocalStore();
  let changed = false;

  if (!store.seeded) {
    const now = new Date().toISOString();
    if (store.products.length === 0) {
      store.products = defaultSeedProducts().map((p) => ({
        _id: genId(),
        ...p,
        createdAt: now,
        updatedAt: now,
      }));
    }
    if (store.leads.length === 0) {
      store.leads = defaultSeedLeads().map((l) => ({
        _id: genId(),
        ...l,
      }));
      const l0 = store.leads[0];
      const l1 = store.leads[1];
      const l3 = store.leads[3];
      store.notes.push(
        {
          _id: genId(),
          leadId: l0._id,
          content: 'Customer called asking about trade-in valuation for iPhone 13 128GB.',
          authorName: envName,
          createdAt: new Date(Date.now() - 12 * 3600000).toISOString(),
          updatedAt: new Date(Date.now() - 12 * 3600000).toISOString(),
        },
        {
          _id: genId(),
          leadId: l1._id,
          content: 'Shared EMI breakdown chart on WhatsApp. Awaiting bank confirmation.',
          authorName: envName,
          createdAt: new Date(Date.now() - 36 * 3600000).toISOString(),
          updatedAt: new Date(Date.now() - 36 * 3600000).toISOString(),
        }
      );
      store.followups.push(
        {
          _id: genId(),
          leadId: l0._id,
          title: 'Share iPhone exchange quote',
          dueDate: new Date(Date.now() + 86400000).toISOString(),
          notes: 'Confirm battery health percentage and box availability.',
          completed: false,
          completedAt: null,
          createdAt: now,
          updatedAt: now,
        },
        {
          _id: genId(),
          leadId: l1._id,
          title: 'Follow up on Galaxy S24 Ultra EMI',
          dueDate: new Date(Date.now() - 86400000).toISOString(),
          notes: 'Confirm preferred color variant (Titanium Gray or Black).',
          completed: false,
          completedAt: null,
          createdAt: now,
          updatedAt: now,
        },
        {
          _id: genId(),
          leadId: l3._id,
          title: 'Confirm Saturday showroom demo',
          dueDate: new Date(Date.now() + 2 * 86400000).toISOString(),
          notes: 'Keep Vivo X200 Pro demo unit charged.',
          completed: false,
          completedAt: null,
          createdAt: now,
          updatedAt: now,
        }
      );
    }
    store.seeded = true;
    changed = true;
  }

  if (envEmail && envPassword) {
    const passwordHash = await hashPassword(envPassword);
    const existing = store.admins.find((a) => a.email === envEmail);
    if (existing) {
      existing.passwordHash = passwordHash;
      existing.name = envName;
    } else {
      const now = new Date().toISOString();
      store.admins.push({
        _id: genId(),
        name: envName,
        email: envEmail,
        passwordHash,
        role: 'Owner',
        storeName: 'MobileStore Showroom',
        phone: '',
        createdAt: now,
        updatedAt: now,
      });
    }
    changed = true;
    console.log(`[Auth] Admin synced from environment variable (${envEmail}).`);
  }

  if (changed) {
    writeLocalStore(store);
  }
}

function normalizeOut(doc) {
  if (!doc) return null;
  const copy = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  copy._id = String(copy._id);
  copy.id = copy._id;
  delete copy.__v;
  return copy;
}

// --- ADMIN REPOSITORY ---
export const adminRepo = {
  async count() {
    if (isMongoMode()) return Admin.countDocuments();
    return readLocalStore().admins.length;
  },
  async findByEmail(email) {
    const clean = String(email || '').trim().toLowerCase();
    if (isMongoMode()) return normalizeOut(await Admin.findOne({ email: clean }));
    return normalizeOut(readLocalStore().admins.find((a) => a.email === clean) || null);
  },
  async findById(id) {
    if (isMongoMode()) {
      if (!isValidObjectIdString(id)) return null;
      return normalizeOut(await Admin.findById(id));
    }
    return normalizeOut(readLocalStore().admins.find((a) => String(a._id) === String(id)) || null);
  },
  async create(data) {
    if (isMongoMode()) return normalizeOut(await Admin.create(data));
    const store = readLocalStore();
    const now = new Date().toISOString();
    const doc = {
      _id: genId(),
      name: data.name,
      email: String(data.email).toLowerCase(),
      passwordHash: data.passwordHash,
      role: data.role || 'Owner',
      storeName: data.storeName || 'MobileStore Showroom',
      phone: data.phone || '',
      createdAt: now,
      updatedAt: now,
    };
    store.admins.push(doc);
    writeLocalStore(store);
    return normalizeOut(doc);
  },
  async updateById(id, updates) {
    if (isMongoMode()) {
      if (!isValidObjectIdString(id)) return null;
      return normalizeOut(await Admin.findByIdAndUpdate(id, updates, { new: true, runValidators: true }));
    }
    const store = readLocalStore();
    const idx = store.admins.findIndex((a) => String(a._id) === String(id));
    if (idx === -1) return null;
    store.admins[idx] = {
      ...store.admins[idx],
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    writeLocalStore(store);
    return normalizeOut(store.admins[idx]);
  },
};

// --- LEAD REPOSITORY ---
export const leadRepo = {
  async findAll() {
    if (isMongoMode()) {
      const docs = await Lead.find().sort({ createdAt: -1 });
      return docs.map(normalizeOut);
    }
    const list = [...readLocalStore().leads];
    list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return list.map(normalizeOut);
  },
  async findById(id) {
    if (isMongoMode()) {
      if (!isValidObjectIdString(id)) return null;
      return normalizeOut(await Lead.findById(id));
    }
    return normalizeOut(readLocalStore().leads.find((l) => String(l._id) === String(id)) || null);
  },
  async create(data) {
    if (isMongoMode()) return normalizeOut(await Lead.create(data));
    const store = readLocalStore();
    const now = new Date().toISOString();
    const doc = {
      _id: genId(),
      name: data.name,
      email: String(data.email).toLowerCase(),
      phone: data.phone,
      product: data.product,
      source: data.source || 'Website Contact Form',
      status: data.status || 'New',
      followUpDate: data.followUpDate ? new Date(data.followUpDate).toISOString() : null,
      estimatedValue: Number(data.estimatedValue) || 0,
      notes: data.notes || '',
      createdAt: now,
      updatedAt: now,
    };
    store.leads.unshift(doc);
    writeLocalStore(store);
    return normalizeOut(doc);
  },
  async updateById(id, updates) {
    if (isMongoMode()) {
      if (!isValidObjectIdString(id)) return null;
      return normalizeOut(await Lead.findByIdAndUpdate(id, updates, { new: true, runValidators: true }));
    }
    const store = readLocalStore();
    const idx = store.leads.findIndex((l) => String(l._id) === String(id));
    if (idx === -1) return null;
    const next = { ...store.leads[idx], ...updates, updatedAt: new Date().toISOString() };
    if (next.followUpDate instanceof Date) {
      next.followUpDate = next.followUpDate.toISOString();
    }
    store.leads[idx] = next;
    writeLocalStore(store);
    return normalizeOut(next);
  },
  async deleteById(id) {
    if (isMongoMode()) {
      if (!isValidObjectIdString(id)) return null;
      const removed = await Lead.findByIdAndDelete(id);
      if (removed) {
        await Note.deleteMany({ leadId: removed._id });
        await FollowUp.deleteMany({ leadId: removed._id });
      }
      return normalizeOut(removed);
    }
    const store = readLocalStore();
    const idx = store.leads.findIndex((l) => String(l._id) === String(id));
    if (idx === -1) return null;
    const [removed] = store.leads.splice(idx, 1);
    store.notes = store.notes.filter((n) => String(n.leadId) !== String(id));
    store.followups = store.followups.filter((f) => String(f.leadId) !== String(id));
    writeLocalStore(store);
    return normalizeOut(removed);
  },
};

// --- NOTE REPOSITORY ---
export const noteRepo = {
  async findByLeadId(leadId) {
    if (isMongoMode()) {
      if (!isValidObjectIdString(leadId)) return [];
      const docs = await Note.find({ leadId }).sort({ createdAt: -1 });
      return docs.map(normalizeOut);
    }
    return readLocalStore()
      .notes.filter((n) => String(n.leadId) === String(leadId))
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(normalizeOut);
  },
  async findRecent(limit = 8) {
    if (isMongoMode()) {
      const docs = await Note.find().sort({ createdAt: -1 }).limit(limit);
      return docs.map(normalizeOut);
    }
    return readLocalStore()
      .notes.slice()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, limit)
      .map(normalizeOut);
  },
  async create(data) {
    if (isMongoMode()) return normalizeOut(await Note.create(data));
    const store = readLocalStore();
    const now = new Date().toISOString();
    const doc = {
      _id: genId(),
      leadId: String(data.leadId),
      content: data.content,
      authorName: data.authorName || 'Store Admin',
      createdAt: now,
      updatedAt: now,
    };
    store.notes.unshift(doc);
    writeLocalStore(store);
    return normalizeOut(doc);
  },
  async updateById(id, updates) {
    if (isMongoMode()) {
      if (!isValidObjectIdString(id)) return null;
      return normalizeOut(await Note.findByIdAndUpdate(id, updates, { new: true, runValidators: true }));
    }
    const store = readLocalStore();
    const idx = store.notes.findIndex((n) => String(n._id) === String(id));
    if (idx === -1) return null;
    store.notes[idx] = { ...store.notes[idx], ...updates, updatedAt: new Date().toISOString() };
    writeLocalStore(store);
    return normalizeOut(store.notes[idx]);
  },
  async deleteById(id) {
    if (isMongoMode()) {
      if (!isValidObjectIdString(id)) return null;
      return normalizeOut(await Note.findByIdAndDelete(id));
    }
    const store = readLocalStore();
    const idx = store.notes.findIndex((n) => String(n._id) === String(id));
    if (idx === -1) return null;
    const [removed] = store.notes.splice(idx, 1);
    writeLocalStore(store);
    return normalizeOut(removed);
  },
};

// --- FOLLOW-UP REPOSITORY ---
export const followUpRepo = {
  async findAll() {
    if (isMongoMode()) {
      const docs = await FollowUp.find().sort({ completed: 1, dueDate: 1 });
      return docs.map(normalizeOut);
    }
    return readLocalStore()
      .followups.slice()
      .sort((a, b) => {
        if (Boolean(a.completed) !== Boolean(b.completed)) return a.completed ? 1 : -1;
        return new Date(a.dueDate) - new Date(b.dueDate);
      })
      .map(normalizeOut);
  },
  async findByLeadId(leadId) {
    if (isMongoMode()) {
      if (!isValidObjectIdString(leadId)) return [];
      const docs = await FollowUp.find({ leadId }).sort({ dueDate: 1 });
      return docs.map(normalizeOut);
    }
    return readLocalStore()
      .followups.filter((f) => String(f.leadId) === String(leadId))
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .map(normalizeOut);
  },
  async findById(id) {
    if (isMongoMode()) {
      if (!isValidObjectIdString(id)) return null;
      return normalizeOut(await FollowUp.findById(id));
    }
    return normalizeOut(readLocalStore().followups.find((f) => String(f._id) === String(id)) || null);
  },
  async create(data) {
    if (isMongoMode()) return normalizeOut(await FollowUp.create(data));
    const store = readLocalStore();
    const now = new Date().toISOString();
    const doc = {
      _id: genId(),
      leadId: String(data.leadId),
      title: data.title,
      dueDate: new Date(data.dueDate).toISOString(),
      notes: data.notes || '',
      completed: Boolean(data.completed),
      completedAt: data.completed ? now : null,
      createdAt: now,
      updatedAt: now,
    };
    store.followups.push(doc);
    writeLocalStore(store);
    return normalizeOut(doc);
  },
  async updateById(id, updates) {
    if (isMongoMode()) {
      if (!isValidObjectIdString(id)) return null;
      return normalizeOut(await FollowUp.findByIdAndUpdate(id, updates, { new: true, runValidators: true }));
    }
    const store = readLocalStore();
    const idx = store.followups.findIndex((f) => String(f._id) === String(id));
    if (idx === -1) return null;
    const next = { ...store.followups[idx], ...updates, updatedAt: new Date().toISOString() };
    if (next.dueDate instanceof Date) next.dueDate = next.dueDate.toISOString();
    if (next.completedAt instanceof Date) next.completedAt = next.completedAt.toISOString();
    store.followups[idx] = next;
    writeLocalStore(store);
    return normalizeOut(next);
  },
  async deleteById(id) {
    if (isMongoMode()) {
      if (!isValidObjectIdString(id)) return null;
      return normalizeOut(await FollowUp.findByIdAndDelete(id));
    }
    const store = readLocalStore();
    const idx = store.followups.findIndex((f) => String(f._id) === String(id));
    if (idx === -1) return null;
    const [removed] = store.followups.splice(idx, 1);
    writeLocalStore(store);
    return normalizeOut(removed);
  },
};

// --- PRODUCT REPOSITORY ---
export const productRepo = {
  async findAll() {
    if (isMongoMode()) {
      const docs = await Product.find().sort({ category: 1, name: 1 });
      return docs.map(normalizeOut);
    }
    return readLocalStore()
      .products.slice()
      .sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name))
      .map(normalizeOut);
  },
  async findById(id) {
    if (isMongoMode()) {
      if (!isValidObjectIdString(id)) return null;
      return normalizeOut(await Product.findById(id));
    }
    return normalizeOut(readLocalStore().products.find((p) => String(p._id) === String(id)) || null);
  },
  async create(data) {
    if (isMongoMode()) return normalizeOut(await Product.create(data));
    const store = readLocalStore();
    const now = new Date().toISOString();
    const doc = {
      _id: genId(),
      name: data.name,
      brand: data.brand,
      category: data.category || 'Smartphones',
      price: Number(data.price) || 0,
      stock: Number(data.stock) || 0,
      description: data.description || '',
      inStock: data.inStock !== undefined ? Boolean(data.inStock) : (Number(data.stock) || 0) > 0,
      createdAt: now,
      updatedAt: now,
    };
    store.products.push(doc);
    writeLocalStore(store);
    return normalizeOut(doc);
  },
  async updateById(id, updates) {
    if (isMongoMode()) {
      if (!isValidObjectIdString(id)) return null;
      return normalizeOut(await Product.findByIdAndUpdate(id, updates, { new: true, runValidators: true }));
    }
    const store = readLocalStore();
    const idx = store.products.findIndex((p) => String(p._id) === String(id));
    if (idx === -1) return null;
    store.products[idx] = { ...store.products[idx], ...updates, updatedAt: new Date().toISOString() };
    writeLocalStore(store);
    return normalizeOut(store.products[idx]);
  },
  async deleteById(id) {
    if (isMongoMode()) {
      if (!isValidObjectIdString(id)) return null;
      return normalizeOut(await Product.findByIdAndDelete(id));
    }
    const store = readLocalStore();
    const idx = store.products.findIndex((p) => String(p._id) === String(id));
    if (idx === -1) return null;
    const [removed] = store.products.splice(idx, 1);
    writeLocalStore(store);
    return normalizeOut(removed);
  },
};
