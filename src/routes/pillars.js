import { Router } from 'express';

const router = Router();
const allowed = new Set(['name', 'description', 'emoji', 'color', 'sort_order']);

function cleanPayload(body, partial = false) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  const value = {};
  for (const key of allowed) if (Object.hasOwn(body, key)) value[key] = body[key];
  if (!partial && (!value.name || typeof value.name !== 'string')) return null;
  if (value.name !== undefined) {
    value.name = value.name.trim();
    if (!value.name || value.name.length > 80) return null;
  }
  if (value.description !== undefined && (typeof value.description !== 'string' || value.description.length > 500)) return null;
  if (value.emoji !== undefined && (typeof value.emoji !== 'string' || value.emoji.length > 16)) return null;
  if (value.color !== undefined && (typeof value.color !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(value.color))) return null;
  if (value.sort_order !== undefined && !Number.isInteger(value.sort_order)) return null;
  return value;
}

router.get('/', async (req, res) => {
  const { data, error } = await req.supabase.from('pillars').select('*').order('sort_order').order('created_at');
  if (error) return res.status(500).json({ error: 'Could not load your pillars.' });
  return res.json({ pillars: data });
});

router.post('/', async (req, res) => {
  const values = cleanPayload(req.body);
  if (!values) return res.status(400).json({ error: 'Please provide a pillar name and valid details.' });
  const { data, error } = await req.supabase.from('pillars').insert({ ...values, user_id: req.user.id }).select().single();
  if (error) {
    if (error.code === '23505') return res.status(409).json({ error: 'You already have a pillar with that name.' });
    return res.status(500).json({ error: 'Could not save this pillar.' });
  }
  return res.status(201).json({ pillar: data });
});

router.patch('/:id', async (req, res) => {
  const values = cleanPayload(req.body, true);
  if (!values || !Object.keys(values).length) return res.status(400).json({ error: 'Please provide valid pillar details.' });
  const { data, error } = await req.supabase.from('pillars').update(values).eq('id', req.params.id).select().maybeSingle();
  if (error) {
    if (error.code === '23505') return res.status(409).json({ error: 'You already have a pillar with that name.' });
    return res.status(500).json({ error: 'Could not update this pillar.' });
  }
  if (!data) return res.status(404).json({ error: 'Pillar not found.' });
  return res.json({ pillar: data });
});

router.delete('/:id', async (req, res) => {
  const { data, error } = await req.supabase.from('pillars').delete().eq('id', req.params.id).select('id').maybeSingle();
  if (error) return res.status(500).json({ error: 'Could not delete this pillar.' });
  if (!data) return res.status(404).json({ error: 'Pillar not found.' });
  return res.status(204).end();
});

export default router;
