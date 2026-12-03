const fs = require('fs');
const path = require('path');

const BASE_URL = (process.env.SITE_URL || 'https://rsantosh.com.np').replace(/\/$/, '');
const SITEMAP_PATH = path.join(__dirname, '..', 'public', 'sitemap.xml');

const staticPages = [
    { loc: '/', changefreq: 'daily', priority: '1.0' },
    { loc: '/blog', changefreq: 'daily', priority: '0.9' },
    { loc: '/about', changefreq: 'monthly', priority: '0.8' },
    { loc: '/privacy-policy', changefreq: 'monthly', priority: '0.6' },
    { loc: '/terms-&-conditions', changefreq: 'monthly', priority: '0.6' },
    { loc: '/disclaimer', changefreq: 'monthly', priority: '0.6' },
    { loc: '/contact', changefreq: 'monthly', priority: '0.7' }
];

function escapeXml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

function formatLastMod(value) {
    const date = value instanceof Date && !Number.isNaN(value.getTime())
        ? value
        : new Date();
    return date.toISOString();
}

function addUrl(lines, loc, lastmod, changefreq = 'daily', priority = '0.8') {
    lines.push('  <url>');
    lines.push(`    <loc>${escapeXml(BASE_URL + loc)}</loc>`);
    lines.push(`    <lastmod>${escapeXml(formatLastMod(lastmod))}</lastmod>`);
    lines.push(`    <changefreq>${changefreq}</changefreq>`);
    lines.push(`    <priority>${priority}</priority>`);
    lines.push('  </url>');
}

async function updateSitemap(BlogModel) {
    const blogs = await BlogModel.find({
        content: { $nin: [null, ''] },
        slug: { $nin: [null, ''] }
    }).sort({ Date: -1 }).select('slug Date');

    const lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
    ];

    const now = new Date();
    staticPages.forEach((page) => addUrl(lines, page.loc, now, page.changefreq, page.priority));

    blogs.forEach((blog) => {
        addUrl(lines, `/blog/${encodeURI(blog.slug)}`, blog.Date || now, 'daily', '0.8');
    });

    lines.push('</urlset>', '');

    const tempPath = `${SITEMAP_PATH}.tmp`;
    await fs.promises.writeFile(tempPath, lines.join('\n'), 'utf8');
    await fs.promises.rename(tempPath, SITEMAP_PATH);

    console.log(`✓ Sitemap updated with ${blogs.length} blog posts`);
    return SITEMAP_PATH;
}

module.exports = { updateSitemap };
