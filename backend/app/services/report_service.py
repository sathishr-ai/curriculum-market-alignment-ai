import io
import csv
from typing import Dict, Any
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Table, TableStyle, Spacer, KeepTogether
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

def generate_pdf_report(analysis_dict: Dict[str, Any], syllabus, faculty_name: str) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=36,
        leftMargin=36,
        topMargin=36,
        bottomMargin=36
    )
    
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Title'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=colors.HexColor('#312e81'),
        alignment=0
    )
    h2_style = ParagraphStyle(
        'Heading2Custom',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=13,
        leading=16,
        textColor=colors.HexColor('#1e1b4b'),
        spaceBefore=14,
        spaceAfter=6
    )
    meta_style = ParagraphStyle(
        'MetaStyle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor('#475569')
    )
    cell_style = ParagraphStyle(
        'TableCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8,
        leading=10
    )
    cell_bold = ParagraphStyle(
        'TableCellBold',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8,
        leading=10,
        textColor=colors.white
    )
    
    res = analysis_dict.get("result", {})
    story = []
    
    # Title & Metadata
    story.append(Paragraph("Curriculum & Labor Market Alignment Report", title_style))
    story.append(Spacer(1, 8))
    
    meta_text = (
        f"<b>Course:</b> {getattr(syllabus, 'course_name', 'Course')} ({getattr(syllabus, 'course_code', 'N/A')}) &nbsp;|&nbsp; "
        f"<b>Target Role:</b> {analysis_dict.get('job_role')} &nbsp;|&nbsp; "
        f"<b>Location:</b> {analysis_dict.get('location') or 'All Locations'}<br/>"
        f"<b>Evaluator:</b> {faculty_name} &nbsp;|&nbsp; "
        f"<b>Generated:</b> {analysis_dict.get('created_at', '')[:10]} &nbsp;|&nbsp; "
        f"<b>Postings Evaluated:</b> {res.get('jobs_analyzed', 0)}"
    )
    story.append(Paragraph(meta_text, meta_style))
    story.append(Spacer(1, 12))
    
    # Alignment Score Callout
    score = analysis_dict.get('alignment_score', 0)
    score_table_data = [
        [
            Paragraph(f"<b>Overall Alignment Score:</b> {score} / 100", styles['Normal']),
            Paragraph(f"<b>Strong Coverage:</b> {len(res.get('covered', []))} skills", styles['Normal']),
            Paragraph(f"<b>Skill Gaps:</b> {len(res.get('missing', []))} missing", styles['Normal'])
        ]
    ]
    st_table = Table(score_table_data, colWidths=[200, 160, 160])
    st_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor('#e0e7ff')),
        ('PADDING', (0, 0), (-1, -1), 8),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor('#818cf8')),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
    ]))
    story.append(st_table)
    story.append(Spacer(1, 14))
    
    # Top Demanded Skills Table
    story.append(Paragraph("Labor Market Skill Gap Matrix", h2_style))
    headers = ["Skill", "Category", "Demand %", "Coverage %", "Gap %", "Priority"]
    table_rows = [[Paragraph(f"<b>{h}</b>", cell_bold) for h in headers]]
    
    for r in res.get("skills", [])[:20]:
        pr_color = "#b91c1c" if r["priority"] == "Critical" else "#b45309" if r["priority"] == "High" else "#15803d"
        pr_cell = Paragraph(f"<font color='{pr_color}'><b>{r['priority']}</b></font>", cell_style)
        
        table_rows.append([
            Paragraph(r["skill"], cell_style),
            Paragraph(r.get("category", "General"), cell_style),
            Paragraph(f"{r['demand_pct']}%", cell_style),
            Paragraph(f"{r['coverage_pct']}%", cell_style),
            Paragraph(f"{r['gap_pct']}%", cell_style),
            pr_cell
        ])
        
    skill_table = Table(table_rows, colWidths=[130, 110, 70, 70, 70, 70])
    skill_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#4338ca')),
        ('ALIGN', (2, 0), (-1, -1), 'CENTER'),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('LINEBELOW', (0, 0), (-1, -1), 0.5, colors.HexColor('#e2e8f0')),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
    ]))
    story.append(skill_table)
    story.append(Spacer(1, 14))
    
    # Recommendations
    story.append(Paragraph("Actionable Curriculum Modernization Recommendations", h2_style))
    for rec in res.get("recommendations", [])[:8]:
        rec_content = [
            Paragraph(f"<b>{rec['skill']}</b> [{rec['priority']}] &mdash; {rec['action']}: <i>{rec['module_name']}</i>", styles['Heading4']),
            Paragraph(f"<b>Proposed Topics:</b> {', '.join(rec.get('topics', []))}", meta_style),
            Paragraph(f"<b>Recommended Tools/Technologies:</b> {', '.join(rec.get('tools', []))}", meta_style),
            Paragraph(f"<b>Suggested Practical/Project:</b> {rec.get('project', '')}", meta_style),
            Paragraph(f"<b>Market Evidence:</b> {rec.get('evidence_text', '')}", meta_style),
            Spacer(1, 6)
        ]
        story.append(KeepTogether(rec_content))
        
    doc.build(story)
    return buffer.getvalue()

def generate_excel_report(analysis_dict: Dict[str, Any]) -> bytes:
    wb = Workbook()
    
    # Sheet 1: Executive Summary
    ws_sum = wb.active
    ws_sum.title = "Executive Summary"
    
    header_fill = PatternFill(start_color="4338CA", end_color="4338CA", fill_type="solid")
    header_font = Font(color="FFFFFF", bold=True, size=11)
    
    summary_data = [
        ["Curriculum Alignment Assessment Summary", ""],
        ["Target Job Role", analysis_dict.get("job_role", "")],
        ["Target Location", analysis_dict.get("location") or "All"],
        ["Overall Alignment Score", f"{analysis_dict.get('alignment_score', 0)} / 100"],
        ["Job Postings Evaluated", analysis_dict.get("result", {}).get("jobs_analyzed", 0)],
        ["Evaluation Timestamp", analysis_dict.get("created_at", "")],
    ]
    for row in summary_data:
        ws_sum.append(row)
        
    ws_sum["A1"].font = Font(bold=True, size=14, color="312E81")
    ws_sum.column_dimensions["A"].width = 28
    ws_sum.column_dimensions["B"].width = 45
    
    # Sheet 2: Skill Gaps
    ws_gaps = wb.create_sheet(title="Skill Gaps & Demand")
    gap_headers = ["Skill", "Category", "Market Demand %", "Syllabus Coverage %", "Skill Gap %", "Coverage Status", "Modernization Priority"]
    ws_gaps.append(gap_headers)
    for col_idx in range(1, len(gap_headers) + 1):
        cell = ws_gaps.cell(row=1, column=col_idx)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center")
        
    for r in analysis_dict.get("result", {}).get("skills", []):
        ws_gaps.append([
            r.get("skill"),
            r.get("category"),
            r.get("demand_pct"),
            r.get("coverage_pct"),
            r.get("gap_pct"),
            r.get("status"),
            r.get("priority")
        ])
        
    for col in ws_gaps.columns:
        max_len = max(len(str(cell.value or '')) for cell in col)
        col_letter = col[0].column_letter
        ws_gaps.column_dimensions[col_letter].width = max(max_len + 3, 14)
        
    # Sheet 3: Recommendations
    ws_rec = wb.create_sheet(title="Curriculum Recommendations")
    rec_headers = ["Skill", "Priority", "Recommended Action", "Module Name", "Curriculum Topics", "Tools & Frameworks", "Hands-on Project", "Labor Market Evidence"]
    ws_rec.append(rec_headers)
    for col_idx in range(1, len(rec_headers) + 1):
        cell = ws_rec.cell(row=1, column=col_idx)
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal="center")
        
    for rec in analysis_dict.get("result", {}).get("recommendations", []):
        ws_rec.append([
            rec.get("skill"),
            rec.get("priority"),
            rec.get("action"),
            rec.get("module_name"),
            "; ".join(rec.get("topics", [])),
            ", ".join(rec.get("tools", [])),
            rec.get("project"),
            rec.get("evidence_text")
        ])
        
    for col in ws_rec.columns:
        max_len = max(len(str(cell.value or '')) for cell in col)
        col_letter = col[0].column_letter
        ws_rec.column_dimensions[col_letter].width = min(max(max_len + 3, 14), 60)

    buf = io.BytesIO()
    wb.save(buf)
    return buf.getvalue()

def generate_csv_report(analysis_dict: Dict[str, Any]) -> bytes:
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["skill", "category", "demand_pct", "coverage_pct", "gap_pct", "status", "priority"])
    for r in analysis_dict.get("result", {}).get("skills", []):
        writer.writerow([
            r.get("skill"),
            r.get("category"),
            r.get("demand_pct"),
            r.get("coverage_pct"),
            r.get("gap_pct"),
            r.get("status"),
            r.get("priority")
        ])
    return output.getvalue().encode("utf-8")
