import os
from io import BytesIO
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.units import inch

def generate_fpo_batch_invoice_pdf(bulk_order: dict, accepted_bids: list, logistics: dict = None) -> bytes:
    """
    Generates a professional consolidated FPO (Farmer Producer Organisation)
    Tax Invoice & Pooled Consignment Receipt for wholesale buyers.
    """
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
    
    PRIMARY_COLOR = colors.HexColor("#134E3A") # Deep forest agricultural green
    SECONDARY_COLOR = colors.HexColor("#065F46")
    ACCENT_COLOR = colors.HexColor("#D97706") # Amber / Gold
    DARK_TEXT = colors.HexColor("#0F172A")
    LIGHT_BG = colors.HexColor("#F8FAFC")
    BORDER_COLOR = colors.HexColor("#CBD5E1")
    ALERT_BG = colors.HexColor("#FEF3C7")

    h2_style = ParagraphStyle(
        'H2',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=10.5,
        leading=13,
        textColor=PRIMARY_COLOR,
        spaceBefore=4,
        spaceAfter=3
    )

    body_style = ParagraphStyle(
        'Body',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8,
        leading=11,
        textColor=DARK_TEXT
    )

    body_bold = ParagraphStyle(
        'BodyBold',
        parent=body_style,
        fontName='Helvetica-Bold'
    )

    story = []
    
    order_num = bulk_order.get('order_number', 'B1024')
    invoice_num = f"FPO-INV-{order_num}"
    date_str = str(bulk_order.get('created_at', ''))[:10] or "2026-02-16"
    crop_name = bulk_order.get('crop_name', 'Agri Produce')
    buyer_name = bulk_order.get('buyer_name', 'Wholesale Buyer')
    delivery_loc = bulk_order.get('delivery_location', 'Manipal, Karnataka')

    # 1. Top Header Banner
    header_data = [
        [
            Paragraph(
                "<b>KISANCONNECT AI • FPO FEDERATION DESK</b><br/>"
                "<font size=7 color='#64748B'>Udupi & Coastal Agro Producer Company Ltd. (Registered FPO)<br/>"
                "Registration: FPO-KA-UDU-2024-8841 • GSTIN: 29AAACK9912E1ZT<br/>"
                "Central Secretariat: APMC Yard Complex, Brahmavar, Udupi - 576213</font>", 
                body_style
            ),
            Paragraph(
                f"<b>CONSOLIDATED FPO TAX INVOICE</b><br/>"
                f"<font size=7.5 color='#64748B'>Invoice No: <b>{invoice_num}</b><br/>"
                f"Bulk Consignment: <b>#{order_num}</b><br/>"
                f"Date: <b>{date_str}</b><br/>"
                f"HSN Code: <b>0701 / 0703 (Fresh Farm Crops)</b><br/>"
                f"State / Place of Supply: <b>Karnataka (29)</b></font>", 
                body_style
            )
        ]
    ]
    header_table = Table(header_data, colWidths=[3.7*inch, 3.3*inch])
    header_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('ALIGN', (1,0), (1,0), 'RIGHT'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 6),
    ]))
    story.append(header_table)
    story.append(HRFlowable(width="100%", thickness=1.8, color=PRIMARY_COLOR, spaceAfter=8))

    # 2. Entity Information (Billed Buyer vs FPO Dispatch Agent)
    info_data = [
        [
            Paragraph("<b>BILLED TO (WHOLESALE BUYER):</b>", h2_style),
            Paragraph("<b>FPO LOGISTICS & ROUTING HUB:</b>", h2_style)
        ],
        [
            Paragraph(
                f"<b>Company / Buyer:</b> {buyer_name}<br/>"
                f"<b>Delivery Destination:</b> {delivery_loc}<br/>"
                f"<b>Requested Quality:</b> {bulk_order.get('quality_grade', 'Grade A')}<br/>"
                f"<b>Buyer Delivery Target:</b> {bulk_order.get('delivery_date', 'Within 72 Hours')}<br/>"
                f"<b>Settlement Terms:</b> Direct Farmer Escrow / Net-3",
                body_style
            ),
            Paragraph(
                f"<b>Carrier Truck:</b> KA-20-B-9921 (10-Ton Multi-Axle Eicher)<br/>"
                f"<b>Transit Highway:</b> NH66 South Coastal Express Corridor<br/>"
                f"<b>Participating Farmers:</b> {len(accepted_bids)} Verified Farm Units<br/>"
                f"<b>Consolidated Route:</b> Kundapura → Brahmavar → Udupi → Manipal<br/>"
                f"<b>Temperature Control:</b> 14.5°C Monitored Reefer",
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
    story.append(Spacer(1, 4))

    # 3. Multi-Farmer Pooled Shipment Breakdown
    story.append(Paragraph("<b>POOLED FARMER CONSIGNMENT BATCH BREAKDOWN</b>", h2_style))
    
    batch_header = ["Lot #", "Farmer Name", "Farm Location / Yard", "Grade", "Pooled Qty", "Offer Rate", "Lot Value"]
    batch_rows = [batch_header]

    total_pooled_qty = 0.0
    total_produce_value = 0.0

    for idx, b in enumerate(accepted_bids, start=1):
        q = float(b.get("quantity", 0.0))
        p = float(b.get("bid_price", bulk_order.get("target_price_per_kg", 30.0)))
        val = round(q * p, 2)
        total_pooled_qty += q
        total_produce_value += val

        batch_rows.append([
            f"L-{idx:02d}",
            b.get("farmer_name", f"Farmer {idx}"),
            b.get("pickup_address") or f"{b.get('farmer_location', 'Udupi')} APMC Yard",
            b.get("quality_grade", "Grade A"),
            f"{q:,.0f} kg",
            f"Rs. {p:.2f}",
            f"Rs. {val:,.2f}"
        ])

    batch_table = Table(batch_rows, colWidths=[0.5*inch, 1.4*inch, 2.0*inch, 0.7*inch, 0.8*inch, 0.75*inch, 0.85*inch])
    batch_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), PRIMARY_COLOR),
        ('TEXTCOLOR', (0,0), (-1,0), colors.white),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('FONTSIZE', (0,0), (-1,0), 7.5),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('ALIGN', (4,0), (-1,-1), 'RIGHT'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('GRID', (0,0), (-1,-1), 0.5, BORDER_COLOR),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [colors.white, LIGHT_BG]),
    ]))
    story.append(batch_table)
    story.append(Spacer(1, 8))

    # 4. Shared Freight & Tax Computation
    unoptimized_freight = logistics.get("unoptimized_cost", 3600.0) if logistics else 3600.0
    optimized_freight = logistics.get("estimated_freight_cost", 2340.0) if logistics else 2340.0
    savings_freight = logistics.get("savings_amount", 1260.0) if logistics else 1260.0

    freight_taxable = round(optimized_freight / 1.05, 2)
    cgst_freight = round((optimized_freight - freight_taxable) / 2, 2)
    sgst_freight = cgst_freight
    total_invoice_payable = round(total_produce_value + optimized_freight, 2)

    calc_rows = [
        ["Total Pooled Agricultural Produce (GST Exempt u/s 11 CGST Act)", f"Rs. {total_produce_value:,.2f}"],
        ["Single-Vehicle NH66 Consolidated Freight Fee", f"Rs. {freight_taxable:,.2f}"],
        ["CGST on Transport & Handling (2.5%)", f"Rs. {cgst_freight:,.2f}"],
        ["SGST on Transport & Handling (2.5%)", f"Rs. {sgst_freight:,.2f}"],
        [f"Shared Route Multi-Farmer Freight Rebate Savings (AI Loop)", f"- Rs. {savings_freight:,.2f}"],
        ["NET INVOICE AMOUNT PAYABLE BY BUYER", f"Rs. {total_invoice_payable:,.2f}"]
    ]
    
    calc_table = Table(calc_rows, colWidths=[4.9*inch, 2.1*inch])
    calc_table.setStyle(TableStyle([
        ('ALIGN', (0,0), (0,-1), 'RIGHT'),
        ('ALIGN', (1,0), (1,-1), 'RIGHT'),
        ('FONTNAME', (0,0), (-1,-1), 'Helvetica'),
        ('FONTSIZE', (0,0), (-1,-1), 7.5),
        ('BOTTOMPADDING', (0,0), (-1,-1), 2.5),
        ('TOPPADDING', (0,0), (-1,-1), 2.5),
        ('LINEABOVE', (0,-1), (-1,-1), 1.5, PRIMARY_COLOR),
        ('FONTNAME', (0,-1), (-1,-1), 'Helvetica-Bold'),
        ('FONTSIZE', (0,-1), (-1,-1), 9.0),
        ('TEXTCOLOR', (0,-1), (-1,-1), PRIMARY_COLOR),
        ('TEXTCOLOR', (0,4), (1,4), ACCENT_COLOR),
    ]))
    story.append(calc_table)
    story.append(Spacer(1, 8))

    # 5. Statutory Notes & Signature Block
    story.append(HRFlowable(width="100%", thickness=0.8, color=BORDER_COLOR, spaceAfter=5))
    
    footer_text = (
        "<b>Statutory & FPO Declarations:</b><br/>"
        "1. Agricultural produce harvested by individual smallholder farmers is exempt from Goods and Services Tax under Notification No. 12/2017-Central Tax (Rate).<br/>"
        "2. The FPO acts as a non-trading collective aggregation facilitator. Payments are disbursed directly to verified farmer bank accounts upon buyer inspection.<br/>"
        "3. Transportation conducted under NH66 multi-stop consolidated logistics protocol KA-20-B-9921 with live GPS tracking."
    )
    story.append(Paragraph(footer_text, ParagraphStyle('Foot', parent=body_style, fontSize=6.5, leading=8.5, textColor=colors.HexColor("#64748B"))))
    story.append(Spacer(1, 6))

    sig_data = [
        [
            Paragraph("<b>Prepared by:</b><br/>FPO Federation Desk<br/>KisanConnect Automated Logistics", body_style),
            Paragraph("<b>Verified by:</b><br/>Chief Executive Officer / Secretary<br/>Coastal Agro Growers Association FPO", body_style),
            Paragraph("<b>Buyer Acknowledgment:</b><br/>Authorized Signatory & Seal<br/>" + buyer_name, body_style)
        ]
    ]
    sig_table = Table(sig_data, colWidths=[2.3*inch, 2.5*inch, 2.2*inch])
    sig_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('LINEABOVE', (0,0), (-1,-1), 0.5, colors.HexColor("#94A3B8")),
        ('TOPPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(sig_table)

    doc.build(story)
    return buffer.getvalue()
