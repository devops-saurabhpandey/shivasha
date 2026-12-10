import mongoose from "mongoose";

const hrAuditOutboxEntrySchema = new mongoose.Schema({
  eventId: { type: mongoose.Schema.Types.ObjectId, required: true },
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "EnterpriseCompany", required: true },
  actorUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  action: { type: String, required: true, maxlength: 100 },
  resourceType: { type: String, required: true, maxlength: 80 },
  resourceId: { type: String, required: true, maxlength: 100 },
  details: { type: mongoose.Schema.Types.Mixed, default: {} },
  occurredAt: { type: Date, required: true }
}, { _id: false, versionKey: false, strict: "throw" });

const employeeSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "EnterpriseCompany", required: function () { return this.isNew; }, default: null, index: true },
  auditOutbox: { type: [hrAuditOutboxEntrySchema], default: [] },
  deletedAt: { type: Date, default: null },
  deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  employeeCode: { type: String, required: true, trim: true, maxlength: 30 },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  department: { type: String, default: "Other", trim: true, maxlength: 80 },
  jobTitle: { type: String, default: "", trim: true, maxlength: 80 },
  workEmail: { type: String, default: "", trim: true, lowercase: true, maxlength: 120 },
  joiningDate: { type: String, default: "" },
  uan: { type: String, default: "", trim: true, match: [/^$|^\d{12}$/, "UAN must be 12 digits"] },
  pfWage: { type: Number, default: 0, min: 0, max: 100000000 },
  epsWage: { type: Number, default: 0, min: 0, max: 100000000 },
  edliWage: { type: Number, default: 0, min: 0, max: 100000000 },
  ncpDays: { type: Number, default: 0, min: 0, max: 31 },
  monthlyGrossSalary: { type: Number, default: 0, min: 0, max: 100000000 },
  annualCtc: { type: Number, default: 0, min: 0, max: 1000000000 },
  basicSalary: { type: Number, default: 0, min: 0, max: 100000000 },
  hra: { type: Number, default: 0, min: 0, max: 100000000 },
  da: { type: Number, default: 0, min: 0, max: 100000000 },
  otherAllowances: { type: Number, default: 0, min: 0, max: 100000000 },
  pfApplicable: { type: Boolean, default: false },
  esiApplicable: { type: Boolean, default: false },
  status: { type: String, enum: ["Active", "On leave", "Inactive"], default: "Active" },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });
employeeSchema.index({ companyId: 1, employeeCode: 1 }, { unique: true, partialFilterExpression: { companyId: { $type: "objectId" } }, name: "company_employee_code_unique" });
employeeSchema.index({ companyId: 1, deletedAt: 1, createdAt: -1, _id: -1 }, { name: "company_employee_directory_page" });

const attendanceSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "EnterpriseCompany", required: function () { return this.isNew; }, default: null, index: true },
  auditOutbox: { type: [hrAuditOutboxEntrySchema], default: [] },
  deletedAt: { type: Date, default: null },
  deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  employee: { type: mongoose.Schema.Types.ObjectId, ref: "HREmployee", required: true },
  date: { type: String, required: true },
  status: { type: String, enum: ["Present", "Absent", "Half day", "Work from home", "Holiday"], required: true },
  note: { type: String, default: "", maxlength: 160 },
  recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });
attendanceSchema.index({ companyId: 1, employee: 1, date: 1 }, { unique: true, partialFilterExpression: { companyId: { $type: "objectId" } }, name: "company_employee_attendance_date_unique" });
attendanceSchema.index({ companyId: 1, deletedAt: 1, date: -1, _id: -1 }, { name: "company_attendance_date_page" });
attendanceSchema.index({ companyId: 1, deletedAt: 1, employee: 1, date: -1, _id: -1 }, { name: "company_attendance_employee_page" });
attendanceSchema.index({ companyId: 1, deletedAt: 1, status: 1, date: -1, _id: -1 }, { name: "company_attendance_status_page" });

const leaveSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "EnterpriseCompany", required: function () { return this.isNew; }, default: null, index: true },
  auditOutbox: { type: [hrAuditOutboxEntrySchema], default: [] },
  deletedAt: { type: Date, default: null },
  deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  employee: { type: mongoose.Schema.Types.ObjectId, ref: "HREmployee", required: true },
  type: { type: String, enum: ["Casual", "Sick", "Earned", "Unpaid", "Other"], default: "Casual" },
  from: { type: String, required: true },
  to: { type: String, required: true },
  reason: { type: String, default: "", maxlength: 200 },
  status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  reviewedAt: { type: Date, default: null }
}, { timestamps: true });
leaveSchema.index({ companyId: 1, deletedAt: 1, status: 1, createdAt: -1, _id: -1 }, { name: "company_leave_status_page" });

employeeSchema.index({ "auditOutbox.eventId": 1 });
attendanceSchema.index({ "auditOutbox.eventId": 1 });
leaveSchema.index({ "auditOutbox.eventId": 1 });
export const HREmployee = mongoose.models.HREmployee || mongoose.model("HREmployee", employeeSchema);
export const HRAttendance = mongoose.models.HRAttendance || mongoose.model("HRAttendance", attendanceSchema);
export const HRLeave = mongoose.models.HRLeave || mongoose.model("HRLeave", leaveSchema);

const challanSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "EnterpriseCompany", required: function () { return this.isNew; }, default: null, index: true },
  auditOutbox: { type: [hrAuditOutboxEntrySchema], default: [] },
  deletedAt: { type: Date, default: null },
  deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  month: { type: String, required: true, match: /^[0-9]{4}-[0-9]{2}$/ },
  type: { type: String, enum: ["PF", "ESIC", "Other"], default: "PF" },
  amount: { type: Number, required: true, min: 0, max: 1000000000 },
  status: { type: String, enum: ["Draft", "Generated", "Paid", "Pending"], default: "Draft" },
  reference: { type: String, default: "", trim: true, maxlength: 100 },
  notes: { type: String, default: "", trim: true, maxlength: 200 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });
challanSchema.index({ companyId: 1, month: 1, type: 1 });
challanSchema.index({ "auditOutbox.eventId": 1 });
export const HRChallan = mongoose.models.HRChallan || mongoose.model("HRChallan", challanSchema);


const payrollRunSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: "EnterpriseCompany", required: function () { return this.isNew; }, default: null, index: true },
  auditOutbox: { type: [hrAuditOutboxEntrySchema], default: [] },
  deletedAt: { type: Date, default: null },
  deletedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  month: { type: String, required: true, match: /^[0-9]{4}-[0-9]{2}$/ },
  status: { type: String, enum: ["Draft", "Approved", "Paid"], default: "Draft" },
  employeeCount: { type: Number, min: 0, required: true },
  totals: {
    gross: { type: Number, default: 0, min: 0 },
    otherEarnings: { type: Number, default: 0, min: 0 },
    otherDeductions: { type: Number, default: 0, min: 0 },
    employeePF: { type: Number, default: 0, min: 0 },
    employerPF: { type: Number, default: 0, min: 0 },
    employeeESIC: { type: Number, default: 0, min: 0 },
    employerESIC: { type: Number, default: 0, min: 0 },
    netPay: { type: Number, default: 0 }
  },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  approvedAt: { type: Date, default: null },
  paidBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  paidAt: { type: Date, default: null },
  records: [{
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: "HREmployee" },
    employeeCode: { type: String, required: true, maxlength: 30 },
    name: { type: String, required: true, maxlength: 100 },
    uan: { type: String, default: "", maxlength: 12 },
    attendanceSnapshot: {
      totalDays: { type: Number, min: 0 },
      presentDays: { type: Number, min: 0 },
      paidLeaveDays: { type: Number, min: 0 },
      weeklyOffDays: { type: Number, min: 0 },
      paidHolidayDays: { type: Number, min: 0 },
      unpaidLeaveDays: { type: Number, min: 0 },
      paidDays: { type: Number, min: 0 }
    },
    salaryComponents: {
      basic: { type: Number, min: 0 },
      hra: { type: Number, min: 0 },
      allowances: { type: Number, min: 0 },
      gross: { type: Number, min: 0 },
      otherEarnings: { type: Number, min: 0 },
      otherDeductions: { type: Number, min: 0 },
      netPay: { type: Number }
    },
    gross: { type: Number, min: 0, required: true },
    otherEarnings: { type: Number, default: 0, min: 0 },
    otherDeductions: { type: Number, default: 0, min: 0 },
    pfWage: { type: Number, min: 0, required: true },
    employeePF: { type: Number, min: 0, required: true },
    employerPF: { type: Number, min: 0, required: true },
    employeeESIC: { type: Number, min: 0, required: true },
    employerESIC: { type: Number, min: 0, required: true },
    netPay: { type: Number, required: true }
  }]
}, { timestamps: true });
payrollRunSchema.index({ companyId: 1, month: 1 }, { unique: true, partialFilterExpression: { companyId: { $type: "objectId" } }, name: "company_payroll_month_unique" });
payrollRunSchema.index({ "auditOutbox.eventId": 1 });
export const HRPayrollRun = mongoose.models.HRPayrollRun || mongoose.model("HRPayrollRun", payrollRunSchema);
