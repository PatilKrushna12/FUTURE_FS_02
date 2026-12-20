import { followUpRepo, leadRepo, noteRepo, productRepo } from '../utils/storageAdapter.js';
import { getDbModeLabel } from '../config/db.js';

export async function getDashboardStats(_req, res, next) {
  try {
    const [leads, followUps, recentNotes, products] = await Promise.all([
      leadRepo.findAll(),
      followUpRepo.findAll(),
      noteRepo.findRecent(6),
      productRepo.findAll(),
    ]);

    const totalLeads = leads.length;
    const newLeads = leads.filter((l) => l.status === 'New').length;
    const contactedLeads = leads.filter((l) => l.status === 'Contacted').length;
    const convertedLeads = leads.filter((l) => l.status === 'Converted').length;

    const uniqueEmails = new Set(leads.map((l) => (l.email || '').toLowerCase()).filter(Boolean));
    const totalCustomers = uniqueEmails.size;
    const conversionRate = totalLeads > 0 ? Number(((convertedLeads / totalLeads) * 100).toFixed(1)) : 0;

    const convertedRevenue = leads
      .filter((l) => l.status === 'Converted')
      .reduce((sum, l) => sum + (Number(l.estimatedValue) || 0), 0);

    const pipelineValue = leads
      .filter((l) => l.status !== 'Converted')
      .reduce((sum, l) => sum + (Number(l.estimatedValue) || 0), 0);

    const leadMap = new Map(leads.map((l) => [l.id, l]));
    const now = Date.now();

    const upcomingFollowUps = followUps
      .filter((f) => !f.completed)
      .slice(0, 6)
      .map((f) => {
        const lead = leadMap.get(String(f.leadId));
        return {
          ...f,
          leadName: lead?.name || 'Customer',
          leadProduct: lead?.product || '',
          overdue: new Date(f.dueDate).getTime() < now,
        };
      });

    const overdueCount = followUps.filter(
      (f) => !f.completed && new Date(f.dueDate).getTime() < now
    ).length;

    const recentActivity = [
      ...leads.slice(0, 4).map((l) => ({
        type: 'lead',
        title: `New enquiry from ${l.name}`,
        detail: `${l.product} · ${l.source}`,
        timestamp: l.createdAt,
      })),
      ...recentNotes.slice(0, 4).map((n) => {
        const lead = leadMap.get(String(n.leadId));
        return {
          type: 'note',
          title: `Note logged for ${lead?.name || 'customer'}`,
          detail: n.content.slice(0, 90),
          timestamp: n.createdAt,
        };
      }),
    ]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 6);

    return res.json({
      stats: {
        totalLeads,
        newLeads,
        contactedLeads,
        convertedLeads,
        totalCustomers,
        conversionRate,
        convertedRevenue,
        pipelineValue,
        overdueFollowUps: overdueCount,
        totalProducts: products.length,
      },
      recentLeads: leads.slice(0, 6),
      upcomingFollowUps,
      recentActivity,
      dbMode: getDbModeLabel(),
    });
  } catch (err) {
    return next(err);
  }
}

export async function getDashboardAnalytics(_req, res, next) {
  try {
    const leads = await leadRepo.findAll();

    // Build last 6 months timeline labels
    const months = [];
    const now = new Date();
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
      months.push({ key, label, total: 0, converted: 0, revenue: 0 });
    }
    const monthMap = new Map(months.map((m) => [m.key, m]));

    const productCounts = new Map();
    const sourceCounts = new Map();
    const statusCounts = { New: 0, Contacted: 0, Converted: 0 };

    for (const lead of leads) {
      if (statusCounts[lead.status] !== undefined) {
        statusCounts[lead.status] += 1;
      }

      const d = new Date(lead.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const bucket = monthMap.get(key);
      if (bucket) {
        bucket.total += 1;
        if (lead.status === 'Converted') {
          bucket.converted += 1;
          bucket.revenue += Number(lead.estimatedValue) || 0;
        }
      }

      const productKey = lead.product || 'Unspecified';
      productCounts.set(productKey, (productCounts.get(productKey) || 0) + 1);

      const sourceKey = lead.source || 'Other';
      sourceCounts.set(sourceKey, (sourceCounts.get(sourceKey) || 0) + 1);
    }

    const byProduct = Array.from(productCounts.entries())
      .map(([product, count]) => ({ product, count }))
      .sort((a, b) => b.count - a.count);

    const bySource = Array.from(sourceCounts.entries())
      .map(([source, count]) => ({ source, count }))
      .sort((a, b) => b.count - a.count);

    return res.json({
      monthly: months,
      byProduct,
      bySource,
      byStatus: statusCounts,
      totalLeads: leads.length,
    });
  } catch (err) {
    return next(err);
  }
}
