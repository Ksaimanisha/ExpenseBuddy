import sys
import re

def clean_amount_str(s):
    c = re.sub(r'[₹Rs\.INR\s,]+', '', s, flags=re.IGNORECASE)
    if '.' in s:
        parts = s.split('.')
        if len(parts) >= 2:
            p1 = re.sub(r'[\D\s]+', '', "".join(parts[:-1]))
            p2 = re.sub(r'[\D\s]+', '', parts[-1])
            return f"{p1}.{p2}"
    return c

def _extract_receipt_data(raw_text: str) -> dict:
    extracted = {"merchant": None, "amount": None}
    orig_lines = [l.strip() for l in raw_text.strip().split("\n") if l.strip()]
    MERCHANT_BLACKLIST = ["WELCOME", "TAX INVOICE", "CASH MEMO", "RETAIL INVOICE", "GST", "TOTAL", "AMOUNT"]

    # Merchant
    for line in orig_lines:
        clean = re.sub(r'[-=_*#]+', '', line).strip()
        if len(clean) < 3 or re.match(r'^[\d\s.,:;+/()-]+$', clean): continue
        is_bl = False
        for kw in MERCHANT_BLACKLIST:
            if re.search(rf'\b{re.escape(kw)}\b', clean.upper()):
                if len(clean) < len(kw) + 5: is_bl = True; break
        if is_bl: continue
        extracted["merchant"] = clean; break

    # Amount
    total_amount = None
    enumerated = list(enumerate(orig_lines))
    for i, line in reversed(enumerated):
        line_lower = line.lower()
        is_priority = any(k in line_lower for k in ["grand total", "total amount", "total inr"])
        if "total" in line_lower:
            numbers = re.findall(r'(\d[\d\s,.]*\d)', line)
            if not numbers and i + 1 < len(orig_lines):
                numbers = re.findall(r'(\d[\d\s,.]*\d)', orig_lines[i+1])
            if numbers:
                try:
                    raw_val_str = clean_amount_str(numbers[-1])
                    raw_val = float(raw_val_str)
                    if raw_val_str.startswith("2"):
                        d_before = len(raw_val_str.split(".")[0]) if "." in raw_val_str else len(raw_val_str)
                        if d_before >= 5:
                            has_s = bool(re.search(r'[₹Rs]', line, re.I))
                            total_amount = raw_val if has_s else float(raw_val_str[1:])
                        else: total_amount = raw_val
                    else: total_amount = raw_val
                except: pass
            if is_priority and total_amount: break
    extracted["amount"] = total_amount
    return extracted

tests = [
    {"name": "Spaced Amount", "text": "Total . . . 2 4 5 0 . 0 0", "expected": {"amount": 2450.0}},
    {"name": "Next Line", "text": "GRAND TOTAL\n2,500.50", "expected": {"amount": 2500.5}},
    {"name": "Store case", "text": "WELCOME\nSome Great Store\nTOTAL 500", "expected": {"merchant": "Some Great Store", "amount": 500.0}},
    {"name": "Rupee Confusion", "text": "TOTAL 21450.00", "expected": {"amount": 1450.0}},
    {"name": "Precision", "text": "TOTAL 1846 . 04", "expected": {"amount": 1846.04}}
]

print("🚀 Final Verification (V3.3)...")
passed = 0
for t in tests:
    res = _extract_receipt_data(t["text"])
    if all(res[k] == t["expected"][k] for k in t["expected"]):
        print(f"✅ PASSED: {t['name']}")
        passed += 1
    else:
        print(f"❌ FAILED: {t['name']} - Got {res}")

print(f"\n📊 Result: {passed}/{len(tests)} tests passed.")
sys.exit(0 if passed == len(tests) else 1)
