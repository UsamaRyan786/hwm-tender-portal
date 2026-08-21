"""Generate formal project documentation (.docx) for HWM Company Portal."""

from datetime import date
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

OUT = (
    Path(__file__).resolve().parents[1]
    / "docs"
    / "HWM_Tender_Portal_Project_Document.docx"
)


def set_run_font(run, size=11, bold=False, color=None):
    run.font.name = "Calibri"
    run._element.rPr.rFonts.set(qn("w:eastAsia"), "Calibri")
    run.font.size = Pt(size)
    run.bold = bold
    if color:
        run.font.color.rgb = color


def add_heading(doc, text, level=1):
    h = doc.add_heading(text, level=level)
    for run in h.runs:
        run.font.color.rgb = RGBColor(0x00, 0x31, 0x21)
    return h


def add_para(doc, text, bold=False, size=11, space_after=8):
    p = doc.add_paragraph()
    run = p.add_run(text)
    set_run_font(run, size=size, bold=bold)
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.space_before = Pt(0)
    return p


def add_bullets(doc, items):
    for item in items:
        p = doc.add_paragraph(item, style="List Bullet")
        for run in p.runs:
            set_run_font(run, size=11)
        p.paragraph_format.space_after = Pt(4)


def add_table(doc, headers, rows):
    table = doc.add_table(rows=1 + len(rows), cols=len(headers))
    table.style = "Table Grid"
    hdr = table.rows[0].cells
    for i, h in enumerate(headers):
        hdr[i].text = h
        for p in hdr[i].paragraphs:
            for run in p.runs:
                set_run_font(run, size=10, bold=True, color=RGBColor(0x00, 0x31, 0x21))
    for r_idx, row in enumerate(rows):
        cells = table.rows[r_idx + 1].cells
        for c_idx, val in enumerate(row):
            cells[c_idx].text = str(val)
            for p in cells[c_idx].paragraphs:
                for run in p.runs:
                    set_run_font(run, size=10)
    doc.add_paragraph()


def main():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    doc = Document()

    section = doc.sections[0]
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)

    for _ in range(2):
        doc.add_paragraph()

    title = doc.add_paragraph()
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = title.add_run("HYGIENIC WASTE MANAGEMENT")
    set_run_font(r, size=22, bold=True, color=RGBColor(0x3A, 0x9E, 0x1E))

    subtitle = doc.add_paragraph()
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = subtitle.add_run("Company Portal")
    set_run_font(r, size=28, bold=True, color=RGBColor(0x0E, 0x1D, 0x40))

    line = doc.add_paragraph()
    line.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = line.add_run("Formal Project Documentation")
    set_run_font(r, size=14, bold=True, color=RGBColor(0x00, 0x31, 0x21))

    meta = doc.add_paragraph()
    meta.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = meta.add_run(
        f"Document Version 1.1\n"
        f"Prepared: {date.today().strftime('%d %B %Y')}\n"
        f"Application: hwm-tender-portal v0.1.0\n"
        f"Company: Hygienic Waste Management\n"
        f"Website: https://www.hygienicwastemanagement.com/"
    )
    set_run_font(r, size=11)

    conf = doc.add_paragraph()
    conf.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = conf.add_run("\nCONFIDENTIAL — For internal company use")
    set_run_font(r, size=10, bold=True, color=RGBColor(0x5B, 0x6B, 0x7C))

    doc.add_page_break()

    add_heading(doc, "Document Control", 1)
    add_table(
        doc,
        ["Field", "Detail"],
        [
            [
                "Document title",
                "Hygienic Waste Management — Company Portal Project Document",
            ],
            ["Version", "1.1"],
            [
                "Change summary",
                "Remapped company operating flow; added employee finance "
                "(salaries, payroll, expenses) and bid fee/security controls",
            ],
            ["Status", "Approved for internal reference"],
            [
                "Scope",
                "Architecture, roles, tender ops, finance, auth, APIs, setup",
            ],
            [
                "Audience",
                "Management, IT administrators, developers, department leads",
            ],
        ],
    )

    add_heading(doc, "1. Executive Summary", 1)
    add_para(
        doc,
        "The Hygienic Waste Management Company Portal is an internal, "
        "role-based web system that supports the full commercial and delivery "
        "loop for a waste-management company. It discovers public tenders from "
        "PPRA EPMS, qualifies opportunities, supports bidding, controls "
        "financial commitments (bid fees, securities, employee payroll and "
        "expenses), and hands won work to Operations for delivery through "
        "projects.",
    )
    add_para(
        doc,
        "Version 1.1 remaps navigation and workflows around an ideal six-stage "
        "operating model and extends Finance into true employee-linked "
        "controls rather than a tender watchlist alone.",
    )

    add_heading(doc, "2. Business Objectives", 1)
    add_bullets(
        doc,
        [
            "Centralize PPRA discovery for waste, cleaning, disposal, recycling and related work.",
            "Give each department a clear stage ownership in one company loop.",
            "Track tenders from NEW through WON/LOST with notes and assignments.",
            "Control bid participation costs (fees and securities) before submission/award.",
            "Manage employee salary profiles, monthly payroll, and expense claims.",
            "Convert won opportunities into delivery projects with budgets and updates.",
            "Secure onboarding via temporary passwords and dual-channel password reset.",
        ],
    )

    add_heading(doc, "3. Ideal Company Operating Flow", 1)
    add_table(
        doc,
        ["Stage", "Owner", "Portal focus"],
        [
            [
                "1. Discover",
                "Marketing",
                "PPRA sync, relevance scoring, hot leads",
            ],
            [
                "2. Qualify",
                "Marketing + Admin",
                "Review fit, assign owners, mark INTERESTED",
            ],
            [
                "3. Bid",
                "Bid Team",
                "Proposal work; BIDDING → SUBMITTED",
            ],
            [
                "4. Fund & Control",
                "Finance",
                "Fees/securities, salaries, payroll, expenses",
            ],
            [
                "5. Deliver",
                "Operations",
                "Won work, delivery desk, projects",
            ],
            [
                "6. Close & Learn",
                "Admin",
                "Complete projects, release securities, improve keywords",
            ],
        ],
    )
    add_para(
        doc,
        "The Dashboard displays this loop for all roles. Sidebar labels "
        "reinforce stage ownership (for example Marketing “Discover / Qualify”, "
        "Finance “Finance Hub”, Operations “Delivery Desk”).",
    )

    add_heading(doc, "4. Brand & Design Standards", 1)
    add_table(
        doc,
        ["Token", "Hex", "Typical use"],
        [
            ["Theme green", "#3A9E1E", "Primary actions, active navigation"],
            ["Dark green", "#003121 / #022D1F", "Sidebar, hero surfaces"],
            ["Navy", "#0E1D40", "Titles, secondary emphasis"],
            ["Mint", "#ECFEF4", "Soft background surfaces"],
            ["Text", "#101A30", "Body copy"],
        ],
    )
    add_para(doc, "Typography: Fraunces (display) and Poppins (UI / body).")

    add_heading(doc, "5. System Scope", 1)
    add_heading(doc, "5.1 In Scope", 2)
    add_bullets(
        doc,
        [
            "Role-based authentication and access control",
            "Admin signup and Admin-only employee creation with salary profiles",
            "PPRA active-tender synchronization and relevance scoring",
            "Tender listing, filtering, assignment, notes, pipeline status",
            "In-portal PPRA tender detail refresh",
            "Role desks: Dashboard, Marketing, Operations, Finance Hub, Bid Pipeline",
            "Projects module for delivery tracking",
            "Bid fee and security status controls on tenders",
            "Employee salary register, monthly payroll generation and payment marking",
            "Employee expense claims with Finance approval workflow",
            "Welcome email + forced permanent password change",
            "Forgot-password: email code → phone OTP → reset",
            "Optional SMTP email and Twilio SMS",
        ],
    )
    add_heading(doc, "5.2 Out of Scope (current version)", 2)
    add_bullets(
        doc,
        [
            "Full accounting / GL / tax filing packages",
            "Automated bank transfers for payroll",
            "Fleet routing, bin inventory, or customer service tickets",
            "Native mobile apps",
            "Direct write-back into PPRA",
            "SSO / Active Directory (planned enhancement)",
        ],
    )

    add_heading(doc, "6. Technology Stack", 1)
    add_table(
        doc,
        ["Layer", "Technology"],
        [
            ["Application framework", "Next.js 16.3 (App Router)"],
            ["UI library", "React 19 + TypeScript"],
            ["Styling", "Tailwind CSS v4"],
            ["Authentication", "NextAuth v5 (Credentials + JWT)"],
            ["Database", "MongoDB via Mongoose 9"],
            ["Password security", "bcryptjs"],
            ["Validation", "zod"],
            ["PPRA HTML parsing", "cheerio"],
            ["Email", "nodemailer (SMTP)"],
            ["SMS OTP", "Twilio REST API (optional)"],
            ["Icons / dates", "lucide-react, date-fns"],
        ],
    )

    add_heading(doc, "7. Architecture Overview", 1)
    add_bullets(
        doc,
        [
            "src/app — pages (auth + authenticated portal routes)",
            "src/app/api — REST handlers including /api/finance/*",
            "src/components — Sidebar, sync, shared UI",
            "src/lib — auth, db, ppra, roles, otp, notify, business-flow, hierarchy",
            "src/models — User, Tender, Project, SyncLog, VerificationCode, PayrollRecord, ExpenseClaim",
            "src/middleware.ts — auth gates, public assets, forced password change",
            "scripts/seed-mongo.mjs — demo users with salary profiles + sample project",
            "docs/ — formal Word project document",
        ],
    )

    add_heading(doc, "8. Roles & Access Matrix", 1)
    add_table(
        doc,
        ["Role", "Primary stage", "Key permissions"],
        [
            [
                "ADMIN",
                "Full loop",
                "All pages; employees; finance; ops; marketing; sync; delete projects",
            ],
            [
                "MARKETING",
                "Discover / Qualify",
                "Sync; assign tenders; Marketing hub; projects; opportunity pipeline",
            ],
            [
                "BID_TEAM",
                "Bid",
                "Sync; My Bid Work pipeline for assigned / active statuses",
            ],
            [
                "FINANCE",
                "Fund & Control",
                "Finance Hub (salaries, payroll, expenses, bid fees); Active Bids",
            ],
            [
                "OPERATIONS",
                "Deliver",
                "Delivery desk; projects; won/active jobs pipeline",
            ],
        ],
    )
    add_para(doc, "Shared for every role: Dashboard, Tenders, Projects, My Expenses.")
    add_bullets(
        doc,
        [
            "Tender sync: ADMIN, MARKETING, BID_TEAM",
            "Assign tenders: ADMIN, MARKETING",
            "Manage users: ADMIN only",
            "Manage finance controls: ADMIN, FINANCE",
            "Manage projects: ADMIN, OPERATIONS, MARKETING",
        ],
    )

    add_heading(doc, "9. Functional Modules", 1)

    add_heading(doc, "9.1 Authentication & Security", 2)
    add_bullets(
        doc,
        [
            "Login with email/password for active users.",
            "First Admin signup open; later admins require ADMIN_SIGNUP_CODE.",
            "New employees get welcome email (login link + temporary password).",
            "mustChangePassword forces /change-password until permanent password (≥ 8 chars).",
            "Forgot password: email OTP (10 min) → phone OTP (10 min) → reset token (15 min).",
            "OTP/reset values stored hashed; attempt limits and TTL expiry apply.",
            "Static assets are not blocked by auth middleware.",
        ],
    )

    add_heading(doc, "9.2 Dashboard", 2)
    add_para(
        doc,
        "Role-aware KPI strip, last PPRA sync, top relevant tenders, and the "
        "six-stage company operating loop visualization.",
    )

    add_heading(doc, "9.3 Tender Intelligence (PPRA Sync)", 2)
    add_para(
        doc,
        "Sync pulls PPRA active tenders and filters by waste-sector keywords "
        "(waste, solid waste, cleaning, disposal, recycling, sewerage, hygienic, "
        "sanitary, garbage, refuse, compost, landfill, janitorial, housekeeping, etc.).",
    )
    add_bullets(
        doc,
        [
            "De-duplication by tender number; relevance score + matched keyword.",
            "SyncLog records counts, keywords, success and message.",
            "Detail refresh scrapes PPRA detail into portal fields.",
        ],
    )

    add_heading(doc, "9.4 Tender Pipeline", 2)
    add_para(
        doc,
        "Statuses: NEW → REVIEWING → INTERESTED → BIDDING → SUBMITTED → "
        "WON / LOST / SKIPPED. Notes and assignments supported. Pipeline page "
        "is role-filtered.",
    )

    add_heading(doc, "9.5 Marketing / Bid / Operations Desks", 2)
    add_bullets(
        doc,
        [
            "Marketing: hot leads (score ≥ 40), NEW counts, sync — Stages 1–2.",
            "Bid Team: assigned and active bid statuses — Stage 3.",
            "Operations: won/bidding/submitted and cleaning-related views — Stage 5.",
        ],
    )

    add_heading(doc, "9.6 Finance Hub (employee-linked)", 2)
    add_para(
        doc,
        "Finance Hub (/finance) is the Stage 4 control centre for Admin and Finance.",
    )
    add_bullets(
        doc,
        [
            "Overview: monthly salary liability, payroll net for current month, pending expenses, pending bid finance.",
            "Bid fees & securities: set amounts and statuses (NOT_REQUIRED / PENDING / PAID / WAIVED; SUBMITTED / RELEASED / FORFEITED).",
            "Employee salaries: employment type, basic, allowances, fixed deductions, bank name / last 4 digits.",
            "Payroll run: generate drafts for all active employees from salary profiles; Approve → Mark paid.",
            "Expense approvals: approve, reject, or mark paid claims submitted by staff.",
        ],
    )
    add_para(
        doc,
        "My Expenses (/expenses) lets every employee submit claims "
        "(Travel, Fuel, Site supplies, Bid documents, Meals, Communication, "
        "Uniform/PPE, Other).",
    )

    add_heading(doc, "9.7 Employees & Hierarchy", 2)
    add_bullets(
        doc,
        [
            "Admin-only Employees page with org tree.",
            "Create employee: role, manager, phone, employment type, starting salary fields.",
            "Directory shows monthly pay (basic + allowances).",
            "Ongoing salary adjustments and payroll execution live in Finance Hub.",
        ],
    )

    add_heading(doc, "9.8 Projects", 2)
    add_para(
        doc,
        "Delivery / internal projects with type (Waste Collection, Cleaning, "
        "Recycling, Dumpster, Janitorial, Consultancy, Other), priority, status "
        "(Planning → Active → On Hold / Completed / Cancelled), budget/spent/"
        "contract value, manager, members, linked tender, notes and update feed.",
    )

    add_heading(doc, "9.9 Notifications", 2)
    add_bullets(
        doc,
        [
            "Welcome employee email with login URL and temporary credentials.",
            "Email OTP and phone OTP for password reset.",
            "If SMTP/Twilio unset, messages log to server console (development).",
        ],
    )

    add_heading(doc, "10. Application Routes", 1)
    add_table(
        doc,
        ["Route", "Purpose"],
        [
            ["/", "Redirect to dashboard or login"],
            ["/login", "Credential sign-in"],
            ["/signup", "Public Admin registration"],
            ["/forgot-password", "Email code → phone OTP → new password"],
            ["/change-password", "Temporary → permanent password"],
            ["/dashboard", "KPIs + company flow strip"],
            ["/tenders", "Searchable tender list"],
            ["/tenders/[id]", "Detail, notes, assignment, PPRA fields"],
            ["/pipeline", "Role-filtered bid board"],
            ["/marketing", "Discover & qualify"],
            ["/finance", "Finance Hub"],
            ["/operations", "Delivery desk"],
            ["/projects", "Project list"],
            ["/projects/new", "Create project"],
            ["/projects/[id]", "Project detail / updates"],
            ["/employees", "Hierarchy + create with salary"],
            ["/expenses", "My expense claims"],
        ],
    )

    add_heading(doc, "11. Data Model Summary", 1)
    add_heading(doc, "11.1 User (employee)", 2)
    add_para(
        doc,
        "Identity/org: name, email, passwordHash, role, department, jobTitle, "
        "phone, managerId, active, mustChangePassword, verification flags, "
        "timestamps. Employment finance: employmentType, joinDate, cnic, "
        "basicSalary, allowances, deductionsFixed, payCurrency, bankName, "
        "bankAccountLast4.",
    )
    add_heading(doc, "11.2 Tender", 2)
    add_para(
        doc,
        "PPRA listing + pipeline fields, notes[], assignments[], plus finance "
        "controls: bidFeeAmount, bidFeeStatus, bidSecurityAmount, "
        "bidSecurityStatus, financeNotes, financeReviewedAt/By.",
    )
    add_heading(doc, "11.3 Project", 2)
    add_para(
        doc,
        "Delivery project metadata, budget/spent/contractValue, members, "
        "linked tender, notes, updates[].",
    )
    add_heading(doc, "11.4 PayrollRecord", 2)
    add_para(
        doc,
        "employeeId, periodYear/Month, basicSalary, allowances, deductions, "
        "netPay, currency, status (DRAFT/APPROVED/PAID/CANCELLED), generatedBy, "
        "approvedBy, paidAt. Unique per employee+period.",
    )
    add_heading(doc, "11.5 ExpenseClaim", 2)
    add_para(
        doc,
        "employeeId, title, category, amount, currency, expenseDate, "
        "description, optional projectId/tenderId, status "
        "(PENDING/APPROVED/REJECTED/PAID), review fields.",
    )
    add_heading(doc, "11.6 VerificationCode / SyncLog", 2)
    add_para(
        doc,
        "VerificationCode: hashed OTP/reset tokens with TTL. SyncLog: sync "
        "run metrics and message.",
    )
    add_para(
        doc,
        "Collections: users, tenders, projects, synclogs, verificationcodes, "
        "payrollrecords, expenseclaims.",
    )

    add_heading(doc, "12. API Reference", 1)
    add_table(
        doc,
        ["Method", "Endpoint", "Notes"],
        [
            ["*", "/api/auth/[...nextauth]", "NextAuth handlers"],
            ["GET/POST", "/api/signup", "Admin signup"],
            ["POST", "/api/password/*", "Forgot / verify / reset / change"],
            ["GET/POST", "/api/users", "Admin list/create employees"],
            ["POST", "/api/tenders/sync", "PPRA sync"],
            ["PATCH", "/api/tenders/[id]", "Status, note, assignment"],
            ["POST", "/api/tenders/[id]/details", "Refresh PPRA detail"],
            ["GET/POST", "/api/projects", "List / create"],
            ["GET/PATCH/DELETE", "/api/projects/[id]", "Read / update / Admin delete"],
            ["PATCH", "/api/finance/employees", "Update salary profile"],
            ["GET/POST/PATCH", "/api/finance/payroll", "List / generate / status"],
            ["GET/POST/PATCH", "/api/finance/expenses", "List / submit / review"],
            ["PATCH", "/api/finance/bid-controls", "Update tender fee/security"],
        ],
    )

    add_heading(doc, "13. Environment Configuration", 1)
    add_table(
        doc,
        ["Variable", "Required", "Purpose"],
        [
            ["MONGODB_URI", "Yes", "MongoDB connection"],
            ["AUTH_SECRET", "Yes", "NextAuth secret"],
            ["AUTH_URL / NEXTAUTH_URL", "Yes", "App base URL"],
            ["ADMIN_SIGNUP_CODE", "Yes*", "After first admin exists"],
            ["SMTP_*", "Optional", "Real email delivery"],
            ["TWILIO_*", "Optional", "Real SMS OTP"],
        ],
    )

    add_heading(doc, "14. Installation & Operation", 1)
    add_para(doc, "Prerequisites: Node.js LTS, npm, MongoDB.")
    add_para(
        doc,
        "cd hwm-tender-portal\n"
        "npm install\n"
        "# Configure .env from .env.example\n"
        "npm run db:seed\n"
        "npm run dev",
    )
    add_para(
        doc,
        "Production: npm run build && npm start. Default URL: "
        "http://localhost:3000. Regenerate this Word file with: "
        "py -3 scripts/generate-project-doc.py",
    )

    add_heading(doc, "15. Demo / Seed Accounts", 1)
    add_table(
        doc,
        ["Role", "Email", "Demo password"],
        [
            ["Admin", "admin@hygienicwastemanagement.com", "admin123"],
            ["Marketing", "marketing@hygienicwastemanagement.com", "market123"],
            ["Operations", "ops@hygienicwastemanagement.com", "ops12345"],
            ["Finance", "finance@hygienicwastemanagement.com", "finance123"],
            ["Bid Team", "bids@hygienicwastemanagement.com", "bids1234"],
        ],
    )
    add_para(
        doc,
        "Seed also sets sample PKR salary profiles and project "
        "“Garden Town Waste Collection Pilot”. Rotate passwords before production.",
    )

    add_heading(doc, "16. Operational Workflows", 1)
    add_heading(doc, "16.1 Opportunity-to-delivery", 2)
    add_bullets(
        doc,
        [
            "Marketing syncs and qualifies tenders.",
            "Admin/Marketing assigns Bid Team; status moves through bidding/submission.",
            "Finance records and settles bid fees/securities.",
            "On WON, Operations creates/updates a delivery project and executes work.",
            "Admin closes project; Finance releases securities where applicable.",
        ],
    )
    add_heading(doc, "16.2 Employee finance", 2)
    add_bullets(
        doc,
        [
            "Admin creates employee with starting salary (or Finance updates later).",
            "Finance maintains salary register in Finance Hub.",
            "Finance generates monthly payroll drafts, approves, and marks paid.",
            "Employees submit expenses; Finance approves/rejects/pays.",
        ],
    )
    add_heading(doc, "16.3 Password recovery", 2)
    add_bullets(
        doc,
        [
            "User requests email code on Forgot password.",
            "Email code verified → phone OTP sent.",
            "Phone OTP verified → set new permanent password.",
        ],
    )

    add_heading(doc, "17. Security Considerations", 1)
    add_bullets(
        doc,
        [
            "Passwords and OTP/reset tokens stored hashed.",
            "Finance and employee APIs restricted by role.",
            "Secrets remain in environment variables; never commit .env.",
            "Demo credentials are for local evaluation only.",
        ],
    )

    add_heading(doc, "18. Limitations & Dependencies", 1)
    add_bullets(
        doc,
        [
            "PPRA sync depends on public EPMS page availability and HTML structure.",
            "Payroll does not initiate real bank transfers — status tracking only.",
            "Expense claims do not attach receipt files in this version.",
            "Email/SMS quality depends on SMTP/Twilio configuration.",
        ],
    )

    add_heading(doc, "19. Future Enhancement Opportunities", 1)
    add_bullets(
        doc,
        [
            "Receipt uploads for expense claims",
            "Payslip PDF export and salary advances",
            "Attendance / leave integration into payroll",
            "In-app notification centre",
            "Document vault for bid packs",
            "Fleet / route / customer contract modules",
            "SSO and audit export packs",
        ],
    )

    add_heading(doc, "20. Document Approval", 1)
    add_table(
        doc,
        ["Role", "Name", "Signature", "Date"],
        [
            ["Prepared by", "", "", ""],
            ["Reviewed by", "", "", ""],
            ["Approved by (Management)", "", "", ""],
            ["IT / Systems Owner", "", "", ""],
        ],
    )

    add_heading(doc, "21. Appendix — Quick Reference", 1)
    add_para(doc, "Company: Hygienic Waste Management")
    add_para(doc, "Public site: https://www.hygienicwastemanagement.com/")
    add_para(
        doc,
        "Tender source: https://epms.ppra.gov.pk/public/tenders/active-tenders",
    )
    add_para(doc, "Package: hwm-tender-portal")
    add_para(doc, "Default local URL: http://localhost:3000")
    add_para(doc, "README: repository root README.md")
    add_para(doc, "End of document.", bold=True)

    doc.save(OUT)
    print(f"Wrote {OUT}")


if __name__ == "__main__":
    main()
