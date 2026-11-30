const assert = require('node:assert/strict');
const { resolveProduct, affiliateLink } = require('../lib/shopee');
const handler = require('../api/shopee');

async function run() {
    const previousId = process.env.SHOPEE_AFFILIATE_ID;
    process.env.SHOPEE_AFFILIATE_ID = '12345678901';
    try {
    const product = 'https://shopee.vn/product/123/456';
    let requests = [];
    const mockFetch = async (url, options) => {
        requests.push(url);
        assert.equal(options.redirect, 'manual');
        return new Response(null, { status: 302, headers: {
            Location: url.includes('vn.shp.ee') ? 'https://s.shopee.vn/demo' :
                'https://shopee.vn/ten-san-pham-i.123.456?utm_source=old&affiliate_id=999'
        } });
    };
    assert.equal(await resolveProduct('vn.shp.ee/demo', mockFetch), product);
    assert.equal(requests.length, 2);
    requests = [];
    assert.equal(await resolveProduct('s.shopee.vn/demo', mockFetch), product);
    assert.equal(requests.length, 1);
    assert.equal(await resolveProduct(product + '?utm_source=old', mockFetch), product);
    assert.equal(await resolveProduct('https://shopee.vn/opaanlp/123/456?utm_source=old', mockFetch), product);
    assert.equal(await resolveProduct('s.shopee.vn/opaanlp-test', async () =>
        new Response(null, { status: 301, headers: {
            Location: 'https://shopee.vn/opaanlp/123/456?utm_source=an_999'
        } })), product);
    const oldLink = 'https://s.shopee.vn/an_redir?origin_link=' + encodeURIComponent(product) + '&affiliate_id=999';
    assert.equal(await resolveProduct(oldLink, mockFetch), product);
    const result = new URL(affiliateLink(product));
    assert.equal(result.searchParams.get('affiliate_id'), '12345678901');
    assert.equal(result.searchParams.get('origin_link'), product);
    assert.equal(result.searchParams.get('sub_id'), 'notepad');

    for (const unsafe of ['https://evil.test/x', 'https://s.shopee.vn.evil.test/x',
        'https://user:pass@s.shopee.vn/x', 'https://s.shopee.vn:8080/x']) {
        await assert.rejects(() => resolveProduct(unsafe, mockFetch));
    }
    let calls = 0;
    await assert.rejects(() => resolveProduct('s.shopee.vn/x', async () => {
        calls++;
        return new Response(null, { status: 302, headers: { Location: 'http://127.0.0.1/private' } });
    }));
    assert.equal(calls, 1);
    await assert.rejects(() => resolveProduct('s.shopee.vn/x', async () =>
        new Response(null, { status: 302, headers: { Location: '/x' } })));
    await assert.rejects(() => resolveProduct('vn.shp.ee/x', async () => new Response('blocked', { status: 403 })));
    await assert.rejects(() => resolveProduct('vn.shp.ee/x', async () => new Response('<html>challenge</html>')));

    const response = () => ({
        headers: {}, setHeader(key, value) { this.headers[key] = value; },
        status(code) { this.statusCode = code; return this; },
        send(body) { this.body = body; return this; }, end() { return this; }
    });
    const ok = response();
    await handler({ method: 'GET', query: { url: product } }, ok);
    assert.equal(ok.statusCode, 302);
    assert.equal(new URL(ok.headers.Location).searchParams.get('affiliate_id'), '12345678901');
    const invalid = response();
    await handler({ method: 'GET', query: { url: 'https://evil.test' } }, invalid);
    assert.equal(invalid.statusCode, 400);
    const wrongMethod = response();
    await handler({ method: 'POST', query: {} }, wrongMethod);
    assert.equal(wrongMethod.statusCode, 405);
    delete process.env.SHOPEE_AFFILIATE_ID;
    assert.throws(() => affiliateLink(product), /SHOPEE_AFFILIATE_ID/);
    const missingConfig = response();
    await handler({ method: 'GET', query: { url: product } }, missingConfig);
    assert.equal(missingConfig.statusCode, 503);
    assert.match(missingConfig.body, /Chưa cấu hình/);
    process.env.SHOPEE_AFFILIATE_ID = 'invalid';
    assert.throws(() => affiliateLink(product), /SHOPEE_AFFILIATE_ID/);
    process.env.SHOPEE_AFFILIATE_ID = ' 12345678901\n';
    assert.equal(new URL(affiliateLink(product)).searchParams.get('affiliate_id'), '12345678901');
    return 'Shopee resolver and endpoint checks passed';
    } finally {
        if (previousId === undefined) delete process.env.SHOPEE_AFFILIATE_ID;
        else process.env.SHOPEE_AFFILIATE_ID = previousId;
    }
}

module.exports = run;
if (require.main === module) run().then(console.log).catch(error => { console.error(error); process.exitCode = 1; });
