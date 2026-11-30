const ALLOWED_HOSTS = new Set(['s.shopee.vn', 'vn.shp.ee', 'shopee.vn', 'www.shopee.vn']);
const REDIRECT_CODES = new Set([301, 302, 303, 307, 308]);

function parseShopeeUrl(value) {
    if (typeof value !== 'string' || value.length > 8192) throw new Error('Link không hợp lệ.');
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    if (!['http:', 'https:'].includes(url.protocol) || !ALLOWED_HOSTS.has(url.hostname) ||
        url.username || url.password || url.port) {
        throw new Error('Chỉ hỗ trợ link sản phẩm Shopee Việt Nam.');
    }
    url.protocol = 'https:';
    return url;
}

function productLanding(url) {
    if (!['shopee.vn', 'www.shopee.vn'].includes(url.hostname)) return null;
    const match = url.pathname.match(/^\/(?:product|opaanlp)\/(\d+)\/(\d+)\/?$/) ||
        url.pathname.match(/-i\.(\d+)\.(\d+)\/?$/);
    // Rebuild the product URL so tracking from the submitted link is not inherited.
    return match ? `https://shopee.vn/product/${match[1]}/${match[2]}` : null;
}

async function resolveProduct(input, fetchImpl = fetch) {
    let url = parseShopeeUrl(input);
    const visited = new Set();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
        for (let hop = 0; hop < 10; hop++) {
            if (visited.has(url.href)) throw new Error('Link chuyển hướng bị lặp.');
            visited.add(url.href);
            const landing = productLanding(url);
            if (landing) return landing;

            if (url.hostname === 's.shopee.vn' && url.pathname === '/an_redir') {
                const origin = url.searchParams.get('origin_link');
                if (!origin) throw new Error('Link thiếu địa chỉ sản phẩm.');
                url = parseShopeeUrl(origin);
                continue;
            }

            // Validate each hop and never automatically follow an arbitrary destination.
            const response = await fetchImpl(url.href, {
                redirect: 'manual', signal: controller.signal,
                headers: { 'User-Agent': 'Mozilla/5.0', Accept: 'text/html' }
            });
            const location = response.headers.get('location');
            if (response.body) await response.body.cancel();
            if (!REDIRECT_CODES.has(response.status) || !location) {
                throw new Error('Không lấy được sản phẩm từ link rút gọn. Hãy thử dán link sản phẩm đầy đủ.');
            }
            url = parseShopeeUrl(new URL(location, url).href);
        }
        throw new Error('Link chuyển hướng quá nhiều lần.');
    } finally {
        clearTimeout(timer);
    }
}

function getAffiliateId() {
    const affiliateId = process.env.SHOPEE_AFFILIATE_ID?.trim();
    if (!affiliateId || !/^\d+$/.test(affiliateId)) {
        throw new Error('Missing or invalid SHOPEE_AFFILIATE_ID configuration.');
    }
    return affiliateId;
}

function affiliateLink(landing) {
    const affiliateId = getAffiliateId();
    const link = new URL('https://s.shopee.vn/an_redir');
    link.searchParams.set('origin_link', landing);
    link.searchParams.set('affiliate_id', affiliateId);
    link.searchParams.set('sub_id', 'notepad');
    return link.href;
}

module.exports = { parseShopeeUrl, resolveProduct, affiliateLink, getAffiliateId };
