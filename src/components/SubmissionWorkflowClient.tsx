"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CheckCircle, FileText, MessageSquare, Send, Trash2 } from "lucide-react";
import {
  type AdminLocale,
  getAdminTranslations,
  getRoleLabel,
  getStageLabel,
  getStatusLabel,
} from "@/lib/i18n";
import { ConfirmModal } from "@/components/ConfirmModal";

interface SubmissionDetail {
  id: number;
  title: string;
  subtitle: string | null;
  abstract: string;
  keywords: string | null;
  referencesText: string | null;
  pages: string | null;
  stage: string;
  status: string;
  issueId: number | null;
  pdfUrl: string | null;
  pdfFileName: string | null;
  files: { id: number; fileName: string; fileUrl: string; stage: string; uploadedBy: string }[];
  participants: { id: number; role: string; user: { givenName: string; familyName: string; username: string } }[];
  discussions: {
    id: number;
    stage: string;
    subject: string;
    messages: { id: number; content: string; createdAt: string; user: { givenName: string; familyName: string } }[];
  }[];
}

interface IssueOption {
  id: number;
  title: string | null;
  isPublished: boolean;
}

const STAGES = ["SUBMISSION", "REVIEW", "COPYEDITING", "PRODUCTION"];

export function SubmissionWorkflowClient({
  slug,
  submission,
  issues,
  locale,
}: {
  slug: string;
  submission: SubmissionDetail;
  issues: IssueOption[];
  locale: AdminLocale;
}) {
  const router = useRouter();
  const t = getAdminTranslations(locale);
  const [activeTab, setActiveTab] = useState<"workflow" | "publication">("workflow");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [pubForm, setPubForm] = useState({
    title: submission.title,
    subtitle: submission.subtitle || "",
    abstract: submission.abstract,
    keywords: submission.keywords || "",
    referencesText: submission.referencesText || "",
    pages: submission.pages || "",
    issueId: submission.issueId ? String(submission.issueId) : "",
  });

  const [discSubject, setDiscSubject] = useState("");
  const [discContent, setDiscContent] = useState("");
  const [replyText, setReplyText] = useState<Record<number, string>>({});

  async function updateWorkflow(payload: Record<string, unknown>, msg: string) {
    setSaving(true);
    setNotice("");
    const res = await fetch(`/api/admin/submissions/${submission.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setSaving(false);
    if (res.ok) {
      setNotice(msg);
      router.refresh();
    }
  }

  async function confirmDeleteSubmission() {
    setDeleting(true);
    await fetch(`/api/admin/submissions/${submission.id}`, { method: "DELETE" });
    setDeleting(false);
    setDeleteModalOpen(false);
    router.push(`/admin/journals/${slug}/submissions`);
    router.refresh();
  }

  async function createDiscussion(e: React.FormEvent) {
    e.preventDefault();
    if (!discSubject.trim() || !discContent.trim()) return;
    await fetch(`/api/admin/submissions/${submission.id}/discussions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stage: submission.stage,
        subject: discSubject,
        content: discContent,
      }),
    });
    setDiscSubject("");
    setDiscContent("");
    router.refresh();
  }

  async function sendReply(discussionId: number) {
    const content = (replyText[discussionId] || "").trim();
    if (!content) return;
    await fetch(`/api/admin/submissions/${submission.id}/discussions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ discussionId, content }),
    });
    setReplyText((prev) => ({ ...prev, [discussionId]: "" }));
    router.refresh();
  }

  return (
    <div className="space-y-6 max-w-6xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href={`/admin/journals/${slug}/submissions`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0f2a57] hover:underline mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t.backToSubmissions}
          </Link>
          <h1 className="text-xl font-bold text-[#0f2a57]">
            #{submission.id} — {submission.title}
          </h1>
          <div className="text-xs text-slate-500 mt-1">
            {t.stage}: <strong>{getStageLabel(submission.stage, locale)}</strong> • {t.status}:{" "}
            <strong>{getStatusLabel(submission.status, locale)}</strong>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {submission.status === "PUBLISHED" && (
            <Link
              href={`/journals/${slug}/article/${submission.id}`}
              target="_blank"
              className="px-3 py-1.5 rounded border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {t.viewPublished}
            </Link>
          )}
          <button
            type="button"
            disabled={saving}
            onClick={() =>
              updateWorkflow({ stage: "PRODUCTION", status: "PUBLISHED" }, t.savedSuccess)
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 cursor-pointer"
          >
            <CheckCircle className="w-4 h-4" />
            {t.publishNow}
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
          {notice}
        </div>
      )}

      {/* Stage Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-white p-3 rounded-lg border border-slate-200">
        {STAGES.map((st, idx) => {
          const isCurrent = submission.stage === st;
          const isPast = STAGES.indexOf(submission.stage) > idx;
          return (
            <button
              key={st}
              type="button"
              onClick={() => updateWorkflow({ stage: st }, t.savedSuccess)}
              className={`py-2 px-3 rounded text-xs font-bold text-center transition-colors cursor-pointer ${
                isCurrent
                  ? "bg-[#0f2a57] text-white"
                  : isPast
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {idx + 1}. {getStageLabel(st, locale)}
            </button>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab("workflow")}
          className={`px-4 py-2 text-sm font-semibold border-b-2 cursor-pointer ${
            activeTab === "workflow"
              ? "border-[#0f2a57] text-[#0f2a57]"
              : "border-transparent text-slate-500"
          }`}
        >
          {t.workflowTab}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("publication")}
          className={`px-4 py-2 text-sm font-semibold border-b-2 cursor-pointer ${
            activeTab === "publication"
              ? "border-[#0f2a57] text-[#0f2a57]"
              : "border-transparent text-slate-500"
          }`}
        >
          {t.publicationTab}
        </button>
      </div>

      {activeTab === "workflow" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Files */}
            <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-3">
              <h2 className="font-bold text-sm text-[#0f2a57] flex items-center gap-2">
                <FileText className="w-4 h-4" />
                {t.submissionFiles}
              </h2>
              {submission.files.length === 0 && !submission.pdfUrl ? (
                <p className="text-xs text-slate-500">{t.noFiles}</p>
              ) : (
                <ul className="divide-y divide-slate-200 text-sm">
                  {submission.files.map((f) => (
                    <li key={f.id} className="py-2 flex items-center justify-between">
                      <div>
                        <a
                          href={f.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-[#0f2a57] hover:underline"
                        >
                          {f.fileName}
                        </a>
                        <div className="text-xs text-slate-500">
                          {getStageLabel(f.stage, locale)} • {f.uploadedBy}
                        </div>
                      </div>
                    </li>
                  ))}
                  {submission.files.length === 0 && submission.pdfUrl && (
                    <li className="py-2">
                      <a
                        href={`/api/articles/${submission.id}/pdf`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[#0f2a57] hover:underline"
                      >
                        {submission.pdfFileName || "article.pdf"}
                      </a>
                    </li>
                  )}
                </ul>
              )}
            </div>

            {/* Discussions */}
            <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-4">
              <h2 className="font-bold text-sm text-[#0f2a57] flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                {t.discussions} ({submission.discussions.length})
              </h2>

              {submission.discussions.map((d) => (
                <div key={d.id} className="border border-slate-200 rounded p-4 space-y-3 bg-slate-50">
                  <div className="font-semibold text-sm text-slate-900">
                    {d.subject}{" "}
                    <span className="text-xs font-normal text-slate-500">
                      ({getStageLabel(d.stage, locale)})
                    </span>
                  </div>
                  <div className="space-y-2">
                    {d.messages.map((m) => (
                      <div key={m.id} className="bg-white p-2.5 rounded border border-slate-200 text-xs">
                        <div className="font-semibold text-[#0f2a57]">
                          {m.user.givenName} {m.user.familyName}
                        </div>
                        <p className="text-slate-700 mt-0.5">{m.content}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder={t.replyPlaceholder}
                      value={replyText[d.id] || ""}
                      onChange={(e) => setReplyText((prev) => ({ ...prev, [d.id]: e.target.value }))}
                      className="flex-1 px-3 py-1.5 border border-slate-300 rounded text-xs bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => sendReply(d.id)}
                      className="px-3 py-1.5 rounded bg-[#0f2a57] text-white text-xs font-semibold cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              <form onSubmit={createDiscussion} className="border-t border-slate-200 pt-4 space-y-2">
                <div className="text-xs font-semibold text-slate-700">{t.startDiscussion}</div>
                <input
                  type="text"
                  placeholder={t.subject}
                  value={discSubject}
                  onChange={(e) => setDiscSubject(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded text-sm"
                />
                <textarea
                  rows={2}
                  placeholder={t.messageBody}
                  value={discContent}
                  onChange={(e) => setDiscContent(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-[#0f2a57] text-white text-xs font-semibold cursor-pointer"
                >
                  {t.addDiscussion}
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: Actions & Participants */}
          <div className="space-y-5">
            <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-2.5">
              <h3 className="font-bold text-sm text-[#0f2a57] mb-2">{t.editorialActions}</h3>
              <button
                type="button"
                onClick={() => updateWorkflow({ stage: "REVIEW" }, t.savedSuccess)}
                className="w-full py-2 px-3 rounded bg-blue-50 text-blue-800 border border-blue-200 text-xs font-semibold hover:bg-blue-100 cursor-pointer"
              >
                {t.sendToReview}
              </button>
              <button
                type="button"
                onClick={() => updateWorkflow({ stage: "COPYEDITING" }, t.savedSuccess)}
                className="w-full py-2 px-3 rounded bg-purple-50 text-purple-800 border border-purple-200 text-xs font-semibold hover:bg-purple-100 cursor-pointer"
              >
                {t.sendToCopyediting}
              </button>
              <button
                type="button"
                onClick={() => updateWorkflow({ stage: "PRODUCTION" }, t.savedSuccess)}
                className="w-full py-2 px-3 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold hover:bg-emerald-100 cursor-pointer"
              >
                {t.sendToProduction}
              </button>
              <button
                type="button"
                onClick={() => updateWorkflow({ status: "DECLINED" }, t.savedSuccess)}
                className="w-full py-2 px-3 rounded bg-red-50 text-red-700 border border-red-200 text-xs font-semibold hover:bg-red-100 cursor-pointer"
              >
                {t.declineSubmission}
              </button>
              <button
                type="button"
                onClick={() => setDeleteModalOpen(true)}
                className="w-full py-2 px-3 rounded bg-white text-red-600 border border-red-200 text-xs font-semibold hover:bg-red-50 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {locale === "en" ? "Delete Submission" : "Maqolani o'chirish"}
              </button>
            </div>

            <div className="bg-white rounded-lg border border-slate-200 p-5 space-y-2">
              <h3 className="font-bold text-sm text-[#0f2a57]">{t.participants}</h3>
              {submission.participants.map((p) => (
                <div key={p.id} className="text-xs flex justify-between py-1.5 border-b border-slate-100">
                  <span className="font-medium text-slate-800">
                    {p.user.givenName} {p.user.familyName}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                    {getRoleLabel(p.role, locale)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Publication Metadata Tab */
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateWorkflow(
              {
                ...pubForm,
                issueId: pubForm.issueId ? Number(pubForm.issueId) : null,
              },
              t.savedSuccess
            );
          }}
          className="bg-white rounded-lg border border-slate-200 p-6 space-y-4 max-w-3xl"
        >
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Title *</label>
            <input
              type="text"
              required
              value={pubForm.title}
              onChange={(e) => setPubForm({ ...pubForm, title: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t.assignIssue}</label>
              <select
                value={pubForm.issueId}
                onChange={(e) => setPubForm({ ...pubForm, issueId: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded text-sm bg-white"
              >
                <option value="">{t.unassigned}</option>
                {issues.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">{t.pages}</label>
              <input
                type="text"
                value={pubForm.pages}
                onChange={(e) => setPubForm({ ...pubForm, pages: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Abstract *</label>
            <textarea
              rows={5}
              required
              value={pubForm.abstract}
              onChange={(e) => setPubForm({ ...pubForm, abstract: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Keywords</label>
            <input
              type="text"
              value={pubForm.keywords}
              onChange={(e) => setPubForm({ ...pubForm, keywords: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">References</label>
            <textarea
              rows={4}
              value={pubForm.referencesText}
              onChange={(e) => setPubForm({ ...pubForm, referencesText: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded text-sm"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded bg-[#0f2a57] text-white text-sm font-semibold hover:bg-[#163b7a] cursor-pointer"
            >
              {t.saveMetadata}
            </button>
            <button
              type="button"
              onClick={() =>
                updateWorkflow(
                  {
                    ...pubForm,
                    issueId: pubForm.issueId ? Number(pubForm.issueId) : null,
                    status: "SCHEDULED",
                    stage: "PRODUCTION",
                  },
                  t.savedSuccess
                )
              }
              className="px-5 py-2 rounded border border-[#0f2a57] text-[#0f2a57] text-sm font-semibold hover:bg-blue-50 cursor-pointer"
            >
              {t.scheduleForPub}
            </button>
          </div>
        </form>
      )}

      <ConfirmModal
        open={deleteModalOpen}
        title={locale === "en" ? "Delete Submission" : "Maqolani o'chirish"}
        description={
          locale === "en"
            ? `Are you sure you want to permanently delete submission #${submission.id} ("${submission.title}")? This action cannot be undone.`
            : `Haqiqatan ham #${submission.id} («${submission.title}») maqolasini butunlay o'chirmoqchimisiz? Bu amalni ortga qaytarib bo'lmaydi.`
        }
        confirmLabel={locale === "en" ? "Yes, delete" : "Ha, o'chirish"}
        cancelLabel={t.cancel}
        loading={deleting}
        onConfirm={confirmDeleteSubmission}
        onCancel={() => setDeleteModalOpen(false)}
      />
    </div>
  );
}
