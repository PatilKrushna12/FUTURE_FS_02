import { LEAD_SOURCES, LEAD_STATUSES } from '../models/Lead.js';
import { followUpRepo, leadRepo, noteRepo, productRepo } from '../utils/storageAdapter.js';
import {
  escapeCsvCell,
  sanitizeDate,
  sanitizeEmail,
  sanitizeNumber,
  sanitizePhone,
  sanitizeString,
} from '../utils/security.js';

function cleanSortOrder(sort) {
  switch (sort) {
    case 'oldest':
      return (a, b) => new Date(a.createdAt) - new Date(b.createdAt);
    case 'name':
      return (a, b) => a.name.localeCompare(b.name);
    case 'followup':
      return (a, b) => {
        const da = a.followUpDate ? new Date(a.followUpDate).getTime() : Infinity;
        const db = b.followUpDate ? new Date(b.followUpDate).getTime() : Infinity;
        return da - db;
      };
    case 'newest':
    default:
      return (a, b) => new Date(b.createdAt) - new Date(a.createdAt);
  }
}

export async function listLeads(req, res, next) {
  try {
    const search = sanitizeString(req.query.search, 100).toLowerCase();
    const status = sanitizeString(req.query.status, 40);
    const source = sanitizeString(req.query.source, 60);
    const product = sanitizeString(req.query.product, 120);
    const sort = sanitizeString(req.query.sort, 20) || 'newest';
    const page = Math.max(1, parseInt(String(req.query.page || '1'), 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(String(req.query.limit || '10'), 10) || 10));

    let leads = await leadRepo.findAll();

    if (search) {
      leads = leads.filter(
        (l) =>
          (l.name || '').toLowerCase().includes(search) ||
          (l.email || '').toLowerCase().includes(search) ||
          (l.phone || '').toLowerCase().includes(search) ||
          (l.product || '').toLowerCase().includes(search)
      );
    }
    if (status && status !== 'All' && LEAD_STATUSES.includes(status)) {
      leads = leads.filter((l) => l.status === status);
    }
    if (source && source !== 'All' && LEAD_SOURCES.includes(source)) {
      leads = leads.filter((l) => l.source === source);
    }
    if (product && product !== 'All') {
      leads = leads.filter((l) => l.product === product);
    }

    leads.sort(cleanSortOrder(sort));

    const total = leads.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const start = (safePage - 1) * limit;
    const items = leads.slice(start, start + limit);

    return res.json({
      leads: items,
      pagination: {
        total,
        page: safePage,
        limit,
        totalPages,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getLeadById(req, res, next) {
  try {
    const id = sanitizeString(req.params.id, 40);
    const lead = await leadRepo.findById(id);
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found.' });
    }
    const [notes, followUps] = await Promise.all([
      noteRepo.findByLeadId(lead.id),
      followUpRepo.findByLeadId(lead.id),
    ]);
    return res.json({ lead, notes, followUps });
  } catch (err) {
    return next(err);
  }
}

export async function createLead(req, res, next) {
  try {
    const name = sanitizeString(req.body?.name, 120);
    const email = sanitizeEmail(req.body?.email);
    const phone = sanitizePhone(req.body?.phone);
    const product = sanitizeString(req.body?.product, 120);
    const source = LEAD_SOURCES.includes(req.body?.source) ? req.body.source : 'Walk-in Customer';
    const status = LEAD_STATUSES.includes(req.body?.status) ? req.body.status : 'New';
    const followUpDate = sanitizeDate(req.body?.followUpDate);
    const notes = sanitizeString(req.body?.notes, 2000);

    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'Please provide the customer full name.' });
    }
    if (!email) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }
    if (!phone) {
      return res.status(400).json({ error: 'Please provide a valid mobile number (7–15 digits).' });
    }
    if (!product) {
      return res.status(400).json({ error: 'Please select a product of interest.' });
    }

    let estimatedValue = sanitizeNumber(req.body?.estimatedValue, 0, 0);
    if (!estimatedValue) {
      const products = await productRepo.findAll();
      const matched = products.find((p) => p.name.toLowerCase() === product.toLowerCase());
      if (matched) estimatedValue = Number(matched.price) || 0;
    }

    const lead = await leadRepo.create({
      name,
      email,
      phone,
      product,
      source,
      status,
      followUpDate,
      estimatedValue,
      notes,
    });

    if (followUpDate) {
      await followUpRepo.create({
        leadId: lead.id,
        title: `Follow up with ${name}`,
        dueDate: followUpDate,
        notes: notes ? notes.slice(0, 200) : `Follow up regarding ${product}`,
        completed: false,
      });
    }

    if (notes) {
      await noteRepo.create({
        leadId: lead.id,
        content: notes,
        authorName: req.admin?.name || 'Store Admin',
      });
    }

    return res.status(201).json({ message: 'Lead added successfully.', lead });
  } catch (err) {
    return next(err);
  }
}

export async function updateLead(req, res, next) {
  try {
    const id = sanitizeString(req.params.id, 40);
    const existing = await leadRepo.findById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Lead not found.' });
    }

    const name = req.body?.name !== undefined ? sanitizeString(req.body.name, 120) : existing.name;
    const email = req.body?.email !== undefined ? sanitizeEmail(req.body.email) : existing.email;
    const phone = req.body?.phone !== undefined ? sanitizePhone(req.body.phone) : existing.phone;
    const product = req.body?.product !== undefined ? sanitizeString(req.body.product, 120) : existing.product;
    const source = LEAD_SOURCES.includes(req.body?.source) ? req.body.source : existing.source;
    const status = LEAD_STATUSES.includes(req.body?.status) ? req.body.status : existing.status;
    const followUpDate =
      req.body?.followUpDate !== undefined ? sanitizeDate(req.body.followUpDate) : existing.followUpDate;
    const estimatedValue =
      req.body?.estimatedValue !== undefined
        ? sanitizeNumber(req.body.estimatedValue, existing.estimatedValue, 0)
        : existing.estimatedValue;
    const notes = req.body?.notes !== undefined ? sanitizeString(req.body.notes, 2000) : existing.notes;

    if (!name || name.length < 2) return res.status(400).json({ error: 'Customer name is required.' });
    if (!email) return res.status(400).json({ error: 'Please provide a valid email address.' });
    if (!phone) return res.status(400).json({ error: 'Please provide a valid mobile number.' });
    if (!product) return res.status(400).json({ error: 'Please select a product.' });

    const lead = await leadRepo.updateById(id, {
      name,
      email,
      phone,
      product,
      source,
      status,
      followUpDate,
      estimatedValue,
      notes,
    });

    return res.json({ message: 'Lead updated successfully.', lead });
  } catch (err) {
    return next(err);
  }
}

export async function updateLeadStatus(req, res, next) {
  try {
    const id = sanitizeString(req.params.id, 40);
    const status = sanitizeString(req.body?.status, 40);
    if (!LEAD_STATUSES.includes(status)) {
      return res.status(400).json({ error: `Status must be one of: ${LEAD_STATUSES.join(', ')}.` });
    }
    const lead = await leadRepo.updateById(id, { status });
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found.' });
    }
    return res.json({ message: `Lead marked as ${status}.`, lead });
  } catch (err) {
    return next(err);
  }
}

export async function deleteLead(req, res, next) {
  try {
    const id = sanitizeString(req.params.id, 40);
    const removed = await leadRepo.deleteById(id);
    if (!removed) {
      return res.status(404).json({ error: 'Lead not found.' });
    }
    return res.json({ message: 'Lead deleted successfully.' });
  } catch (err) {
    return next(err);
  }
}

export async function getLeadNotes(req, res, next) {
  try {
    const id = sanitizeString(req.params.id, 40);
    const lead = await leadRepo.findById(id);
    if (!lead) return res.status(404).json({ error: 'Lead not found.' });
    const notes = await noteRepo.findByLeadId(id);
    return res.json({ notes });
  } catch (err) {
    return next(err);
  }
}

export async function addLeadNote(req, res, next) {
  try {
    const id = sanitizeString(req.params.id, 40);
    const lead = await leadRepo.findById(id);
    if (!lead) return res.status(404).json({ error: 'Lead not found.' });

    const content = sanitizeString(req.body?.content, 2000);
    if (!content) return res.status(400).json({ error: 'Note content cannot be empty.' });

    const note = await noteRepo.create({
      leadId: lead.id,
      content,
      authorName: req.admin?.name || 'Store Admin',
    });

    return res.status(201).json({ message: 'Note added.', note });
  } catch (err) {
    return next(err);
  }
}

export async function updateLeadNote(req, res, next) {
  try {
    const leadId = sanitizeString(req.params.id, 40);
    const noteId = sanitizeString(req.params.noteId, 40);
    const content = sanitizeString(req.body?.content, 2000);
    if (!content) return res.status(400).json({ error: 'Note content cannot be empty.' });

    const leadNotes = await noteRepo.findByLeadId(leadId);
    if (!leadNotes.some((n) => n.id === noteId)) {
      return res.status(404).json({ error: 'Note not found for this lead.' });
    }

    const note = await noteRepo.updateById(noteId, { content });
    return res.json({ message: 'Note updated.', note });
  } catch (err) {
    return next(err);
  }
}

export async function deleteLeadNote(req, res, next) {
  try {
    const leadId = sanitizeString(req.params.id, 40);
    const noteId = sanitizeString(req.params.noteId, 40);
    const leadNotes = await noteRepo.findByLeadId(leadId);
    if (!leadNotes.some((n) => n.id === noteId)) {
      return res.status(404).json({ error: 'Note not found for this lead.' });
    }
    await noteRepo.deleteById(noteId);
    return res.json({ message: 'Note deleted.' });
  } catch (err) {
    return next(err);
  }
}

export async function exportLeadsCsv(_req, res, next) {
  try {
    const leads = await leadRepo.findAll();
    const header = [
      'Customer Name',
      'Email',
      'Phone',
      'Product',
      'Source',
      'Status',
      'Estimated Value',
      'Follow-up Date',
      'Notes',
      'Created Date',
    ];
    const rows = leads.map((l) =>
      [
        l.name,
        l.email,
        l.phone,
        l.product,
        l.source,
        l.status,
        l.estimatedValue || 0,
        l.followUpDate ? new Date(l.followUpDate).toISOString().split('T')[0] : '',
        l.notes || '',
        l.createdAt ? new Date(l.createdAt).toISOString().split('T')[0] : '',
      ]
        .map(escapeCsvCell)
        .join(',')
    );

    const csv = [header.join(','), ...rows].join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="mobilestore-crm-leads.csv"');
    return res.send(csv);
  } catch (err) {
    return next(err);
  }
}
