const { parseShopeeUrl, resolveProduct, affiliateLink } = require('../lib/shopee');

module.exports = async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (req.method !== 'GET') {
        res.setHeader('Allow', 'GET');
        return res.status(405).send('Method not allowed');
    }
    try {
        parseShopeeUrl(req.query.url);
    } catch {
        return res.status(400).send('Link Shopee không hợp lệ.');
    }
    try {
        const landing = await resolveProduct(req.query.url);
        res.setHeader('Location', affiliateLink(landing));
        return res.status(302).end();
    } catch {
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        return res.status(502).send(`<!doctype html><html lang="vi"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Chưa mở được sản phẩm</title>
<body style="font-family:system-ui;max-width:520px;margin:64px auto;padding:24px">
<h1>Chưa mở được sản phẩm</h1>
<p>Link có thể đã hết hạn hoặc Shopee đang chặn việc lấy địa chỉ sản phẩm.</p>
<p>Hãy quay lại ghi chú và thử dùng link sản phẩm đầy đủ từ shopee.vn.</p>
<p>Bạn có thể đóng tab này để trở lại ghi chú.</p></body></html>`);
    }
};
