// Retired service: never process form data or send emails.
exports.handler = async () => ({
  statusCode: 410,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': 'https://storevance.com',
    'Cache-Control': 'no-store',
  },
  body: JSON.stringify({ ok: false, message: '無料店舗診断の受付は終了しました。' }),
});
