// One path for every new lead: qualify, schedule the follow-up, save, alert, copy to Google.
import { create, getSettings } from './db'
import { automate } from './leadScore'
import { notifyLead } from './notify'
import { syncLeads } from './googleSync'
import { SITE_URL } from './format'

export async function intake(lead, extra = {}) {
  const saved = await create('leads', { ...lead, ...automate(lead) })
  getSettings().then(s => notifyLead({ ...saved, ...extra }, s, SITE_URL)).catch(e => console.error('[lead notify]', e.message))
  syncLeads([saved]).catch(e => console.error('[google sync]', e.message))
  return saved
}
