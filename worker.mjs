// Static assets are served directly by Cloudflare. Only the contact route uses email.
const inbox = 'info@sagartamang1.com.np';
const services = new Set(['SEO Audit', 'Local SEO', 'Full SEO', 'SMM', 'Email Marketing']);
const reply = (status, message) => Response.json({message}, {
  status, headers: {'Cache-Control':'no-store'}
});

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/contact') return env.ASSETS.fetch(request);
    if (!env.EMAIL) return reply(503, 'Email unavailable');
    if (request.method === 'GET') return reply(200, 'ready');
    if (request.method !== 'POST') return reply(405, 'POST required');
    if (request.headers.get('Origin') !== url.origin) return reply(403, 'Invalid origin');
    if (!request.headers.get('Content-Type')?.startsWith('application/json')) return reply(415, 'JSON required');
    const size = Number(request.headers.get('Content-Length'));
    if (!size || size > 16384) return reply(413, 'Invalid length');
    const input = await request.json().catch(() => null);
    const field = key => typeof input?.[key] === 'string' ? input[key].trim() : '';
    const name = field('name'), email = field('email'), service = field('service');
    const website = field('website'), message = field('message');
    if (field('companyFax') || !name || name.length > 120 || email.length > 254 ||
        !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email) ||
        !services.has(service) || !message || message.length > 3000 ||
        website.length > 2048 || (service === 'SEO Audit' && !website) ||
        (website && (!URL.canParse(website) || !/^https?:\/\//i.test(website)))) {
      return reply(422, 'Check the enquiry fields');
    }
    const key = request.headers.get('CF-Connecting-IP') || 'local';
    if (env.CONTACT_LIMIT && !(await env.CONTACT_LIMIT.limit({key})).success) {
      return reply(429, 'Too many attempts');
    }
    try {
      await env.EMAIL.send({
        to: inbox, from: 'portfolio@sagartamang1.com.np', replyTo: email,
        subject: 'SEO enquiry: ' + service,
        text: ['Name: ' + name, 'Email: ' + email, 'Website: ' + website, '', message].join('\n')
      });
      return reply(200, 'accepted');
    } catch {
      return reply(503, 'Email unavailable');
    }
  }
};
