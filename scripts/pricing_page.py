"""Keep the original pricing layout and compute GST totals on rebuild."""
from pathlib import Path
import re


def render_pricing(root):
    page = root / 'pricing.html'
    html = page.read_text(encoding='utf-8')
    body = (root / 'scripts/pricing.template').read_text(encoding='utf-8')

    def gst_price(match):
        price = int(match[1].replace(',', ''))
        return match[0] + f'<p class="pack-gst">+ 18% GST · Total ₹{price * 118 / 100:,.2f}</p>'

    body = re.sub(r'<div class="pack-price">₹([0-9,]+)</div>', gst_price, body)
    updated, count = re.subn(r'<main\b[^>]*>.*?</main>', lambda _: '<main id="main-content">' + body + '</main>', html, flags=re.S)
    if count != 1:
        raise ValueError('Expected one pricing page main element')
    if updated != html:
        page.write_text(updated, encoding='utf-8')


if __name__ == '__main__':
    render_pricing(Path(__file__).resolve().parents[1])
