import os
from io import BytesIO
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.units import inch

def generate_order_receipt_pdf(order: dict) -> bytes:
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36
    )
    
    styles = getSampleStyleSheet()
    
    PRIMARY_COLOR = colors.HexColor("#134E3A")
    ACCENT_COLOR = colors.HexColor("#D97706")
    DARK_TEXT = colors.HexColor("#1E293B")
    LIGHT_BG = colors.HexColor("#F8FAFC")
    BORDER_COLOR = colors.HexColor("#CBD5E1")

    h2_style = ParagraphStyle(
        'H2',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=11,
        leading=14,
        textColor=PRIMARY_COLOR,
        spaceBefore=6,
        spaceAfter=4
    )

    body_style = ParagraphStyle(
        'Body',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8.5,
        leading=11.5,
        textColor=DARK_TEXT
    )

    story = []
    
    # 1. Header with Brand & Receipt details
    header_data = [
        [
            Paragraph("<b>KisanConnect AI</b><br/><font size=7.5 color='#64748B'>South India Direct Agricultural Marketplace<br/>GSTIN: 29AABCK1234F1Z8</font>", body_style),
            Paragraph(f"<b>TAX INVOICE & RECEIPT</b><br/><font size=7.5 color='#64748B'>Invoice #: <b>INV-{order.get('order_number', 'KC-001')}</b><br/>Date: {order.get('created_at', '')[:10]}<br/>Place of Supply: Karnataka (29)</font>", body_style)
        ]
    ]
    header_table = Table(header_data, colWidths=[3.5*inch, 3.5*inch])
    header_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('ALIGN', (1,0), (1,0), 'RIGHT'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(header_table)
    story.append(HRFlowable(width="100%", thickness=1.5, color=PRIMARY_COLOR, spaceAfter=12))

    # 2. Buyer and Farmer Origin Info
    info_data = [
        [
            Paragraph("<b>BILLED TO (CONSUMER / BUYER):</b>", h2_style),
            Paragraph("<b>FARM SOURCE & DISPATCH:</b>", h2_style)
        ],
        [
            Paragraph(
                f"<b>Name:</b> {order.get('consumer_name', 'Verified Buyer')}<br/>"
                f"<b>Location:</b> {order.get('consumer_location', 'Karnataka')}<br/>"
                f"<b>Delivery Address:</b> {order.get('delivery_address', 'Direct Doorstep')}<br/>"
                f"<b>Payment:</b> {order.get('payment_method', 'Escrow on Delivery')}",
                body_style
            ),
            Paragraph(
                f"<b>Farmer / FPO:</b> {order.get('farmer_name', 'Local Farmer')}<br/>"
                f"<b>Origin:</b> {order.get('farmer_location', 'Coastal Karnataka Hub')}<br/>"
                f"<b>Dispatch Status:</b> {order.get('status', 'DELIVERED')}<br/>"
                f"<b>Supply Channel:</b> 100% Direct Farm Gate (Zero Middleman)",
                body_style
            )
        ]
    ]
    info_table = Table(info_data, colWidths=[3.5*inch, 3.5*inch])
    info_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(info_table)
    story.append(Spacer(1, 8))

    # 3. Itemized Harvest Line Items Table (Using Rs. instead of raw unicode rupee symbol for font compatibility)
    items_header = ["#", "Crop / Harvest Produce", "HSN Code", "Qty (kg)", "Rate (Rs/kg)", "Taxable Value"]
    items_rows = [items_header]
    
    subtotal = float(order.get('subtotal', 0.0))
    items = order.get('items', [])
    
    for idx, item in enumerate(items, start=1):
        items_rows.append([
            str(idx),
            item.get('name', 'Farm Produce'),
            "0701",
            f"{item.get('quantity', 1.0):.1f} kg",
            f"Rs. {item.get('price_per_kg', 0.0):.2f}",
            f"Rs. {item.get('subtotal', 0.0):.2f}"
        ])
        
    items_table = Table(items_rows, colWidths=[0.4*inch, 2.7*inch, 0.9*inch, 1.0*inch, 1.0*inch, 1.0*inch])
    items_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), PRIMARY_COLOR),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('FONTSIZE', (0,0), (-1,0), 8),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('ALIGN', (3,0), (-1,-1), 'RIGHT'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('GRID', (0,0), (-1,-1), 0.5, BORDER_COLOR),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, LIGHT_BG]),
    ]))
    story.append(items_table)
    story.append(Spacer(1, 8))

    # 4. Tax Calculation Breakdown (GST)
    delivery_fee = float(order.get('delivery_fee', 80.0))
    freight_taxable = round(delivery_fee / 1.05, 2)
    cgst_freight = round((delivery_fee - freight_taxable) / 2, 2)
    sgst_freight = cgst_freight
    total_amount = float(order.get('total_amount', subtotal + delivery_fee))

    calc_rows = [
        ["Subtotal (Farm Produce - Exempt u/s 11 GST)", f"Rs. {subtotal:.2f}"],
        ["Shared Freight & Logistics Handling", f"Rs. {freight_taxable:.2f}"],
        ["CGST on Logistics (2.5%)", f"Rs. {cgst_freight:.2f}"],
        ["SGST on Logistics (2.5%)", f"Rs. {sgst_freight:.2f}"],
        ["Total GST Assessed (CGST + SGST)", f"Rs. {(cgst_freight + sgst_freight):.2f}"],
        ["GRAND TOTAL PAID", f"Rs. {total_amount:.2f}"]
    ]
    calc_table = Table(calc_rows, colWidths=[5.0*inch, 2.0*inch])
    calc_table.setStyle(TableStyle([
        ('ALIGN', (0,0), (0,-1), 'RIGHT'),
        ('ALIGN', (1,0), (1,-1), 'RIGHT'),
        ('FONTNAME', (0,0), (-1,-1), 'Helvetica'),
        ('FONTSIZE', (0,0), (-1,-1), 8),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('LINEABOVE', (0,-1), (-1,-1), 1.5, PRIMARY_COLOR),
        ('FONTNAME', (0,-1), (-1,-1), 'Helvetica-Bold'),
        ('FONTSIZE', (0,-1), (-1,-1), 9.5),
        ('TEXTCOLOR', (0,-1), (-1,-1), PRIMARY_COLOR),
    ]))
    story.append(calc_table)
    story.append(Spacer(1, 10))

    # 5. Declarations & Signatures
    story.append(HRFlowable(width="100%", thickness=0.8, color=BORDER_COLOR, spaceAfter=6))
    footer_text = (
        "<b>Statutory Notes:</b><br/>"
        "1. Fresh fruits, vegetables, and whole grains directly harvested by agriculturists are exempted from GST under Section 11 of the CGST Act.<br/>"
        "2. KisanConnect AI operates as a zero-middleman direct agricultural technology marketplace.<br/>"
        "3. This is an electronically generated and digitally authenticated commercial invoice."
    )
    story.append(Paragraph(footer_text, ParagraphStyle('Foot', parent=body_style, fontSize=7, leading=9.5, textColor=colors.HexColor("#64748B"))))

    doc.build(story)
    return buffer.getvalue()
