import { CommentThread } from "@/registry/ui/comment-thread";

export function MemberView() {
  return (
    <CommentThread
      label="Messages about your claim"
      readOnly
      size="sm"
      notes={[
        { id: "m2", author: { id: "rssb", name: "RSSB claims team" }, time: "Today", body: "We have your discharge summary. Your claim is with the medical adviser." },
        { id: "m1", author: { id: "rssb", name: "RSSB claims team" }, time: "25 Nov", body: "Please send the hospital discharge summary so we can assess your claim." },
      ]}
    />
  );
}
