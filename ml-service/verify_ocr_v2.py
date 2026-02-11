import sys
import os

# Add current directory to path so we can import _extract_receipt_data
sys.path.append(os.getcwd())

from main import _extract_receipt_data

def test_robust_ocr():
    test_cases = [
        {
            "name": "Campus Fresh Market - Columnar",
            "text": """
CAMPUS FRESH MARKET                     TOTAL
70B 181r                              ₹2,450.00
115d iia R-QA
Bring HX 53360

DATE: 10/25/2023                        CAMPUS FRESH MARKET
NADE: 0:03                              TOTAL
            """,
            "expected_merchant": "CAMPUS FRESH MARKET",
            "expected_amount": 2450.0,
            "expected_date": "10/25/2023"
        },
        {
            "name": "Amount with Decimal Precision",
            "text": """
HARISHANKER VEG RESTO
Date: 11/02/2026
Subtotal: 1846.04
GRAND TOTAL: 1846.04
""",
            "expected_merchant": "HARISHANKER VEG RESTO",
            "expected_amount": 1846.04
        }
    ]

    for tc in test_cases:
        print(f"Testing: {tc['name']}")
        extracted = _extract_receipt_data(tc['text'])
        
        m_ok = extracted['merchant'] == tc['expected_merchant']
        a_ok = extracted['amount'] == tc['expected_amount']
        
        print(f"  Merchant: {extracted['merchant']} ({'✅' if m_ok else '❌'})")
        print(f"  Amount:   {extracted['amount']} ({'✅' if a_ok else '❌'})")
        if 'expected_date' in tc:
            d_ok = extracted['date'] == tc['expected_date']
            print(f"  Date:     {extracted['date']} ({'✅' if d_ok else '❌'})")
        print()

if __name__ == "__main__":
    test_robust_ocr()
