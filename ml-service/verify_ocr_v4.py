import sys
import os
import re

# Mocking logger
class MockLogger:
    def info(self, msg): pass
    def warning(self, msg): pass
    def error(self, msg): pass

logger = MockLogger()

MERCHANT_BLACKLIST = [
    "WELCOME", "TAX INVOICE", "CASH MEMO", "RETAIL INVOICE", "GST", "PHONE", 
    "ADDRESS", "BILL TO", "SHIP TO", "ORDER ID", "DATE", "TIME", "INVOICE", 
    "RECEIPT", "DUPLICATE", "OFFLINE", "ONLINE", "CUSTOMER", "TENANT",
    "MERCHANT", "STORE", "OUTLET", "STATION", "PUMP", "RESTURANT", "CASHIER",
    "VISIT", "STREET", "ROAD", "CITY", "STATE", "ZIP", "CODE", "TEL", "MOB",
    "TOTAL", "AMOUNT", "SUBTOTAL", "GRAND", "CHANGE", "CASH", "CARD"
]

def clean_amount_str(s):
    """Clean noisy numeric strings like '2 450 . 00' to '2450.00'"""
    # Remove all spaces and currency symbols
    c = re.sub(r'[₹Rs\.INR\s,]+', '', s, flags=re.IGNORECASE)
    # Handle cases where decimal point has spaces around it: '2450 . 00'
    if '.' in s:
        parts = s.split('.')
        if len(parts) >= 2:
            p1 = re.sub(r'[\D\s]+', '', "".join(parts[:-1]))
            p2 = re.sub(r'[\D\s]+', '', parts[-1])
            return f"{p1}.{p2}"
    return c

def _extract_receipt_data(raw_text: str) -> dict:
    extracted = {"merchant": None, "amount": None, "date": None}
    orig_lines = [l.strip() for l in raw_text.strip().split("\n") if l.strip()]

    # Merchant
    for line in orig_lines:
        clean = re.sub(r'[-=_*#]+', '', line).strip()
        if len(clean) < 3 or re.match(r'^[\d\s.,:;+/()-]+$', clean):
            continue
            
        is_blacklisted = False
        upper_clean = clean.upper()
        for keyword in MERCHANT_BLACKLIST:
            if re.search(rf'\b{re.escape(keyword)}\b', upper_clean):
                if len(upper_clean) < len(keyword) + 5:
                    is_blacklisted = True
                    break
        if is_blacklisted: continue
        
        if any(x in clean.upper() for x in ["STREET", "ROAD", "BLVD", "LANE", "FLOOR", "PLOT", "OPP", "NEAR", "DIST"]):
            continue
        extracted["merchant"] = clean
        break

    # Amount
    total_amount = None
    enumerated_lines = list(enumerate(orig_lines))
    for i, line in reversed(enumerated_lines):
        line_lower = line.lower().strip()
        priority_keywords = ["grand total", "total amount", "amount payable", "total due", "net amount", "total inr"]
        is_priority = any(k in line_lower for k in priority_keywords)
        
        if "sub" in line_lower and "total" in line_lower:
            if total_amount is None:
                match = re.search(r'(\d[\d\s,]*\.?\d*)\s*$', line)
                if match:
                    try:
                        total_amount = float(clean_amount_str(match.group(1)))
                    except: pass
            continue
            
        if "total" in line_lower or is_priority:
            numbers = re.findall(r'(\d[\d\s,.]*\d)', line)
            if not numbers and i + 1 < len(orig_lines):
                next_line = orig_lines[i+1]
                numbers = re.findall(r'(\d[\d\s,.]*\d)', next_line)

            if numbers:
                try:
                    raw_val_str = clean_amount_str(numbers[-1])
                    raw_val = float(raw_val_str)
                    if not is_priority and raw_val_str.startswith("2") and len(raw_val_str) >= 5:
                        without_2_str = raw_val_str[1:]
                        if "." in without_2_str:
                            digits_before_dot = len(without_2_str.split(".")[0])
                        else:
                            digits_before_dot = len(without_2_str)
                        if digits_before_dot >= 3:
                            has_rupee_symbol = bool(re.search(r'[₹]', line)) or bool(re.search(r'Rs\.?', line, re.IGNORECASE))
                            total_amount = raw_val if has_rupee_symbol else float(without_2_str)
                        else: total_amount = raw_val
                    else: total_amount = raw_val
                except: pass
            if is_priority and total_amount is not None: break
    
    extracted["amount"] = total_amount
    return extracted

# TEST CASES
tests = [
    {
        "name": "Spaced Amount",
        "text": "Total . . . . . 2 4 5 0 . 0 0",
        "expected": {"amount": 2450.0}
    },
    {
        "name": "Columns (Next Line Amount)",
        "text": "GRAND TOTAL\n2,500.50",
        "expected": {"amount": 2500.5}
    },
    {
        "name": "Noisy Merchant Header (Store case)",
        "text": "WELCOME\nTAX INVOICE\n9876543210\nSome Great Store\n123 Street Name\nTOTAL 500",
        "expected": {"merchant": "Some Great Store", "amount": 500.0}
    },
    {
        "name": "Rupee Confusion (Large Amount)",
        "text": "TOTAL 21450.00",
        "expected": {"amount": 1450.0}
    },
    {
        "name": "Decimal Precision with Spaces",
        "text": "TOTAL AMOUNT  1846 . 04",
        "expected": {"amount": 1846.04}
    }
]

print("🚀 Starting Final Logic Verification (V3.2)...")
passed = 0
for t in tests:
    res = _extract_receipt_data(t["text"])
    match = True
    for key in t["expected"]:
        if res[key] != t["expected"][key]:
            match = False
            print(f"❌ FAILED: {t['name']} - Expected {key}={t['expected'][key]}, got {res[key]}")
    if match:
        print(f"✅ PASSED: {t['name']}")
        passed += 1

print(f"\n📊 Result: {passed}/{len(tests)} tests passed.")
if passed == len(tests): sys.exit(0)
else: sys.exit(1)
