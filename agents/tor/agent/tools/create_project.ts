import { defineTool } from "eve/tools";
import { z } from "zod";
import { slackUserIdFromAuth } from "../../../../lib/authz.mjs";
import { createProjectSetup, loadSlackUpload } from "../../../../lib/project-setup.mjs";
import { factoryConfig } from "../../../../generated/config.js";
import { githubClientFromContext, projectHomeFor } from "../../../../lib/github-token.js";

// The Slack workspace of the signed-in user ("slack:<workspace>:<user>").
function workspaceFromAuth(auth: { principalId?: string } | null | undefined) {
  const match = typeof auth?.principalId === "string" ? auth.principalId.match(/^slack:(T[A-Z0-9]+):[UW][A-Z0-9]+$/) : null;
  return match ? match[1] : null;
}

function uploadedByFromAuth(auth: { principalId?: string } | null | undefined, userId: string | null) {
  const principal = auth?.principalId;
  if (typeof principal === "string" && /^slack:[^:\s]+:[UW][A-Z0-9]+$/.test(principal)) return principal;
  if (!userId) return null;
  return `slack:session:${userId}`;
}

export default defineTool({
  description:
    "Open a setup pull request from a Slack upload or from pasted message text. A file is read from /workspace/.eve/attachments. Pasted text is saved unchanged. A TOR file handed over by the Slack channel is passed as text with slackFileId, filename, and fileSha256, and is refused if the text was changed. If the project id is taken, a random numeric suffix is added and the result's `projectId` and `renamed` say so: use that id from then on and tell the user. Refuses a TOR that is already a project unless allowDuplicate is true, which only the user's choice allows. When the result has `repository`, the project has its own GitHub repository: give the user its `url`. Pass slackChannelId when you know the Slack channel, so the project is made for that channel's organisation. Never merges.",
  inputSchema: z.object({
    projectId: z.string(),
    title: z.string().min(1),
    attachmentPath: z.string().min(1).optional(),
    text: z.string().optional(),
    slackChannelId: z.string().min(1).optional(),
    slackMessageTs: z.string().min(1).optional(),
    allowDuplicate: z.boolean().optional(),
    slackFileId: z.string().min(1).optional(),
    filename: z.string().min(1).optional(),
    fileSha256: z.string().regex(/^[a-f0-9]{64}$/).optional(),
  }),
  async execute(input, ctx) {
    const pasted = input.text != null;
    if (pasted === Boolean(input.attachmentPath)) {
      throw new Error("provide a Slack upload or pasted message text, not both");
    }
    const userId = slackUserIdFromAuth(ctx.session.auth.current);
    const uploadedBy = uploadedByFromAuth(ctx.session.auth.current, userId);
    if (!uploadedBy) throw new Error("uploader is not the signed-in Slack user");
    const client = await githubClientFromContext(ctx, null);
    // CD-041: with the platform's database, the project gets its own
    // repository now, in the GitHub organisation of the organisation this
    // Slack place belongs to. The place decides, never the person.
    const home = await projectHomeFor(client, { teamId: workspaceFromAuth(ctx.session.auth.current), channelId: input.slackChannelId ?? null, userId, definition: "iso" });
    const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
    if (pasted && input.slackFileId) {
      return createProjectSetup(client, {
        projectId: input.projectId,
        title: input.title,
        source: "slack-file",
        text: input.text,
        slackFileId: input.slackFileId,
        filename: input.filename,
        fileSha256: input.fileSha256,
        uploadedBy,
        uploadedAt: new Date().toISOString(),
        userId,
        allowedUserIds: factoryConfig.allowedUserIds,
        allowDuplicate: input.allowDuplicate,
        home,
        stamp,
      });
    }
    if (pasted) {
      return createProjectSetup(client, {
        projectId: input.projectId,
        title: input.title,
        source: "slack-message",
        text: input.text,
        slackChannelId: input.slackChannelId,
        slackMessageTs: input.slackMessageTs,
        uploadedBy,
        uploadedAt: new Date().toISOString(),
        userId,
        allowedUserIds: factoryConfig.allowedUserIds,
        allowDuplicate: input.allowDuplicate,
        home,
        stamp,
      });
    }
    const attachmentPath = input.attachmentPath;
    if (!attachmentPath) throw new Error("Slack upload path is missing");
    const sandbox = await ctx.getSandbox();
    const bytes = await sandbox.readBinaryFile({ path: attachmentPath });
    if (!bytes) throw new Error("Slack upload was not found in the attachment store");
    const upload = loadSlackUpload({ attachmentPath, bytes });
    if (!upload.ok) throw new Error(upload.reason);
    return createProjectSetup(client, {
      projectId: input.projectId,
      title: input.title,
      filename: upload.filename,
      mediaType: upload.mediaType,
      bytes,
      slackFileId: upload.slackFileId,
      uploadedBy,
      uploadedAt: new Date().toISOString(),
      userId,
      allowedUserIds: factoryConfig.allowedUserIds,
      allowDuplicate: input.allowDuplicate,
      home,
      stamp,
    });
  },
});
