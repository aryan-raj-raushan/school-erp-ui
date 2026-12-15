"use client";

import Link from "next/link";
import { Headset, Mail, MessageCircle, Phone } from "lucide-react";
import { Div, H2, P } from "@/components/ui";
import { PageHeader } from "@/components/ui/page-header";
import { useSchoolSupport } from "@/components/layout/SupportContact";
import { useAuthStore } from "@/store/auth.store";
import { PLATFORM_PERMISSIONS } from "@/constants/platform-permissions.constants";
import { PERMISSIONS } from "@/constants/permissions.registry";
import { AuthContext } from "@/types";

interface QuickHelpItem {
  title: string;
  description: string;
  href: string;
  permission?: string;
}

const PLATFORM_QUICK_HELP: QuickHelpItem[] = [
  { title: "Approve a new school", description: "Open Schools, filter by awaiting approval and approve the registration.", href: "/schools", permission: PLATFORM_PERMISSIONS.schoolsApprove },
  { title: "Log in as a school", description: "Use the row menu on Schools to open that school's panel and help them directly.", href: "/schools", permission: PLATFORM_PERMISSIONS.schoolsLoginAs },
  { title: "Assign or cancel a subscription", description: "Pick the school and plan; cancel from the row menu with a reason.", href: "/subscriptions", permission: PLATFORM_PERMISSIONS.subscriptionsManage },
  { title: "Check a school's subscription", description: "Filter Subscriptions by school or status to see trial, active and expired plans.", href: "/subscriptions", permission: PLATFORM_PERMISSIONS.subscriptions },
  { title: "Generate an invoice", description: "From Billing, choose the subscription and add any extra line items.", href: "/billing", permission: PLATFORM_PERMISSIONS.billingManage },
  { title: "Verify a payment", description: "Open the Pending payments tab on Billing and approve or reject it.", href: "/billing", permission: PLATFORM_PERMISSIONS.approvePayments },
  { title: "Track an RFID device", description: "Search by device ID or filter by status, school and date on RFID Inventory.", href: "/rfid-inventory", permission: PLATFORM_PERMISSIONS.rfidInventory },
];

const SCHOOL_QUICK_HELP: QuickHelpItem[] = [
  { title: "Mark student attendance", description: "Pick the class and section, mark each student and save.", href: "/attendance/students", permission: PERMISSIONS.attendance.create },
  { title: "Give homework", description: "Choose the class, subject and due date, then add the work and any file.", href: "/school/homework", permission: PERMISSIONS.homework.create },
  { title: "See the timetable", description: "Check periods by class or by teacher for any day of the week.", href: "/school/timetable", permission: PERMISSIONS.timetable.view },
  { title: "Add a new student", description: "Fill the student, parent and class details; numbers are generated for you.", href: "/students/create-new", permission: PERMISSIONS.students.create },
  { title: "Collect a fee", description: "Open the student's bills, record the payment and print the receipt.", href: "/fees/payments", permission: PERMISSIONS.fees.create },
  { title: "Send a notice", description: "Write the notice, choose who should get it and publish.", href: "/notices", permission: PERMISSIONS.communications.create },
  { title: "Apply for leave", description: "Choose the leave type and dates; your approver is notified.", href: "/leave/apply", permission: PERMISSIONS.leave.view },
  { title: "Update school details", description: "Change the school name, logo, address and contact numbers.", href: "/settings/school-profile", permission: PERMISSIONS.settings.update },
  { title: "Pay the platform invoice", description: "Open Plan & Billing, pick the invoice and pay online.", href: "/invoices", permission: PERMISSIONS.settings.update },
];

const contactLinkClass =
  "flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm font-medium hover:bg-muted";

export default function HelpPage() {
  const support = useSchoolSupport();
  const context = useAuthStore((s) => s.context);
  const permissions = useAuthStore((s) => s.permissions);
  const role = useAuthStore((s) => s.user?.role);
  const isCompany = context === AuthContext.COMPANY;
  const isSuperAdmin = isCompany && role === "SUPER_ADMIN";
  const quickHelp = (isCompany ? PLATFORM_QUICK_HELP : SCHOOL_QUICK_HELP).filter(
    (item) => !item.permission || permissions.includes(item.permission),
  );
  const whatsappNumber = support?.phone ? `${support.dial_code}${support.phone}`.replace(/\D/g, "") : null;

  return (
    <Div type="col" gap="lg">
      <PageHeader title="Help & Support" subtitle="Get in touch or find how to do common tasks" />

      {!isSuperAdmin && (
      <Div type="col" gap="sm" className="rounded-xl border border-border bg-card p-5">
        <H2 className="flex items-center gap-2 text-base font-semibold">
          <Headset size={18} className="text-primary" /> Contact support
        </H2>
        {support ? (
          <Div type="col" gap="sm">
            {support.name && <P className="font-medium">{support.name}</P>}
            <Div type="row" gap="sm" className="flex-wrap">
              {support.phone && (
                <a href={`tel:${support.dial_code}${support.phone}`} className={contactLinkClass}>
                  <Phone size={15} className="text-primary" /> {support.dial_code} {support.phone}
                </a>
              )}
              {whatsappNumber && (
                <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer" className={contactLinkClass}>
                  <MessageCircle size={15} className="text-primary" /> WhatsApp
                </a>
              )}
              {support.email && (
                <a href={`mailto:${support.email}`} className={contactLinkClass}>
                  <Mail size={15} className="text-primary" /> {support.email}
                </a>
              )}
            </Div>
          </Div>
        ) : (
          <P color="muted" className="text-sm">
            {isCompany
              ? "Please contact your Super Admin for access or account help."
              : "Please contact your school administrator for help."}
          </P>
        )}
      </Div>
      )}

      <Div type="col" gap="sm" className="rounded-xl border border-border bg-card p-5">
        <H2 className="text-base font-semibold">How do I…</H2>
        <Div type="col" gap="xs">
          {quickHelp.length === 0 && (
            <P color="muted" className="text-sm">
              {isCompany
                ? "Ask your Super Admin to give you access to the areas you work on."
                : "Ask your school administrator to give you access to the areas you work on."}
            </P>
          )}
          {quickHelp.map((item) => (
            <Link key={item.title} href={item.href} className="rounded-lg px-3 py-2.5 transition-colors hover:bg-muted">
              <P className="text-sm font-medium">{item.title}</P>
              <P color="muted" className="text-xs">
                {item.description}
              </P>
            </Link>
          ))}
        </Div>
      </Div>
    </Div>
  );
}
