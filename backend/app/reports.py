import io, csv
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph, Table, TableStyle, Spacer
from openpyxl import Workbook

def pdf(a, syl, faculty):
    buf = io.BytesIO(); st = getSampleStyleSheet(); d = SimpleDocTemplate(buf, pagesize=A4); r0 = a["result"]
    f = [Paragraph("Syllabus-Market Alignment Report", st["Title"]),
         Paragraph(f"Course: {syl.course_name} ({syl.course_code}) | Role: {a['job_role']} | Location: {a['location'] or 'All'}", st["Normal"]),
         Paragraph(f"Faculty: {faculty} | Generated: {a['created_at'][:10]} | Postings analyzed: {r0['jobs_analyzed']}", st["Normal"]),
         Spacer(1, 12), Paragraph(f"Overall alignment score: {a['alignment_score']} / 100", st["Heading2"]),
         Paragraph("Strongly covered: " + (", ".join(r0["covered"]) or "-"), st["Normal"]),
         Paragraph("Partially/weakly covered: " + (", ".join(r0["weak"]) or "-"), st["Normal"]),
         Paragraph("Missing: " + (", ".join(r0["missing"]) or "-"), st["Normal"]), Spacer(1, 12), Paragraph("Top demanded skills", st["Heading2"])]
    rows = [["Skill", "Demand %", "Coverage %", "Gap %", "Priority"]] + [[r["skill"], r["demand_pct"], r["coverage_pct"], r["gap_pct"], r["priority"]] for r in r0["skills"][:25]]
    t = Table(rows); t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#4338ca")), ("TEXTCOLOR", (0, 0), (-1, 0), colors.white), ("LINEBELOW", (0, 0), (-1, -1), .25, colors.lightgrey)]))
    f += [t, Spacer(1, 12), Paragraph("Recommendations", st["Heading2"])]
    for r in r0["recommendations"]:
        f += [Paragraph(f"<b>{r['skill']}</b> [{r['priority']}] - {r['action']}: {r['module_name']}<br/>Topics: {', '.join(r['topics'])}<br/>Tools: {', '.join(r['tools'])}<br/>Project: {r['project']}<br/>Evidence: {r['evidence_text']}", st["Normal"]), Spacer(1, 6)]
    d.build(f); return buf.getvalue()

def excel(a):
    wb = Workbook(); ws = wb.active; ws.title = "Summary"
    for row in (["Role", a["job_role"]], ["Location", a["location"] or "All"], ["Alignment score", a["alignment_score"]], ["Postings analyzed", a["result"]["jobs_analyzed"]]): ws.append(row)
    s = wb.create_sheet("Skill Gaps"); s.append(["Skill", "Category", "Demand %", "Coverage %", "Gap %", "Status", "Priority"])
    for r in a["result"]["skills"]: s.append([r[k] for k in ("skill", "category", "demand_pct", "coverage_pct", "gap_pct", "status", "priority")])
    c = wb.create_sheet("Recommendations"); c.append(["Skill", "Priority", "Action", "Module", "Topics", "Tools", "Project", "Evidence"])
    for r in a["result"]["recommendations"]:
        c.append([r["skill"], r["priority"], r["action"], r["module_name"], "; ".join(r["topics"]), ", ".join(r["tools"]), r["project"], r["evidence_text"]])
    b = io.BytesIO(); wb.save(b); return b.getvalue()

def csv_bytes(a):
    o = io.StringIO(); w = csv.writer(o); w.writerow(["skill", "category", "demand_pct", "coverage_pct", "gap_pct", "status", "priority"])
    for r in a["result"]["skills"]: w.writerow([r[k] for k in ("skill", "category", "demand_pct", "coverage_pct", "gap_pct", "status", "priority")])
    return o.getvalue().encode()
