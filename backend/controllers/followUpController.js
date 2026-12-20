import { followUpRepo, leadRepo } from '../utils/storageAdapter.js';
import { sanitizeDate, sanitizeString } from '../utils/security.js';

export async function listFollowUps(_req, res, next) {
  try {
    const [followUps, leads] = await Promise.all([followUpRepo.findAll(), leadRepo.findAll()]);
    const leadMap = new Map(leads.map((l) => [l.id, l]));
    const now = Date.now();

    const enriched = followUps.map((f) => {
      const lead = leadMap.get(String(f.leadId));
      const dueTs = new Date(f.dueDate).getTime();
      const overdue = !f.completed && dueTs < now;
      return {
        ...f,
        leadName: lead?.name || 'Unknown Customer',
        leadPhone: lead?.phone || '',
        leadProduct: lead?.product || '',
        leadStatus: lead?.status || '',
        overdue,
      };
    });

    return res.json({ followUps: enriched });
  } catch (err) {
    return next(err);
  }
}

export async function createFollowUp(req, res, next) {
  try {
    const leadId = sanitizeString(req.body?.leadId, 40);
    const title = sanitizeString(req.body?.title, 160);
    const dueDate = sanitizeDate(req.body?.dueDate);
    const notes = sanitizeString(req.body?.notes, 1000);

    if (!leadId) return res.status(400).json({ error: 'Lead reference is required.' });
    const lead = await leadRepo.findById(leadId);
    if (!lead) return res.status(404).json({ error: 'Lead not found.' });
    if (!title) return res.status(400).json({ error: 'Follow-up title is required.' });
    if (!dueDate) return res.status(400).json({ error: 'Please select a valid follow-up date.' });

    const followUp = await followUpRepo.create({
      leadId: lead.id,
      title,
      dueDate,
      notes,
      completed: false,
    });

    await leadRepo.updateById(lead.id, { followUpDate: dueDate });

    return res.status(201).json({ message: 'Follow-up scheduled.', followUp });
  } catch (err) {
    return next(err);
  }
}

export async function updateFollowUp(req, res, next) {
  try {
    const id = sanitizeString(req.params.id, 40);
    const existing = await followUpRepo.findById(id);
    if (!existing) return res.status(404).json({ error: 'Follow-up not found.' });

    const updates = {};
    if (req.body?.title !== undefined) {
      const title = sanitizeString(req.body.title, 160);
      if (!title) return res.status(400).json({ error: 'Title cannot be empty.' });
      updates.title = title;
    }
    if (req.body?.dueDate !== undefined) {
      const dueDate = sanitizeDate(req.body.dueDate);
      if (!dueDate) return res.status(400).json({ error: 'Invalid date.' });
      updates.dueDate = dueDate;
    }
    if (req.body?.notes !== undefined) {
      updates.notes = sanitizeString(req.body.notes, 1000);
    }
    if (req.body?.completed !== undefined) {
      const completed = Boolean(req.body.completed);
      updates.completed = completed;
      updates.completedAt = completed ? new Date() : null;
    }

    const followUp = await followUpRepo.updateById(id, updates);
    return res.json({ message: 'Follow-up updated.', followUp });
  } catch (err) {
    return next(err);
  }
}

export async function deleteFollowUp(req, res, next) {
  try {
    const id = sanitizeString(req.params.id, 40);
    const removed = await followUpRepo.deleteById(id);
    if (!removed) return res.status(404).json({ error: 'Follow-up not found.' });
    return res.json({ message: 'Follow-up deleted.' });
  } catch (err) {
    return next(err);
  }
}
